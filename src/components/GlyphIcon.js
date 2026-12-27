import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { buildEmblem } from "../core/world";

export function GlyphIcon({ glyph, size = 16, color = "#38bdf8", holeColor = "#171d28" }) {
  if (!glyph || !glyph.d) return null;
  const hole = Number(glyph.hole) || 0;
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d={glyph.d} fill={color} />
      {hole > 0 ? <Circle cx="10" cy="10" r={hole} fill={holeColor} /> : null}
    </Svg>
  );
}

export function EmblemIcon({ userSeed = "kampus", size = 28, color = "#38bdf8" }) {
  const cells = buildEmblem(userSeed);
  return (
    <Svg width={size} height={size} viewBox="0 0 7 7">
      {cells.map(([x, y], idx) => (
        <Rect key={idx} x={x} y={y} width="1.05" height="1.05" fill={color} />
      ))}
    </Svg>
  );
}
