import React, { useMemo, useRef, useState } from "react";
import {
  Modal,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { getAppUiPalette } from "../theme/appPalette";

const VB_W = 600;
const VB_H = 420;

const PEN_COLORS = ["#f4f3ff", "#9e95e8", "#38bdf8", "#34d399", "#facc15", "#f87171"];
const TEMPLATES = [
  { id: "blank", label: "Boş" },
  { id: "lined", label: "Çizgili" },
  { id: "grid", label: "Kareli" },
  { id: "dots", label: "Noktalı" }
];

function renderTemplateLines(template, strokeColor) {
  if (template === "lined") {
    const lines = [];
    for (let y = 36; y < VB_H; y += 32) {
      lines.push(
        <Line key={`l_${y}`} x1="0" y1={y} x2={VB_W} y2={y} stroke={strokeColor} strokeWidth="1" opacity={0.22} />
      );
    }
    return lines;
  }
  if (template === "grid") {
    const lines = [];
    for (let x = 30; x < VB_W; x += 30) {
      lines.push(
        <Line key={`gx_${x}`} x1={x} y1="0" x2={x} y2={VB_H} stroke={strokeColor} strokeWidth="1" opacity={0.16} />
      );
    }
    for (let y = 30; y < VB_H; y += 30) {
      lines.push(
        <Line key={`gy_${y}`} x1="0" y1={y} x2={VB_W} y2={y} stroke={strokeColor} strokeWidth="1" opacity={0.16} />
      );
    }
    return lines;
  }
  if (template === "dots") {
    const dots = [];
    for (let x = 24; x < VB_W; x += 28) {
      for (let y = 24; y < VB_H; y += 28) {
        dots.push(
          <Circle key={`d_${x}_${y}`} cx={x} cy={y} r="1.4" fill={strokeColor} opacity={0.28} />
        );
      }
    }
    return dots;
  }
  return null;
}

export function SketchPreview({ sketch, height = 210, bgColor = "#121322", gridColor = "#424269" }) {
  if (!sketch || !Array.isArray(sketch.strokes) || sketch.strokes.length === 0) return null;
  return (
    <View style={[styles.previewBox, { height, backgroundColor: bgColor, borderColor: gridColor }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
        <Rect width={VB_W} height={VB_H} fill={bgColor} />
        {renderTemplateLines(sketch.template || "blank", gridColor)}
        {sketch.strokes.map((s, idx) => (
          <Path
            key={idx}
            d={s.d}
            stroke={s.color}
            strokeWidth={s.width}
            strokeOpacity={s.opacity ?? 1}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </Svg>
    </View>
  );
}

export function SketchPadModal({
  visible,
  initialSketch = null,
  themeMode = "dark",
  accentColor = "#9e95e8",
  onClose,
  onSave
}) {
  const ui = getAppUiPalette(themeMode);
  const [strokes, setStrokes] = useState((initialSketch && initialSketch.strokes) || []);
  const [redoStack, setRedoStack] = useState([]);
  const [activeStroke, setActiveStroke] = useState(null);
  const [template, setTemplate] = useState((initialSketch && initialSketch.template) || "lined");
  const [tool, setTool] = useState("pen"); // pen | highlighter | eraser
  const [color, setColor] = useState(accentColor || "#9e95e8");
  const [baseWidth, setBaseWidth] = useState(4);

  const boxSize = useRef({ width: 500, height: 350 });
  const activeRef = useRef(null);
  const stateRef = useRef({ tool, color, baseWidth, strokes });
  stateRef.current = { tool, color, baseWidth, strokes };

  React.useEffect(() => {
    if (visible) {
      setStrokes((initialSketch && initialSketch.strokes) || []);
      setTemplate((initialSketch && initialSketch.template) || "lined");
      setRedoStack([]);
      setActiveStroke(null);
    }
  }, [visible, initialSketch]);

  const toVb = (lx, ly) => {
    const w = Math.max(1, boxSize.current.width);
    const h = Math.max(1, boxSize.current.height);
    const x = Math.max(0, Math.min(VB_W, (lx / w) * VB_W));
    const y = Math.max(0, Math.min(VB_H, (ly / h) * VB_H));
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const [x, y] = toVb(locationX, locationY);
          const cur = stateRef.current;

          if (cur.tool === "eraser") {
            setStrokes((prev) =>
              prev.filter((s) => !s.points || !s.points.some(([px, py]) => Math.hypot(px - x, py - y) < 20))
            );
            return;
          }

          const pressure = Number(evt.nativeEvent.pressure);
          const pressureMult = Number.isFinite(pressure) && pressure > 0 ? 0.65 + pressure * 0.7 : 1;
          const stroke = {
            d: `M${x} ${y}L${x + 0.1} ${y + 0.1}`,
            points: [[x, y]],
            color: cur.color,
            width: cur.tool === "highlighter" ? cur.baseWidth * 3.4 : Number((cur.baseWidth * pressureMult).toFixed(1)),
            opacity: cur.tool === "highlighter" ? 0.36 : 1
          };
          activeRef.current = stroke;
          setActiveStroke(stroke);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const [x, y] = toVb(locationX, locationY);
          const cur = stateRef.current;

          if (cur.tool === "eraser") {
            setStrokes((prev) =>
              prev.filter((s) => !s.points || !s.points.some(([px, py]) => Math.hypot(px - x, py - y) < 20))
            );
            return;
          }

          if (!activeRef.current) return;
          const pts = activeRef.current.points;
          const last = pts[pts.length - 1];
          if (last && Math.hypot(x - last[0], y - last[1]) < 1.5) return;
          const nextPts = [...pts, [x, y]];
          const nextD = `${activeRef.current.d}L${x} ${y}`;
          const updated = { ...activeRef.current, d: nextD, points: nextPts };
          activeRef.current = updated;
          setActiveStroke(updated);
        },
        onPanResponderRelease: () => {
          if (activeRef.current) {
            const finished = activeRef.current;
            activeRef.current = null;
            setActiveStroke(null);
            setStrokes((prev) => [...prev, finished]);
            setRedoStack([]);
          }
        },
        onPanResponderTerminate: () => {
          activeRef.current = null;
          setActiveStroke(null);
        }
      }),
    []
  );

  const handleUndo = () => {
    if (strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    setStrokes(strokes.slice(0, -1));
    setRedoStack((prev) => [last, ...prev]);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const [first, ...rest] = redoStack;
    setRedoStack(rest);
    setStrokes((prev) => [...prev, first]);
  };

  const handleClear = () => {
    setStrokes([]);
    setRedoStack([]);
  };

  const handleSave = () => {
    if (onSave) {
      onSave({
        template,
        strokes: strokes.map(({ d, points, color: c, width, opacity }) => ({
          d,
          points,
          color: c,
          width,
          opacity
        }))
      });
    }
    onClose();
  };

  const canvasBg = ui.dark ? "#121322" : "#ffffff";
  const gridCol = ui.dark ? "#424269" : "#c7c3e6";

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: ui.bg }]}>
        <View style={styles.frame}>
          <View style={[styles.header, { borderBottomColor: ui.border }]}>
            <Text style={[styles.title, { color: ui.text }]}>Kalem & El Yazısı Tuvali</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.smallBtn, { backgroundColor: ui.surface, borderColor: ui.border }]}
              >
                <Text style={{ color: ui.muted, fontWeight: "700", fontSize: 12 }}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                style={[styles.smallBtn, { backgroundColor: ui.accent, borderColor: ui.accent }]}
              >
                <Text style={{ color: ui.onAccent, fontWeight: "800", fontSize: 12 }}>Nota Ekle</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.toolbar}>
            <View style={styles.toolGroup}>
              {[
                { id: "pen", label: "✒️ Kalem" },
                { id: "highlighter", label: "🖍️ Fosforlu" },
                { id: "eraser", label: "🧹 Silgi" }
              ].map((t) => (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => setTool(t.id)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: tool === t.id ? ui.accent : ui.surface,
                      borderColor: tool === t.id ? ui.accent : ui.border
                    }
                  ]}
                >
                  <Text style={{ color: tool === t.id ? ui.onAccent : ui.text, fontSize: 11, fontWeight: "700" }}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.toolGroup}>
              <TouchableOpacity
                onPress={handleUndo}
                disabled={strokes.length === 0}
                style={[styles.pill, { backgroundColor: ui.surface, borderColor: ui.border }]}
              >
                <Text style={{ color: ui.text, fontSize: 12, fontWeight: "700" }}>↶ Geri</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleRedo}
                disabled={redoStack.length === 0}
                style={[styles.pill, { backgroundColor: ui.surface, borderColor: ui.border }]}
              >
                <Text style={{ color: ui.text, fontSize: 12, fontWeight: "700" }}>↷ İleri</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleClear}
                style={[styles.pill, { backgroundColor: ui.surface, borderColor: "#ef4444" }]}
              >
                <Text style={{ color: "#f87171", fontSize: 11, fontWeight: "700" }}>Temizle</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.subToolbar}>
            <View style={styles.colors}>
              {PEN_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => {
                    setColor(c);
                    if (tool === "eraser") setTool("pen");
                  }}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: c,
                      borderColor: color === c && tool !== "eraser" ? ui.accent : ui.border,
                      borderWidth: color === c ? 2.5 : 1
                    }
                  ]}
                />
              ))}
            </View>

            <View style={styles.colors}>
              {[2.5, 5, 9].map((w) => (
                <TouchableOpacity
                  key={w}
                  onPress={() => setBaseWidth(w)}
                  style={[
                    styles.sizeBtn,
                    {
                      backgroundColor: baseWidth === w ? ui.accent : ui.surface,
                      borderColor: ui.border
                    }
                  ]}
                >
                  <Text style={{ color: baseWidth === w ? ui.onAccent : ui.muted, fontSize: 10, fontWeight: "700" }}>
                    {w === 2.5 ? "İnce" : w === 5 ? "Orta" : "Kalın"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.colors}>
              {TEMPLATES.map((tpl) => (
                <TouchableOpacity
                  key={tpl.id}
                  onPress={() => setTemplate(tpl.id)}
                  style={[
                    styles.sizeBtn,
                    {
                      backgroundColor: template === tpl.id ? ui.accentSoft : ui.surface,
                      borderColor: ui.border
                    }
                  ]}
                >
                  <Text style={{ color: template === tpl.id ? "#ffffff" : ui.muted, fontSize: 10, fontWeight: "700" }}>
                    {tpl.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View
            {...panResponder.panHandlers}
            onLayout={(e) => {
              boxSize.current = {
                width: e.nativeEvent.layout.width,
                height: e.nativeEvent.layout.height
              };
            }}
            style={[
              styles.canvasWrap,
              { backgroundColor: canvasBg, borderColor: ui.border },
              Platform.OS === "web" ? { touchAction: "none", cursor: "crosshair" } : null
            ]}
          >
            <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
              <Rect width={VB_W} height={VB_H} fill={canvasBg} />
              {renderTemplateLines(template, gridCol)}
              {strokes.map((s, idx) => (
                <Path
                  key={idx}
                  d={s.d}
                  stroke={s.color}
                  strokeWidth={s.width}
                  strokeOpacity={s.opacity ?? 1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
              {activeStroke ? (
                <Path
                  d={activeStroke.d}
                  stroke={activeStroke.color}
                  strokeWidth={activeStroke.width}
                  strokeOpacity={activeStroke.opacity ?? 1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : null}
            </Svg>
          </View>

          <Text style={[styles.hint, { color: ui.muted }]}>
            Tablet kalemi (Stylus) veya dokunmatik ile çizim yapabilirsin · {strokes.length} çizgi
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center" },
  frame: { flex: 1, width: "100%", maxWidth: 680, paddingTop: 24, paddingHorizontal: 14, gap: 10 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 10,
    borderBottomWidth: 1
  },
  title: { fontSize: 18, fontWeight: "800" },
  headerActions: { flexDirection: "row", gap: 8 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  toolbar: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8 },
  toolGroup: { flexDirection: "row", gap: 6 },
  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  subToolbar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  colors: { flexDirection: "row", alignItems: "center", gap: 6 },
  swatch: { width: 22, height: 22, borderRadius: 999 },
  sizeBtn: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  canvasWrap: {
    flex: 1,
    minHeight: 300,
    maxHeight: 460,
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: "hidden"
  },
  previewBox: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden"
  },
  hint: { fontSize: 11, textAlign: "center", paddingBottom: 16 }
});
