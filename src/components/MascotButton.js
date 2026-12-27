import React, { useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

/**
 * Compact, pill-shaped button with subtle mascot-harmonized hover glow and gentle press bounce.
 * Never stretches full-width across the screen.
 */
export function MascotButton({
  label,
  onPress,
  disabled = false,
  bgColor = "#9e95e8",
  textColor = "#000003",
  borderColor,
  glowColor,
  variant = "solid",
  align = "center",
  style
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [hovered, setHovered] = useState(false);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      friction: 6,
      tension: 160,
      useNativeDriver: false
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 140,
      useNativeDriver: false
    }).start();
  };

  const activeGlow = glowColor || bgColor;
  const isOutline = variant === "outline";

  return (
    <Animated.View
      style={[
        {
          alignSelf: align,
          transform: [{ scale: scaleAnim }]
        },
        style
      ]}
    >
      <Pressable
        onPress={onPress}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        style={[
          styles.btn,
          {
            backgroundColor: isOutline ? "transparent" : bgColor,
            borderColor: borderColor || (isOutline ? bgColor : activeGlow),
            opacity: disabled ? 0.55 : 1,
            shadowColor: activeGlow,
            shadowOpacity: hovered ? 0.38 : 0.14,
            shadowRadius: hovered ? 12 : 4,
            shadowOffset: { width: 0, height: hovered ? 4 : 2 }
          }
        ]}
      >
        <View style={[styles.dot, { backgroundColor: isOutline ? bgColor : textColor }]} />
        <Text style={[styles.label, { color: isOutline ? bgColor : textColor }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
    borderWidth: 1.5
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    opacity: 0.75
  },
  label: {
    fontSize: 13,
    fontWeight: "800"
  }
});
