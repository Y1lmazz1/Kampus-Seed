// Kullanıcının 5 renkli botanik paleti: #2b4847, #395750, #587165, #859e87, #c6d9b7
export function getAppUiPalette(themeMode = "dark") {
  if (themeMode === "light") {
    return {
      dark: false,
      shellBg: "#e3ecdd",
      bg: "#f1f6ee",
      surface: "#ffffff",
      surfaceAlt: "#e6efe0",
      border: "#c6d9b7",
      borderStrong: "#587165",
      text: "#2b4847",
      muted: "#587165",
      accent: "#395750",
      accentSoft: "#859e87",
      onAccent: "#ffffff"
    };
  }

  return {
    dark: true,
    shellBg: "#2b4847",
    bg: "#2b4847",
    surface: "#395750",
    surfaceAlt: "#47655c",
    border: "#587165",
    borderStrong: "#859e87",
    text: "#f3f8ef",
    muted: "#b8ceb1",
    accent: "#c6d9b7",
    accentSoft: "#859e87",
    onAccent: "#1d3332"
  };
}
