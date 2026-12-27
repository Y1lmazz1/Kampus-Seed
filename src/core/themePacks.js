import { contrastRatio, ensureContrast, getWcagLevel } from "./contrast.js";
import { createRng, pick } from "./seed.js";
import { FONT_PAIRS, SHAPE_PRESETS, THEME_VERSION } from "./themeEngine.js";
import { GLYPH_KINDS, LAND_TYPES, MOTIONS, TEMPOS, buildWorld, makeGlyphByKind } from "./world.js";

export const RARITY_META = {
  common: { key: "common", label: "● Yaygın", hp: 120, bg: "#424269", text: "#f2f0ff" },
  uncommon: { key: "uncommon", label: "◆ Sıradışı", hp: 260, bg: "#6c69a5", text: "#ffffff" },
  rare: { key: "rare", label: "✦ Nadir", hp: 480, bg: "#38bdf8", text: "#04121d" },
  mythic: { key: "mythic", label: "✧ Çok Nadir", hp: 720, bg: "#c084fc", text: "#140824" },
  legendary: { key: "legendary", label: "★ Efsanevi", hp: 999, bg: "#facc15", text: "#000003" }
};

export const THEME_PACKS = [
  {
    id: "tarot",
    name: "Tarot Kartları",
    tagline: "Altın varak çerçeve, arkana gökyüzü ve mistik semboller",
    popular: true,
    rarity: "legendary",
    scheme: "dark",
    land: "planets",
    specialId: "eclipse",
    glyphKind: "crescent",
    motion: "blink",
    fontIndex: 1,
    shapeIndex: 1,
    paletteSeed: {
      bg: "#110d1b",
      surface: "#1a1428",
      surfaceAlt: "#251c38",
      accent: "#eab308",
      skyTop: "#0c0818",
      sky: "#241740",
      sun: "#facc15",
      glow: "#c084fc",
      layers: ["#2a1d44", "#1d1433", "#130d24"]
    }
  },
  {
    id: "sports",
    name: "Sporlar & Stadyum",
    tagline: "Projektör ışıkları, pist çizgileri ve dinamik enerji",
    popular: true,
    rarity: "legendary",
    scheme: "dark",
    land: "hills",
    specialId: null,
    glyphKind: "compass",
    motion: "drift",
    fontIndex: 0,
    shapeIndex: 2,
    paletteSeed: {
      bg: "#0b1512",
      surface: "#11221c",
      surfaceAlt: "#193028",
      accent: "#22c55e",
      skyTop: "#091916",
      sky: "#14382c",
      sun: "#bef264",
      glow: "#34d399",
      layers: ["#1c4736", "#143528", "#0d231b"]
    }
  },
  {
    id: "cars",
    name: "Arabalar & Turbo",
    tagline: "Gece asfaltı, far hüzmeleri ve hız kadranı estetiği",
    popular: true,
    rarity: "legendary",
    scheme: "dark",
    land: "city",
    specialId: null,
    glyphKind: "polygon",
    motion: "drift",
    fontIndex: 2,
    shapeIndex: 0,
    paletteSeed: {
      bg: "#0e1015",
      surface: "#171a22",
      surfaceAlt: "#222733",
      accent: "#ef4444",
      skyTop: "#090b10",
      sky: "#1e2230",
      sun: "#f97316",
      glow: "#fb7185",
      layers: ["#282d3d", "#1c202c", "#12151e"]
    }
  },
  {
    id: "campus",
    name: "Kampüs & Akademik",
    tagline: "Kütüphane gecesi, mürekkep mavisi ve odaklanmış okuma",
    popular: true,
    rarity: "legendary",
    scheme: "dark",
    land: "ruins",
    specialId: null,
    glyphKind: "star",
    motion: "rise",
    fontIndex: 1,
    shapeIndex: 1,
    paletteSeed: {
      bg: "#0f1624",
      surface: "#172033",
      surfaceAlt: "#212e47",
      accent: "#38bdf8",
      skyTop: "#0b111e",
      sky: "#1a2b4c",
      sun: "#fde047",
      glow: "#60a5fa",
      layers: ["#25395e", "#1b2b49", "#121d33"]
    }
  },
  {
    id: "cyber",
    name: "Siberpunk Terminal",
    tagline: "Neon ufuk ızgarası, retro güneş ve kod atmosferi",
    popular: false,
    rarity: "legendary",
    scheme: "dark",
    land: "crystals",
    specialId: "prism",
    glyphKind: "rune",
    motion: "rise",
    fontIndex: 2,
    shapeIndex: 0,
    paletteSeed: {
      bg: "#090b18",
      surface: "#11152c",
      surfaceAlt: "#1a2040",
      accent: "#22d3ee",
      skyTop: "#140b2e",
      sky: "#28154e",
      sun: "#f43f5e",
      glow: "#38bdf8",
      layers: ["#261d52", "#1a153b", "#110d28"]
    }
  },
  {
    id: "botanical",
    name: "Botanik Defter",
    tagline: "Sıcak kağıt tonu, yaprak motifleri ve sakinlik",
    popular: false,
    rarity: "legendary",
    scheme: "light",
    land: "forest",
    specialId: null,
    glyphKind: "leaf",
    motion: "sway",
    fontIndex: 1,
    shapeIndex: 2,
    paletteSeed: {
      bg: "#f4f1ea",
      surface: "#faf8f2",
      surfaceAlt: "#ebe6da",
      accent: "#15803d",
      skyTop: "#d7e7d8",
      sky: "#eef4ea",
      sun: "#eab308",
      glow: "#4ade80",
      layers: ["#9ec2a2", "#6c9b74", "#3d6b47"]
    }
  }
];

