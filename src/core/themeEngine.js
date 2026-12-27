import { createRng, pick, randomInt } from "./seed.js";
import { contrastRatio, ensureContrast, getWcagLevel, hslToHex } from "./contrast.js";
import { buildWorld } from "./world.js";

export const THEME_VERSION = 4;

const HUE_FAMILIES = [
  { name: "crimson", min: 345, max: 360 },
  { name: "rose", min: 0, max: 18 },
  { name: "amber", min: 22, max: 45 },
  { name: "gold", min: 46, max: 58 },
  { name: "lime", min: 65, max: 95 },
  { name: "emerald", min: 125, max: 162 },
  { name: "teal", min: 165, max: 188 },
  { name: "cyan", min: 190, max: 212 },
  { name: "cobalt", min: 215, max: 242 },
  { name: "indigo", min: 245, max: 268 },
  { name: "violet", min: 270, max: 295 },
  { name: "magenta", min: 298, max: 335 }
];

export const FONT_PAIRS = [
  { id: "modern", label: "Modern", isSerif: false, isMono: false },
  { id: "editorial", label: "Editöryal (Serif)", isSerif: true, isMono: false },
  { id: "technical", label: "Teknik (Mono)", isSerif: false, isMono: true }
];

export const SHAPE_PRESETS = [
  { id: "sharp", label: "Keskin", radiusSm: 4, radiusMd: 8, radiusLg: 12, borderWidth: 2 },
  { id: "balanced", label: "Dengeli", radiusSm: 8, radiusMd: 14, radiusLg: 20, borderWidth: 1 },
  { id: "soft", label: "Yumuşak", radiusSm: 12, radiusMd: 18, radiusLg: 24, borderWidth: 1 }
];

function getHueFamilyByHue(hue) {
  const n = ((Number(hue) % 360) + 360) % 360;
  for (const f of HUE_FAMILIES) {
    if (f.name === "crimson" && n >= 345) return f.name;
    if (n >= f.min && n <= f.max) return f.name;
  }
  return "cobalt";
}

function resolveScheme(mode, rng) {
  if (mode === "light" || mode === "dark") return mode;
  return rng() >= 0.4 ? "dark" : "light";
}

function buildPalette(scheme, baseHue, noteHue, rng, minContrast) {
  if (scheme === "dark") {
    const bgLight = randomInt(rng, 7, 12);
    const surfaceLight = bgLight + randomInt(rng, 4, 6);
    const bg = hslToHex(baseHue, randomInt(rng, 12, 26), bgLight);
    const surface = hslToHex(noteHue, randomInt(rng, 14, 30), surfaceLight);
    const surfaceAlt = hslToHex(noteHue, randomInt(rng, 14, 30), surfaceLight + 6);
    const text = ensureContrast(hslToHex(noteHue, 14, 95), surface, minContrast);
    const mutedText = ensureContrast(hslToHex(noteHue, 16, 68), surfaceAlt, 4.5);
    const accent = ensureContrast(hslToHex(noteHue, randomInt(rng, 68, 92), 62), surface, 3.0);
    const onAccent = ensureContrast("#090d16", accent, 4.5);
    const border = hslToHex(noteHue, 26, surfaceLight + 11);
    return { bg, surface, surfaceAlt, text, mutedText, accent, onAccent, border };
  }

  const bgLight = randomInt(rng, 93, 97);
  const surfaceLight = Math.max(88, bgLight - 3);
  const bg = hslToHex(baseHue, randomInt(rng, 14, 28), bgLight);
  const surface = hslToHex(noteHue, randomInt(rng, 16, 32), surfaceLight);
  const surfaceAlt = hslToHex(noteHue, randomInt(rng, 16, 32), surfaceLight - 5);
  const text = ensureContrast(hslToHex(noteHue, 26, 14), surface, minContrast);
  const mutedText = ensureContrast(hslToHex(noteHue, 18, 40), surfaceAlt, 4.5);
  const accent = ensureContrast(hslToHex(noteHue, randomInt(rng, 64, 88), 43), surface, 3.0);
  const onAccent = ensureContrast("#ffffff", accent, 4.5);
  const border = hslToHex(noteHue, 28, Math.max(70, surfaceLight - 12));
  return { bg, surface, surfaceAlt, text, mutedText, accent, onAccent, border };
}

export function generateUserTheme(userSeed, options = {}) {
  const clean = String(userSeed || "default_user").trim() || "default_user";
  const mode = options.mode || "auto";
  const idRng = createRng("user_identity", clean);
  const scRng = createRng("user_scheme", clean, mode);
  const baseHue = randomInt(idRng, 0, 359);
  const scheme = resolveScheme(mode, scRng);
  return {
    userSeed: clean,
    scheme,
    palette: buildPalette(scheme, baseHue, baseHue, scRng, 4.5),
    typography: pick(idRng, FONT_PAIRS),
    shape: pick(idRng, SHAPE_PRESETS),
    meta: { hueFamily: getHueFamilyByHue(baseHue), baseHue }
  };
}

export function generateNoteTheme(userSeed, noteSeed, options = {}) {
  const cleanUser = String(userSeed || "default_user").trim() || "default_user";
  const cleanNote = String(noteSeed || "default_note").trim() || "default_note";
  const mode = options.mode || "auto";
  const minContrast = typeof options.minContrast === "number" ? options.minContrast : 4.5;

  const userRng = createRng("user_identity", cleanUser);
  const noteRng = createRng("note_variation", cleanUser, cleanNote);
  const schemeRng = createRng("note_scheme", cleanUser, cleanNote, mode);

  const baseHue = randomInt(userRng, 0, 359);
  const noteHue = (((baseHue + randomInt(noteRng, -52, 52)) % 360) + 360) % 360;
  const scheme = resolveScheme(mode, schemeRng);
  const palette = buildPalette(scheme, baseHue, noteHue, noteRng, minContrast);
  const typography = noteRng() < 0.25 ? pick(noteRng, FONT_PAIRS) : pick(userRng, FONT_PAIRS);
  const shape = noteRng() < 0.25 ? pick(noteRng, SHAPE_PRESETS) : pick(userRng, SHAPE_PRESETS);
  const ratio = contrastRatio(palette.text, palette.surface);
  const world = buildWorld({ userSeed: cleanUser, noteSeed: cleanNote, scheme, noteHue });

  return {
    version: THEME_VERSION,
    userSeed: cleanUser,
    noteSeed: cleanNote,
    scheme,
    pack: null,
    palette,
    typography,
    shape,
    world,
    meta: {
      hueFamily: getHueFamilyByHue(noteHue),
      baseHue,
      noteHue,
      contrastRatio: ratio,
      wcagLevel: getWcagLevel(ratio)
    }
  };
}
