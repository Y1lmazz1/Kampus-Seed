import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { createRng, randomInt } from "../core/seed";
import { GlyphIcon } from "./GlyphIcon";

function ParticleItem({ item, glyph, color, holeColor }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, {
        toValue: 1,
        duration: item.durationMs,
        easing: item.motion === "blink" || item.motion === "sway" ? Easing.inOut(Easing.sin) : Easing.linear,
        useNativeDriver: false
      })
    );
    const timer = setTimeout(() => loop.start(), item.delayMs);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [anim, item.delayMs, item.durationMs, item.motion]);

  let translateY = 0;
  let translateX = 0;
  let opacity = 0.34;
  let scale = 1;
  let rotate = "0deg";

  if (item.motion === "rise") {
    translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [60, -140] });
    opacity = anim.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 0.38, 0.38, 0] });
    rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  } else if (item.motion === "fall") {
    translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-60, 140] });
    opacity = anim.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 0.36, 0.36, 0] });
    rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "240deg"] });
  } else if (item.motion === "drift") {
    translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [-40, 120] });
    opacity = anim.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.35, 0.35, 0] });
  } else if (item.motion === "blink") {
    opacity = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.12, 0.48, 0.12] });
    scale = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.72, 1.12, 0.72] });
  } else if (item.motion === "orbit") {
    translateX = anim.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 18, 0, -18, 0] });
    translateY = anim.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [-18, 0, 18, 0, -18] });
    rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  } else {
    // sway
    translateX = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-14, 14, -14] });
    translateY = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -14, 0] });
    rotate = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-10deg", "12deg", "-10deg"] });
  }

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: `${item.leftPct}%`,
          top: `${item.topPct}%`,
          opacity,
          transform: [{ translateX }, { translateY }, { scale }, { rotate }]
        }
      ]}
    >
      <GlyphIcon glyph={glyph} size={item.size} color={color} holeColor={holeColor} />
    </Animated.View>
  );
}

export function FloatingParticles({ world, color = "#38bdf8", holeColor = "#171d28", count = 9, enabled = true }) {
  const items = useMemo(() => {
    if (!world || !enabled) return [];
    const r = createRng("fx_rn", world.particleSeed || "fx");
    const motion = world.motion || "rise";
    const mult = (world.tempo && world.tempo.mult) || 1;
    const out = [];
    for (let i = 0; i < count; i += 1) {
      const baseSec = motion === "blink" ? randomInt(r, 4, 7) : randomInt(r, 9, 18);
      out.push({
        id: i,
        leftPct: randomInt(r, 6, 90),
        topPct: randomInt(r, 10, 88),
        size: randomInt(r, 10, 18),
        motion,
        durationMs: Math.round(baseSec * mult * 1000),
        delayMs: randomInt(r, 0, 1200)
      });
    }
    return out;
  }, [world, count, enabled]);

  if (!enabled || !world || !world.particle) return null;

  return (
    <View pointerEvents="none" style={styles.layer}>
      {items.map((item) => (
        <ParticleItem
          key={item.id}
          item={item}
          glyph={world.particle}
          color={color}
          holeColor={holeColor}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    zIndex: 0
  },
  particle: {
    position: "absolute"
  }
});