const PACK_MAP = new Map(THEME_PACKS.map((p) => [p.id, p]));

export function getThemePack(packId) {
  return PACK_MAP.get(packId) || null;
}

export function buildThemeFromSpec(spec, { userSeed = "gezgin", noteSeed = "custom" } = {}) {
  const dark = spec.scheme !== "light";
  const bg = !dark && spec.schemeForced ? "#f4f6fa" : spec.bg || (dark ? "#111520" : "#f4f6fa");
  const surface = !dark && spec.schemeForced ? "#ffffff" : spec.surface || (dark ? "#181e2e" : "#ffffff");
  const surfaceAlt = !dark && spec.schemeForced ? "#ebeff6" : spec.surfaceAlt || (dark ? "#222a3f" : "#ebeff6");
  const accent = ensureContrast(spec.accent || "#38bdf8", surface, 3.0);
  const text = ensureContrast(dark ? "#f4f7fc" : "#111827", surface, 4.5);
  const mutedText = ensureContrast(dark ? "#9aa7bd" : "#4b5563", surfaceAlt, 4.5);
  const onAccent = ensureContrast(dark ? "#090d16" : "#ffffff", accent, 4.5);
  const border = !dark && spec.schemeForced ? "#cfd7e6" : spec.border || (dark ? "#2d3752" : "#cfd7e6");
  const ratio = contrastRatio(text, surface);

  const fontIdx = Number.isInteger(spec.fontIndex)
    ? Math.max(0, Math.min(FONT_PAIRS.length - 1, spec.fontIndex))
    : 0;
  const shapeIdx = Number.isInteger(spec.shapeIndex)
    ? Math.max(0, Math.min(SHAPE_PRESETS.length - 1, spec.shapeIndex))
    : 1;

  const baseWorld = buildWorld({
    userSeed,
    noteSeed,
    scheme: dark ? "dark" : "light",
    noteHue: 205
  });

  const glyphKind = GLYPH_KINDS.includes(spec.glyphKind) ? spec.glyphKind : baseWorld.icon.kind;
  const icon = makeGlyphByKind(glyphKind, createRng("pack_glyph", spec.id || "custom", noteSeed));

  return {
    version: THEME_VERSION,
    userSeed,
    noteSeed,
    scheme: dark ? "dark" : "light",
    pack: spec.packId
      ? { id: spec.packId, name: spec.name || spec.packId }
      : { id: "custom", name: spec.name || "Özel Tema" },
    palette: { bg, surface, surfaceAlt, text, mutedText, accent, onAccent, border },
    typography: FONT_PAIRS[fontIdx],
    shape: SHAPE_PRESETS[shapeIdx],
    world: {
      ...baseWorld,
      land: LAND_TYPES.includes(spec.land) ? spec.land : baseWorld.land,
      packId: spec.packId || "custom",
      special: spec.specialId ? { id: spec.specialId, name: spec.specialId, rarity: "rare" } : null,
      skyTop: spec.skyTop || baseWorld.skyTop,
      sky: spec.sky || baseWorld.sky,
      sun: spec.sun || accent,
      glow: spec.glow || accent,
      layers: Array.isArray(spec.layers) && spec.layers.length === 3 ? spec.layers : baseWorld.layers,
      icon,
      motion: MOTIONS.includes(spec.motion) ? spec.motion : baseWorld.motion,
      tempo: TEMPOS.find((t) => t.id === spec.tempoId) || baseWorld.tempo
    },
    meta: { hueFamily: spec.name || "özel", contrastRatio: ratio, wcagLevel: getWcagLevel(ratio) }
  };
}

export function buildPackTheme(packId, { userSeed = "gezgin", noteSeed = "pack", mode = "auto" } = {}) {
  const pack = getThemePack(packId);
  if (!pack) return null;
  const rng = createRng("pack_var", pack.id, userSeed, noteSeed);
  const chosenLand = rng() < 0.7 ? pack.land : pick(rng, LAND_TYPES);
  const targetScheme = mode === "light" || mode === "dark" ? mode : pack.scheme;
  const schemeForced = targetScheme !== pack.scheme;
  return buildThemeFromSpec(
    {
      ...pack.paletteSeed,
      id: pack.id,
      packId: pack.id,
      name: pack.name,
      scheme: targetScheme,
      schemeForced,
      land: chosenLand,
      specialId: pack.specialId,
      glyphKind: pack.glyphKind,
      motion: pack.motion,
      fontIndex: pack.fontIndex,
      shapeIndex: pack.shapeIndex
    },
    { userSeed, noteSeed }
  );
}
