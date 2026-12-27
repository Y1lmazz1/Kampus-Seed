import { Platform } from "react-native";
import { generateNoteTheme } from "./themeEngine";
import { buildPackTheme, buildThemeFromSpec } from "./themePacks";

export const LAND_LABELS = {
  mountains: "Dağlar",
  hills: "Tepeler",
  city: "Şehir",
  waves: "Dalgalar",
  forest: "Orman",
  planets: "Gezegenler",
  dunes: "Kumullar",
  crystals: "Kristaller",
  islands: "Yüzen Adalar",
  ruins: "Antik Kalıntılar",
  canyon: "Kanyon",
  reef: "Mercan Resifi",
  observatory: "Rasathane",
  lighthouse: "Deniz Feneri",
  volcano: "Yanardağ",
  sakura: "Kiraz Bahçesi"
};

export const GLYPH_LABELS = {
  star: "Yıldız",
  polygon: "Çokgen",
  crescent: "Hilal",
  leaf: "Yaprak",
  compass: "Pusula",
  crystal: "Kristal",
  orbital: "Yörünge",
  rune: "Rün"
};

export function getFontFamily(typography) {
  if (!typography) return undefined;
  if (typography.isMono) {
    return Platform.select({
      web: "'JetBrains Mono', 'Courier New', monospace",
      ios: "Menlo",
      android: "monospace",
      default: "monospace"
    });
  }
  if (typography.isSerif) {
    return Platform.select({
      web: "'Fraunces', Georgia, serif",
      ios: "Georgia",
      android: "serif",
      default: "serif"
    });
  }
  return Platform.select({
    web: "'Space Grotesk', 'Inter', system-ui, sans-serif",
    default: undefined
  });
}

export function resolveNoteTheme(note, fallbackUserSeed = "kampus", mode = "dark") {
  const noteSeed = (note && note.note_seed) || "ns_campus";
  const userSeed = (note && note.author_seed) || fallbackUserSeed;
  const effectiveMode = mode === "light" || mode === "dark" ? mode : "auto";

  if (
    note &&
    note.custom_theme &&
    typeof note.custom_theme === "object" &&
    (note.custom_theme.accent || note.custom_theme.bg)
  ) {
    return buildThemeFromSpec(
      {
        ...note.custom_theme,
        scheme: effectiveMode === "auto" ? note.custom_theme.scheme || "dark" : effectiveMode
      },
      { userSeed, noteSeed }
    );
  }
  if (note && note.theme_pack_id) {
    const packed = buildPackTheme(note.theme_pack_id, {
      userSeed,
      noteSeed,
      mode: effectiveMode
    });
    if (packed) return packed;
  }
  return generateNoteTheme(userSeed, noteSeed, { mode: effectiveMode, minContrast: 4.5 });
}
