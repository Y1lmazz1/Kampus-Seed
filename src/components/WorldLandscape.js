import React, { useMemo } from "react";
import { Image, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Polyline,
  Rect,
  Stop
} from "react-native-svg";
import { createRng, fnv1aHash, randomInt } from "../core/seed";
import { getMascotBanner } from "../data/mascotAssets";
import { MascotCharacter } from "./MascotCharacter";

export function WorldLandscape({ world, height = 110 }) {
  const mascotBanner = useMemo(() => getMascotBanner(world), [world]);
  const elements = useMemo(() => {
    if (!world) return null;
    const r = createRng("land", world.landSeed || "land");
    const uid = fnv1aHash(String(world.landSeed || "land")).toString(36);
    const sky = world.sky || "#182234";
    const skyTop = world.skyTop || sky;
    const sun = world.sun || "#facc15";
    const glow = world.glow || sun;
    const layers = Array.isArray(world.layers) ? world.layers : ["#24344d", "#1c283d", "#131c2b"];
    const sp = world.special && world.special.id ? world.special.id : null;
    const packId = world.packId || "";

    const sx = randomInt(r, 85, 515);
    const sy = randomInt(r, 28, 56);
    const sr = randomInt(r, 14, 28);

    const stars = [];
    const starCount = sp ? 22 : 10;
    for (let i = 0; i < starCount; i += 1) {
      stars.push({
        x: randomInt(r, 12, 588),
        y: randomInt(r, 6, 86),
        rad: (randomInt(r, 6, 15) / 10).toFixed(1),
        op: randomInt(r, 25, sp ? 85 : 50) / 100
      });
    }

    // Yumuşak arka plan bulutları (gezegen, kristal ve mağara dışı dünyalarda)
    const clouds = [];
    if (!["planets", "crystals", "reef"].includes(world.land)) {
      for (let i = 0; i < 3; i += 1) {
        clouds.push({
          cx: randomInt(r, 60, 540),
          cy: randomInt(r, 18, 48),
          rx: randomInt(r, 26, 48)
        });
      }
    }

    const terrainNodes = [];
    layers.slice(0, 3).forEach((fill, k) => {
      const base = 72 + k * 27;
      const kind = world.land;

      if (kind === "city") {
        for (let x = 0; x < 600; ) {
          const w = randomInt(r, 26, 54);
          const y = base - randomInt(r, 6, 46);
          const hasSpire = k === 0 && r() < 0.35;
          terrainNodes.push(
            <G key={`c_${k}_${x}`}>
              <Path d={`M${x} 150V${y}h${w}V150Z`} fill={fill} />
              {hasSpire ? (
                <G>
                  <Line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y - 12} stroke={fill} strokeWidth="2" />
                  <Circle cx={x + w / 2} cy={y - 13} r="1.6" fill={sun} opacity={0.85} />
                </G>
              ) : null}
              {k >= 1
                ? [0, 1].map((row) =>
                    [0, 1].map((col) =>
                      r() < 0.62 ? (
                        <Rect
                          key={`w_${row}_${col}`}
                          x={x + 6 + col * Math.max(9, Math.floor(w / 2.6))}
                          y={y + 8 + row * 11}
                          width={4}
                          height={6}
                          rx={1}
                          fill={sun}
                          opacity={0.48}
                        />
                      ) : null
                    )
                  )
                : null}
            </G>
          );
          x += w + 2;
        }
      } else if (kind === "forest") {
        terrainNodes.push(<Rect key={`fg_${k}`} x={0} y={base + 12} width={600} height={150 - (base + 12)} fill={fill} />);
        for (let x = -6; x < 610; x += randomInt(r, 20, 34)) {
          const y = base - randomInt(r, 10, 36);
          const midY = Math.round((y + base + 12) / 2);
          terrainNodes.push(
            <G key={`f_${k}_${x}`}>
              <Path d={`M${x + 2} ${base + 14}L${x + 14} ${y}L${x + 26} ${base + 14}Z`} fill={fill} />
              <Path d={`M${x + 5} ${midY}L${x + 14} ${y - 6}L${x + 23} ${midY}Z`} fill={fill} />
              {k === 2 && r() < 0.3 ? (
                <Circle cx={x + 14} cy={y + 10} r="1.8" fill={glow} opacity={0.75} />
              ) : null}
            </G>
          );
        }
      } else if (kind === "planets") {
        for (let i = 0; i < 2; i += 1) {
          const x = randomInt(r, 45, 555);
          const y = randomInt(r, 24, 128);
          const s = randomInt(r, 10, Math.max(14, 38 - k * 8));
          const ring = r() < 0.55;
          terrainNodes.push(
            <G key={`p_${k}_${i}`}>
              <Circle cx={x} cy={y} r={s} fill={fill} />
              <Circle cx={x - s * 0.3} cy={y - s * 0.25} r={s * 0.22} fill="#ffffff" opacity={0.14} />
              <Circle cx={x + s * 0.25} cy={y + s * 0.2} r={s * 0.16} fill="#000003" opacity={0.18} />
              {ring ? (
                <Ellipse
                  cx={x}
                  cy={y}
                  rx={s * 1.75}
                  ry={s * 0.34}
                  fill="none"
                  stroke={sun}
                  strokeWidth="1.5"
                  opacity={0.75}
                  transform={`rotate(-14 ${x} ${y})`}
                />
              ) : null}
            </G>
          );
        }
        if (k === 0) {
          terrainNodes.push(
            <Line key="shooting_star" x1="110" y1="22" x2="164" y2="42" stroke={sun} strokeWidth="1.5" opacity={0.65} />
          );
        }
      } else if (kind === "crystals") {
        for (let x = -8; x < 610; x += randomInt(r, 28, 48)) {
          const w = randomInt(r, 18, 32);
          const topY = base - randomInt(r, 18, 48);
          const shY = topY + randomInt(r, 12, 24);
          const tipX = x + Math.round(w * 0.5);
          terrainNodes.push(
            <G key={`cr_${k}_${x}`}>
              <Polygon points={`${x},150 ${x},${shY} ${tipX},${topY} ${x + w},${shY + 4} ${x + w},150`} fill={fill} />
              <Polygon points={`${x},${shY} ${tipX},${topY} ${tipX},150 ${x},150`} fill="#ffffff" opacity={0.15} />
              <Circle cx={tipX} cy={topY} r="1.6" fill={glow} opacity={0.65} />
            </G>
          );
        }
      } else if (kind === "islands") {
        for (let i = 0; i < 2; i += 1) {
          const cx = randomInt(r, 70, 530);
          const cy = base - randomInt(r, 14, 34);
          const rw = randomInt(r, 36, 62);
          const depth = randomInt(r, 18, 30);
          terrainNodes.push(
            <G key={`is_${k}_${i}`}>
              <Path
                d={`M${cx - rw} ${cy}Q${cx} ${cy - 12} ${cx + rw} ${cy}L${cx + rw * 0.55} ${cy + depth * 0.6}L${cx} ${cy + depth}L${cx - rw * 0.5} ${cy + depth * 0.65}Z`}
                fill={fill}
              />
              {/* Ada üstünde minik ağaç ve şelale */}
              <Path d={`M${cx - 10} ${cy - 3}L${cx - 2} ${cy - 20}L${cx + 6} ${cy - 3}Z`} fill={fill} />
              {k === 1 ? (
                <Path d={`M${cx + 10} ${cy + 2}Q${cx + 14} ${cy + 24} ${cx + 12} 150`} fill="none" stroke={glow} strokeWidth="2.5" opacity={0.55} />
              ) : null}
            </G>
          );
        }
      } else if (kind === "ruins") {
        terrainNodes.push(<Rect key={`rb_${k}`} x={0} y={base + 14} width={600} height={150 - (base + 14)} fill={fill} />);
        for (let x = 22; x < 560; x += randomInt(r, 64, 105)) {
          const topY = base - randomInt(r, 16, 40);
          terrainNodes.push(
            <G key={`ru_${k}_${x}`}>
              <Rect x={x} y={topY} width={10} height={150 - topY} fill={fill} />
              <Rect x={x + 26} y={topY + 4} width={10} height={150 - (topY + 4)} fill={fill} />
              <Path d={`M${x - 4} ${topY}Q${x + 18} ${topY - 14} ${x + 40} ${topY}Z`} fill={fill} />
              <Circle cx={x + 18} cy={topY + 8} r="2.2" fill={glow} opacity={0.65} />
            </G>
          );
        }
      } else if (kind === "dunes") {
        const step = randomInt(r, 110, 170);
        let d = `M0 150L0 ${base + 6}`;
        for (let x = 0; x < 660; x += step) {
          const px = x + Math.round(step * 0.62);
          const py = base - randomInt(r, 14, 34);
          const ey = base + randomInt(r, 2, 16);
          d += `Q${px - step * 0.25} ${py - 4} ${px} ${py}Q${px + step * 0.18} ${ey - 4} ${x + step} ${ey}`;
        }
        terrainNodes.push(<Path key={`du_${k}`} d={`${d}L660 150Z`} fill={fill} />);
      } else if (kind === "canyon") {
        let d = `M0 150L0 ${base}`;
        for (let x = 0; x < 620; ) {
          const seg = randomInt(r, 55, 110);
          const y = base - randomInt(r, -8, 40);
          d += `L${x + 12} ${y}L${x + seg - 12} ${y}L${x + seg} ${base + randomInt(r, 0, 14)}`;
          x += seg;
        }
        terrainNodes.push(<Path key={`ca_${k}`} d={`${d}L620 150Z`} fill={fill} />);
      } else if (kind === "reef") {
        terrainNodes.push(
          <Path key={`rfb_${k}`} d={`M0 150L0 ${base + 14}Q150 ${base} 300 ${base + 12}T600 ${base + 8}L600 150Z`} fill={fill} />
        );
        for (let x = 22; x < 570; x += randomInt(r, 48, 82)) {
          const topY = base - randomInt(r, 18, 38);
          terrainNodes.push(
            <G key={`rf_${k}_${x}`}>
              <Path d={`M${x} 150V${topY + 8}Q${x - 8} ${topY} ${x - 10} ${topY - 6}`} fill="none" stroke={fill} strokeWidth="6" strokeLinecap="round" />
              <Path d={`M${x} ${topY + 14}Q${x + 10} ${topY + 4} ${x + 12} ${topY - 4}`} fill="none" stroke={fill} strokeWidth="5" strokeLinecap="round" />
              {k === 2 ? <Circle cx={x + 4} cy={topY - 14} r="2.2" fill={glow} opacity={0.6} /> : null}
            </G>
          );
        }
      } else if (kind === "waves") {
        const step = 68;
        let d = `M0 150L0 ${base}`;
        let crest = "";
        for (let x = 0; x < 660; x += step) {
          d += `Q${x + step / 2} ${base - 20} ${x + step} ${base}`;
          crest += `M${x + 10} ${base - 6}Q${x + step / 2} ${base - 18} ${x + step - 10} ${base - 6} `;
        }
        terrainNodes.push(
          <G key={`wv_${k}`}>
            <Path d={`${d}L660 150Z`} fill={fill} />
            <Path d={crest} fill="none" stroke="#ffffff" strokeWidth="1.4" opacity={0.22} />
            {k === 1 ? (
              <G opacity={0.75}>
                <Polygon points="285,96 298,74 301,96" fill={sun} />
                <Path d="M278 97H308L303 103H283Z" fill={fill} />
              </G>
            ) : null}
          </G>
        );
      } else if (kind === "mountains") {
        const step = randomInt(r, 85, 130);
        let d = `M0 150L0 ${base}`;
        const caps = [];
        for (let x = 0; x < 660; x += step) {
          const peakX = x + step / 2;
          const peakY = base - randomInt(r, 24, 48);
          const endY = base + randomInt(r, 0, 12);
          d += `L${peakX} ${peakY}L${x + step} ${endY}`;
          if (k <= 1) {
            caps.push(
              <Polygon
                key={`cap_${k}_${x}`}
                points={`${peakX},${peakY} ${peakX - 14},${peakY + 14} ${peakX + 14},${peakY + 14}`}
                fill="#ffffff"
                opacity={0.24}
              />
            );
          }
        }
        terrainNodes.push(
          <G key={`mt_${k}`}>
            <Path d={`${d}L660 150Z`} fill={fill} />
            {caps}
          </G>
        );
      } else if (kind === "observatory") {
        terrainNodes.push(
          <Path key={`obg_${k}`} d={`M0 150L0 ${base + 10}Q300 ${base - 14} 600 ${base + 10}L600 150Z`} fill={fill} />
        );
        if (k === 1) {
          terrainNodes.push(
            <G key="obs_dome">
              <Path d="M250 105C250 66 350 66 350 105Z" fill={fill} />
              <Rect x="242" y="103" width="116" height="47" fill={fill} />
              <Path d="M294 72L322 48" stroke={sun} strokeWidth="3.5" strokeLinecap="round" opacity={0.8} />
              <Circle cx="325" cy="45" r="3" fill={sun} opacity={0.9} />
            </G>
          );
        }
      } else if (kind === "lighthouse") {
        terrainNodes.push(
          <Path key={`lhg_${k}`} d={`M0 150L0 ${base + 12}Q150 ${base} 300 ${base + 10}T600 ${base + 8}L600 150Z`} fill={fill} />
        );
        if (k === 1) {
          terrainNodes.push(
            <G key="lh_tower">
              <Polygon points="282,115 290,46 310,46 318,115" fill={fill} />
              <Rect x="288" y="38" width="24" height="10" rx="2" fill={sun} opacity={0.9} />
              <Polygon points="312,43 580,10 580,76" fill={sun} opacity={0.14} />
              <Polygon points="288,43 20,16 20,70" fill={sun} opacity={0.1} />
            </G>
          );
        }
      } else if (kind === "volcano") {
        terrainNodes.push(
          <G key={`vol_${k}`}>
            <Polygon points={`0,150 225,${base - 40} 375,${base - 40} 600,150`} fill={fill} />
            {k === 1 ? (
              <G>
                <Ellipse cx="300" cy={base - 40} rx="34" ry="7" fill={sun} opacity={0.85} />
                <Path d={`M295 ${base - 36}Q308 ${base + 6} 288 150`} fill="none" stroke={glow} strokeWidth="5" opacity={0.7} />
                <Circle cx="304" cy={base - 56} r="7" fill="#ffffff" opacity={0.16} />
                <Circle cx="318" cy={base - 70} r="10" fill="#ffffff" opacity={0.12} />
              </G>
            ) : null}
          </G>
        );
      } else if (kind === "sakura") {
        terrainNodes.push(
          <Path key={`sak_${k}`} d={`M0 150L0 ${base + 12}Q180 ${base - 8} 360 ${base + 10}T600 ${base + 6}L600 150Z`} fill={fill} />
        );
        if (k >= 1) {
          for (let x = 55; x < 560; x += 170) {
            const cy = base - 16;
            terrainNodes.push(
              <G key={`skt_${k}_${x}`}>
                <Rect x={x - 3} y={cy} width={6} height={150 - cy} fill={fill} />
                <Circle cx={x} cy={cy - 4} r="22" fill={glow} opacity={0.35} />
                <Circle cx={x - 16} cy={cy + 4} r="14" fill={glow} opacity={0.3} />
                <Circle cx={x + 16} cy={cy + 4} r="14" fill={glow} opacity={0.3} />
              </G>
            );
          }
        }
      } else {
        // hills
        const step = randomInt(r, 90, 140);
        let d = `M0 150L0 ${base}`;
        for (let x = 0; x < 660; x += step) {
          const y = base + randomInt(r, -20, 16);
          d += `Q${x + step / 2} ${y - 26} ${x + step} ${base}`;
        }
        terrainNodes.push(<Path key={`hl_${k}`} d={`${d}L660 150Z`} fill={fill} />);
      }
    });

    return { uid, sky, skyTop, sun, glow, sx, sy, sr, sp, packId, stars, clouds, terrainNodes };
  }, [world]);

  if (mascotBanner) {
    return (
      <View style={[styles.wrap, { height }]}>
        <Image source={mascotBanner} style={styles.img} resizeMode="cover" />
      </View>
    );
  }

  if (!elements) return null;
  const { uid, sky, skyTop, sun, glow, sx, sy, sr, sp, packId, stars, clouds, terrainNodes } = elements;

  return (
    <View style={[styles.wrap, { height }]}>
      <Svg width="100%" height={height} viewBox="0 0 600 150" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id={`sky_${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={skyTop} />
            <Stop offset="100%" stopColor={sky} />
          </LinearGradient>
        </Defs>

        <Rect width="600" height="150" fill={`url(#sky_${uid})`} />

        {stars.map((st, idx) => (
          <Circle key={`st_${idx}`} cx={st.x} cy={st.y} r={st.rad} fill="#ffffff" opacity={st.op} />
        ))}

        {clouds.map((cl, idx) => (
          <G key={`cl_${idx}`} opacity={0.14}>
            <Ellipse cx={cl.cx} cy={cl.cy} rx={cl.rx} ry={10} fill="#ffffff" />
            <Ellipse cx={cl.cx - cl.rx * 0.38} cy={cl.cy + 3} rx={cl.rx * 0.6} ry={8} fill="#ffffff" />
            <Ellipse cx={cl.cx + cl.rx * 0.42} cy={cl.cy + 3} rx={cl.rx * 0.55} ry={7} fill="#ffffff" />
          </G>
        ))}

        {sp === "eclipse" ? (
          <G>
            <Circle cx={sx} cy={sy} r={sr * 1.65} fill={glow} opacity={0.22} />
            <Circle cx={sx} cy={sy} r={sr * 1.1} fill={sun} />
            <Circle cx={sx} cy={sy} r={sr * 0.9} fill="#090b14" />
          </G>
        ) : sp === "aurora" ? (
          <G>
            <Path d="M-20 38Q180 10 320 34T620 42L620 70Q420 50 300 62T-20 68Z" fill={sun} opacity={0.26} />
            <Path d="M-20 54Q210 26 360 48T620 58L620 82Q400 68 280 78T-20 84Z" fill={glow} opacity={0.22} />
          </G>
        ) : sp === "prism" ? (
          <G>
            <Polygon points="120,0 165,0 260,150 190,150" fill={glow} opacity={0.18} />
            <Polygon points="340,0 385,0 480,150 410,150" fill={sun} opacity={0.18} />
            <Circle cx={sx} cy={sy} r={sr} fill={sun} />
          </G>
        ) : (
          <G>
            <Circle cx={sx} cy={sy} r={sr * 1.5} fill={sun} opacity={0.2} />
            <Circle cx={sx} cy={sy} r={sr} fill={sun} />
          </G>
        )}

        {terrainNodes}

        {packId === "tarot" ? (
          <G>
            <Rect x="10" y="8" width="580" height="134" rx="10" fill="none" stroke={sun} strokeWidth="1.4" opacity={0.6} />
            <Rect x="16" y="14" width="568" height="122" rx="6" fill="none" stroke={glow} strokeWidth="0.8" opacity={0.45} />
            <Circle cx="300" cy="75" r="44" fill="none" stroke={sun} strokeWidth="1" strokeDasharray="4 4" opacity={0.55} />
          </G>
        ) : packId === "sports" ? (
          <G>
            <Polygon points="40,0 95,0 245,150 155,150" fill={sun} opacity={0.12} />
            <Polygon points="505,0 560,0 445,150 355,150" fill={glow} opacity={0.12} />
            <Path d="M-20 140Q300 94 620 140" fill="none" stroke={sun} strokeWidth="1.6" opacity={0.45} />
          </G>
        ) : packId === "cars" ? (
          <G>
            <Polygon points="215,150 282,98 318,98 385,150" fill="#090b10" opacity={0.72} />
            <Line x1="300" y1="100" x2="300" y2="150" stroke={sun} strokeWidth="2" strokeDasharray="7 6" opacity={0.75} />
            <Path d="M510 52A32 32 0 1 1 564 52" fill="none" stroke={sun} strokeWidth="2" strokeDasharray="5 3" opacity={0.6} />
            <Line x1="537" y1="38" x2="554" y2="24" stroke={glow} strokeWidth="2" opacity={0.85} />
          </G>
        ) : packId === "cyber" ? (
          <G>
            <Line x1="0" y1="115" x2="600" y2="115" stroke={glow} strokeWidth="0.8" opacity={0.35} />
            <Line x1="0" y1="132" x2="600" y2="132" stroke={glow} strokeWidth="0.8" opacity={0.35} />
            <Polyline points="120,104 60,150 540,150 480,104" fill="none" stroke={sun} strokeWidth="0.8" opacity={0.35} />
          </G>
        ) : null}
      </Svg>

      {world.mascot ? (
        <View
          pointerEvents="none"
          style={[
            styles.mascotOverlay,
            world.mascot.side === "left" ? { left: "8%" } : { right: "8%" },
            { bottom: Math.max(2, Math.round(height * 0.03)) }
          ]}
        >
          <MascotCharacter
            mascot={world.mascot}
            accent={sun}
            size={Math.max(38, Math.round(height * 0.56))}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", position: "relative", overflow: "hidden" },
  img: { width: "100%", height: "100%" },
  mascotOverlay: { position: "absolute", zIndex: 3 }
});
