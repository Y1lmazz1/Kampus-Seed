export function normalizeHex(hex) {
  if (typeof hex !== "string") return "#000000";
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return "#" + clean.split("").map((ch) => ch + ch).join("").toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return "#" + clean.toLowerCase();
  }
  return "#000000";
}

export function hexToRgb(hex) {
  const normalized = normalizeHex(hex);
  const num = parseInt(normalized.slice(1), 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgbToHex(r, g, b) {
  const clampByte = (n) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n) => clampByte(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hslToHex(h, s, l) {
  const hue = (((Number(h) % 360) + 360) % 360) / 360;
  const sat = Math.max(0, Math.min(100, Number(s))) / 100;
  const light = Math.max(0, Math.min(100, Number(l))) / 100;

  if (sat === 0) {
    const val = light * 255;
    return rgbToHex(val, val, val);
  }

  const hue2rgb = (p, q, t) => {
    let temp = t;
    if (temp < 0) temp += 1;
    if (temp > 1) temp -= 1;
    if (temp < 1 / 6) return p + (q - p) * 6 * temp;
    if (temp < 1 / 2) return q;
    if (temp < 2 / 3) return p + (q - p) * (2 / 3 - temp) * 6;
    return p;
  };

  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;
  return rgbToHex(
    hue2rgb(p, q, hue + 1 / 3) * 255,
    hue2rgb(p, q, hue) * 255,
    hue2rgb(p, q, hue - 1 / 3) * 255
  );
}

export function hexToHsl(hex) {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const t = (ch) => {
    const s = ch / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * t(r) + 0.7152 * t(g) + 0.0722 * t(b);
}

export function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  return Number(((Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05)).toFixed(2));
}

export function getWcagLevel(ratio) {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  return "FAIL";
}

export function ensureContrast(fgHex, bgHex, minRatio = 4.5) {
  const targetRatio = Math.max(1, Number(minRatio) || 4.5);
  let currentFg = normalizeHex(fgHex);
  const bg = normalizeHex(bgHex);
  let currentRatio = contrastRatio(currentFg, bg);
  if (currentRatio >= targetRatio) return currentFg;

  const bgLum = relativeLuminance(bg);
  const hsl = hexToHsl(currentFg);
  const dir = bgLum > 0.5 ? -1 : 1;

  for (let step = 1; step <= 100; step += 1) {
    const nextL = Math.max(0, Math.min(100, hsl.l + dir * step));
    const candidate = hslToHex(hsl.h, hsl.s, nextL);
    const ratio = contrastRatio(candidate, bg);
    if (ratio >= targetRatio) return candidate;
    if (nextL === 0 || nextL === 100) {
      currentFg = candidate;
      currentRatio = ratio;
      break;
    }
  }

  const darkRatio = contrastRatio("#0b0f17", bg);
  const lightRatio = contrastRatio("#f8fafc", bg);
  const best = darkRatio >= lightRatio ? "#0b0f17" : "#f8fafc";
  return contrastRatio(best, bg) > currentRatio ? best : currentFg;
}
