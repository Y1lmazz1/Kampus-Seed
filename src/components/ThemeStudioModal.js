import React, { useMemo, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { FONT_PAIRS, SHAPE_PRESETS } from "../core/themeEngine";
import { RARITY_META, THEME_PACKS, buildPackTheme, buildThemeFromSpec } from "../core/themePacks";
import { GLYPH_LABELS, LAND_LABELS } from "../core/themeResolver";
import { GLYPH_KINDS, LAND_TYPES, MOTIONS } from "../core/world";
import { getAppUiPalette } from "../theme/appPalette";
import { FloatingParticles } from "./FloatingParticles";
import { WorldLandscape } from "./WorldLandscape";

const MOTION_LABELS = {
  rise: "Yükselen",
  fall: "Düşen",
  drift: "Süzülen",
  blink: "Yanıp sönen",
  sway: "Salınan",
  orbit: "Dönen"
};

const COLOR_PRESETS = [
  { label: "Lavanta Gece", bg: "#000003", surface: "#1e1f35", accent: "#9e95e8", sky: "#424269" },
  { label: "Altın Tarot", bg: "#110d1b", surface: "#1a1428", accent: "#eab308", sky: "#241740" },
  { label: "Zümrüt", bg: "#0b1512", surface: "#11221c", accent: "#22c55e", sky: "#14382c" },
  { label: "Kızıl Turbo", bg: "#0e1015", surface: "#171a22", accent: "#ef4444", sky: "#1e2230" },
  { label: "Turkuaz", bg: "#0b141a", surface: "#12202b", accent: "#38bdf8", sky: "#173247" },
  { label: "Açık Kağıt", bg: "#f4f1ea", surface: "#faf8f2", accent: "#15803d", sky: "#d7e7d8", scheme: "light" }
];

export function ThemeStudioModal({
  visible,
  onClose,
  themeMode = "dark",
  customThemes = [],
  usageCounts = {},
  onSelectPack,
  onSelectCustomTheme,
  onSaveCustomTheme,
  onDeleteCustomTheme
}) {
  const [tab, setTab] = useState("packs"); // packs | builder | mine
  const [name, setName] = useState("Benim Kampüs Temam");
  const [scheme, setScheme] = useState("dark");
  const [bg, setBg] = useState("#000003");
  const [surface, setSurface] = useState("#1e1f35");
  const [accent, setAccent] = useState("#9e95e8");
  const [sky, setSky] = useState("#424269");
  const [land, setLand] = useState("mountains");
  const [glyphKind, setGlyphKind] = useState("star");
  const [motion, setMotion] = useState("rise");
  const [fontIndex, setFontIndex] = useState(0);
  const [shapeIndex, setShapeIndex] = useState(1);

  const ui = getAppUiPalette(themeMode);

  const sortedPacks = useMemo(() => {
    return [...THEME_PACKS].sort((a, b) => {
      const scoreA = (a.popular ? 100 : 0) + (usageCounts[a.id] || 0);
      const scoreB = (b.popular ? 100 : 0) + (usageCounts[b.id] || 0);
      return scoreB - scoreA;
    });
  }, [usageCounts]);

  const previewTheme = useMemo(() => {
    return buildThemeFromSpec({
      id: "preview",
      name,
      scheme,
      bg,
      surface,
      surfaceAlt: surface,
      accent,
      skyTop: bg,
      sky,
      sun: accent,
      glow: accent,
      land,
      glyphKind,
      motion,
      fontIndex,
      shapeIndex
    });
  }, [name, scheme, bg, surface, accent, sky, land, glyphKind, motion, fontIndex, shapeIndex]);

  const handleSave = () => {
    const spec = {
      id: `ct_${Date.now().toString(36)}`,
      name: name.trim() || "Özel Tema",
      scheme,
      bg,
      surface,
      surfaceAlt: surface,
      accent,
      skyTop: bg,
      sky,
      sun: accent,
      glow: accent,
      land,
      glyphKind,
      motion,
      fontIndex,
      shapeIndex
    };
    if (onSaveCustomTheme) onSaveCustomTheme(spec);
    setTab("mine");
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: ui.bg }]}>
        <View style={styles.frame}>
          <View style={[styles.header, { borderBottomColor: ui.border }]}>
            <Text style={[styles.headerTitle, { color: ui.text }]}>Tema Atölyesi</Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: ui.surface, borderColor: ui.border }]}
            >
              <Text style={{ color: ui.text, fontWeight: "700", fontSize: 12 }}>Kapat</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabs}>
            {[
              { id: "packs", label: "Popüler Paketler" },
              { id: "builder", label: "Kendin Yap" },
              { id: "mine", label: `Temalarım (${customThemes.length})` }
            ].map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setTab(t.id)}
                style={[
                  styles.tabBtn,
                  {
                    backgroundColor: tab === t.id ? ui.accent : ui.surface,
                    borderColor: tab === t.id ? ui.accent : ui.border
                  }
                ]}
              >
                <Text style={[styles.tabText, { color: tab === t.id ? ui.onAccent : ui.muted }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {tab === "packs" ? (
              <View style={styles.grid}>
                {sortedPacks.map((pack) => {
                  const pt = buildPackTheme(pack.id, { mode: themeMode });
                  const uses = usageCounts[pack.id] || 0;
                  return (
                    <View
                      key={pack.id}
                      style={[
                        styles.gridCard,
                        { backgroundColor: pt.palette.surface, borderColor: pt.palette.border }
                      ]}
                    >
                      <View style={styles.thumbWrap}>
                        <WorldLandscape world={pt.world} height={74} />
                        <FloatingParticles
                          world={pt.world}
                          color={pt.palette.accent}
                          holeColor={pt.palette.surface}
                          count={5}
                          enabled
                        />
                        <View style={[styles.miniTag, { backgroundColor: RARITY_META[pack.rarity || "legendary"].bg }]}>
                          <Text style={[styles.miniTagText, { color: RARITY_META[pack.rarity || "legendary"].text }]}>
                            {RARITY_META[pack.rarity || "legendary"].label}
                            {uses > 0 ? ` · ${uses}` : ""}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.gridBody}>
                        <Text numberOfLines={1} style={[styles.gridTitle, { color: pt.palette.text }]}>
                          {pack.name}
                        </Text>
                        <Text numberOfLines={1} style={[styles.gridSub, { color: pt.palette.mutedText }]}>
                          {MOTION_LABELS[pt.world.motion] || pt.world.motion} · {LAND_LABELS[pt.world.land]}
                        </Text>
                        <TouchableOpacity
                          onPress={() => {
                            if (onSelectPack) onSelectPack(pack.id);
                            onClose();
                          }}
                          style={[styles.applyBtn, { backgroundColor: pt.palette.accent }]}
                        >
                          <Text style={{ color: pt.palette.onAccent, fontWeight: "800", fontSize: 12 }}>
                            Uygula
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {tab === "builder" ? (
              <View style={styles.builder}>
                <View
                  style={[
                    styles.previewCard,
                    {
                      backgroundColor: previewTheme.palette.surface,
                      borderColor: previewTheme.palette.accent,
                      borderRadius: previewTheme.shape.radiusMd
                    }
                  ]}
                >
                  <View style={styles.previewStage}>
                    <WorldLandscape world={previewTheme.world} height={110} />
                    <FloatingParticles
                      world={previewTheme.world}
                      color={previewTheme.palette.accent}
                      holeColor={previewTheme.palette.surface}
                      count={8}
                      enabled
                    />
                  </View>
                  <View style={styles.packBody}>
                    <Text style={[styles.gridTitle, { color: previewTheme.palette.text }]}>
                      {name || "Canlı Önizleme"}
                    </Text>
                    <Text style={{ color: previewTheme.palette.mutedText, fontSize: 12 }}>
                      {MOTION_LABELS[motion]} parçacık · {LAND_LABELS[land]} · Kontrast:{" "}
                      {previewTheme.meta.contrastRatio}:1 ({previewTheme.meta.wcagLevel})
                    </Text>
                  </View>
                </View>

                <Text style={[styles.label, { color: ui.muted }]}>Tema Adı</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Tema adını yaz..."
                  placeholderTextColor={ui.muted}
                  style={[
                    styles.input,
                    { backgroundColor: ui.surface, color: ui.text, borderColor: ui.border }
                  ]}
                />

                <Text style={[styles.label, { color: ui.muted }]}>Renk Paleti</Text>
                <View style={styles.chipGrid}>
                  {COLOR_PRESETS.map((cp) => (
                    <TouchableOpacity
                      key={cp.label}
                      onPress={() => {
                        setBg(cp.bg);
                        setSurface(cp.surface);
                        setAccent(cp.accent);
                        setSky(cp.sky);
                        setScheme(cp.scheme || "dark");
                      }}
                      style={[styles.chip, { backgroundColor: ui.surface, borderColor: cp.accent }]}
                    >
                      <View style={[styles.dot, { backgroundColor: cp.accent }]} />
                      <Text style={[styles.chipText, { color: ui.text }]}>{cp.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.label, { color: ui.muted }]}>Parçacık Hareketi (Canlı)</Text>
                <View style={styles.chipGrid}>
                  {MOTIONS.map((m) => (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setMotion(m)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: motion === m ? ui.accent : ui.surface,
                          borderColor: motion === m ? ui.accent : ui.border
                        }
                      ]}
                    >
                      <Text style={[styles.chipText, { color: motion === m ? ui.onAccent : ui.muted }]}>
                        {MOTION_LABELS[m]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.label, { color: ui.muted }]}>Manzara</Text>
                <View style={styles.chipGrid}>
                  {LAND_TYPES.map((l) => (
                    <TouchableOpacity
                      key={l}
                      onPress={() => setLand(l)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: land === l ? ui.accent : ui.surface,
                          borderColor: land === l ? ui.accent : ui.border
                        }
                      ]}
                    >
                      <Text style={[styles.chipText, { color: land === l ? ui.onAccent : ui.muted }]}>
                        {LAND_LABELS[l] || l}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.label, { color: ui.muted }]}>İkon & Yazı / Köşe Stili</Text>
                <View style={styles.chipGrid}>
                  {GLYPH_KINDS.map((g) => (
                    <TouchableOpacity
                      key={g}
                      onPress={() => setGlyphKind(g)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: glyphKind === g ? ui.accent : ui.surface,
                          borderColor: glyphKind === g ? ui.accent : ui.border
                        }
                      ]}
                    >
                      <Text style={[styles.chipText, { color: glyphKind === g ? ui.onAccent : ui.muted }]}>
                        {GLYPH_LABELS[g] || g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  {FONT_PAIRS.map((fp, idx) => (
                    <TouchableOpacity
                      key={fp.id}
                      onPress={() => setFontIndex(idx)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: fontIndex === idx ? ui.accent : ui.surface,
                          borderColor: fontIndex === idx ? ui.accent : ui.border
                        }
                      ]}
                    >
                      <Text style={[styles.chipText, { color: fontIndex === idx ? ui.onAccent : ui.muted }]}>
                        {fp.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  {SHAPE_PRESETS.map((sp, idx) => (
                    <TouchableOpacity
                      key={sp.id}
                      onPress={() => setShapeIndex(idx)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: shapeIndex === idx ? ui.accent : ui.surface,
                          borderColor: shapeIndex === idx ? ui.accent : ui.border
                        }
                      ]}
                    >
                      <Text style={[styles.chipText, { color: shapeIndex === idx ? ui.onAccent : ui.muted }]}>
                        {sp.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  onPress={handleSave}
                  style={[styles.saveBtn, { backgroundColor: ui.accent }]}
                >
                  <Text style={[styles.saveText, { color: ui.onAccent }]}>Özel Temayı Kaydet</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {tab === "mine" ? (
              customThemes.length === 0 ? (
                <Text style={[styles.emptyText, { color: ui.muted }]}>
                  Henüz özel tema kaydetmedin. "Kendin Yap" sekmesinden oluşturabilirsin.
                </Text>
              ) : (
                <View style={styles.grid}>
                  {customThemes.map((ct) => {
                    const built = buildThemeFromSpec(ct);
                    return (
                      <View
                        key={ct.id}
                        style={[
                          styles.gridCard,
                          { backgroundColor: built.palette.surface, borderColor: built.palette.border }
                        ]}
                      >
                        <View style={styles.thumbWrap}>
                          <WorldLandscape world={built.world} height={74} />
                          <FloatingParticles
                            world={built.world}
                            color={built.palette.accent}
                            holeColor={built.palette.surface}
                            count={5}
                            enabled
                          />
                        </View>
                        <View style={styles.gridBody}>
                          <Text numberOfLines={1} style={[styles.gridTitle, { color: built.palette.text }]}>
                            {ct.name}
                          </Text>
                          <View style={styles.mineActions}>
                            <TouchableOpacity
                              onPress={() => {
                                if (onSelectCustomTheme) onSelectCustomTheme(ct);
                                onClose();
                              }}
                              style={[styles.applyBtn, { backgroundColor: built.palette.accent, flex: 1 }]}
                            >
                              <Text style={{ color: built.palette.onAccent, fontWeight: "800", fontSize: 11 }}>
                                Uygula
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => onDeleteCustomTheme && onDeleteCustomTheme(ct.id)}
                              style={styles.deleteBtn}
                            >
                              <Text style={{ color: "#f87171", fontWeight: "700", fontSize: 11 }}>Sil</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center" },
  frame: { flex: 1, width: "100%", maxWidth: 500, paddingTop: 28 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1
  },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  closeBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  tabs: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 999, borderWidth: 1, alignItems: "center" },
  tabText: { fontSize: 11, fontWeight: "700" },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10
  },
  gridCard: {
    width: "48.2%",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden"
  },
  thumbWrap: { position: "relative", height: 74, overflow: "hidden" },
  miniTag: {
    position: "absolute",
    left: 8,
    top: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999
  },
  miniTagText: { fontSize: 9, fontWeight: "800" },
  gridBody: { padding: 10, gap: 6 },
  gridTitle: { fontSize: 14, fontWeight: "700" },
  gridSub: { fontSize: 11 },
  applyBtn: { paddingVertical: 8, borderRadius: 8, alignItems: "center", marginTop: 2 },
  builder: { gap: 10 },
  previewCard: { borderWidth: 1.5, overflow: "hidden", marginBottom: 4 },
  previewStage: { position: "relative", height: 110, overflow: "hidden" },
  packBody: { padding: 12, gap: 4 },
  label: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  chipText: { fontSize: 11, fontWeight: "600" },
  dot: { width: 9, height: 9, borderRadius: 999 },
  saveBtn: { marginTop: 10, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  saveText: { fontSize: 14, fontWeight: "800" },
  emptyText: { textAlign: "center", marginTop: 32 },
  mineActions: { flexDirection: "row", gap: 6 },
  deleteBtn: {
    paddingHorizontal: 10,
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ef4444"
  }
});
