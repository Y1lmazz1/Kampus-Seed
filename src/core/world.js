import { createRng, pick, randomInt } from "./seed.js";
import { hslToHex } from "./contrast.js";

export const WORLD_VERSION = 3;

export const LAND_TYPES = [
  "mountains",
  "hills",
  "city",
  "waves",
  "forest",
  "planets",
  "dunes",
  "crystals",
  "islands",
  "ruins",
  "canyon",
  "reef",
  "observatory",
  "lighthouse",
  "volcano",
  "sakura"
];

export const MOTIONS = ["rise", "fall", "drift", "blink", "sway", "orbit"];

export const TEMPOS = [
  { id: "calm", mult: 1.35, label: "Sakin" },
  { id: "steady", mult: 1.0, label: "Akıcı" },
  { id: "lively", mult: 0.72, label: "Canlı" }
];

export const SPECIAL_WORLDS = [
  { id: "eclipse", name: "Güneş Tutulması", rarity: "rare", weight: 3 },
  { id: "aurora", name: "Kuzey Işıkları", rarity: "rare", weight: 3 },
  { id: "bloodmoon", name: "Kanlı Ay", rarity: "rare", weight: 2 },
  { id: "biolum", name: "Işıldayan Gece", rarity: "rare", weight: 2 },
  { id: "cosmos", name: "İkiz Güneş", rarity: "mythic", weight: 1 },
  { id: "prism", name: "Prizma Serabı", rarity: "mythic", weight: 1 }
];

export const GLYPH_KINDS = [
  "star",
  "polygon",
  "crescent",
  "leaf",
  "compass",
  "crystal",
  "orbital",
  "rune"
];

export const MASCOT_EXPRESSIONS = ["happy", "starry", "sleepy", "thinking", "wink"];
export const MASCOT_LEAVES = ["twin", "curled", "bloom"];
export const MASCOT_ACTIVITIES = [
  "reading",
  "painting",
  "singing",
  "stargazing",
  "coding",
  "waving",
  "coffee",
  "camera",
  "gardening",
  "magic",
  "skate",
  "writing"
];
export const MASCOT_POSES = [
  "jumping",
  "rolling",
  "lounging",
  "floating",
  "peeking",
  "dancing",
  "spinning",
  "stretching",
  "celebrating",
  "sprinting"
];
export const MASCOT_ACCESSORIES = [
  "none",
  "glasses",
  "band",
  "goggles",
  "visor",
  "wizard",
  "crown",
  "headphones",
  "beret",
  "scarf",
  "halo",
  "grad_cap"
];

const LEGENDARY_ART_PACKS = [
  { id: "tarot", name: "Tarot Kartları" },
  { id: "sports", name: "Sporlar & Stadyum" },
  { id: "cars", name: "Arabalar & Turbo" },
  { id: "campus", name: "Kampüs & Akademik" },
  { id: "cyber", name: "Siberpunk Terminal" },
  { id: "botanical", name: "Botanik Defter" }
];

const f1 = (n) => n.toFixed(1);

function makeStarGlyph(rng) {
  const points = randomInt(rng, 3, 9);
  const outer = randomInt(rng, 7, 9);
  const inner = randomInt(rng, 2, 6);
  const curved = rng() < 0.5;
  const rot = rng() * Math.PI * 2;
  const pt = (i) => {
    const a = rot + (i * Math.PI) / points;
    const r = i % 2 ? inner : outer;
    return [10 + r * Math.cos(a), 10 + r * Math.sin(a)];
  };
  const [sx, sy] = pt(0);
  let d = `M${f1(sx)} ${f1(sy)}`;
  for (let i = 1; i <= points * 2; i += 1) {
    const [x, y] = pt(i);
    if (curved) {
      if (i % 2 === 1) {
        const [ex, ey] = pt(i + 1);
        d += `Q${f1(x)} ${f1(y)} ${f1(ex)} ${f1(ey)}`;
      }
    } else {
      d += `L${f1(x)} ${f1(y)}`;
    }
  }
  return { d: `${d}Z`, hole: rng() < 0.5 ? randomInt(rng, 1, 2) : 0 };
}

function makePolygonGlyph(rng) {
  const sides = pick(rng, [3, 4, 5, 6, 8]);
  const r = randomInt(rng, 7, 9);
  const rot = rng() * Math.PI * 2;
  const squash = rng() < 0.4 ? 0.72 : 1;
  let d = "";
  for (let i = 0; i < sides; i += 1) {
    const a = rot + (i * Math.PI * 2) / sides;
    d += `${i === 0 ? "M" : "L"}${f1(10 + r * Math.cos(a))} ${f1(10 + r * squash * Math.sin(a))}`;
  }
  return { d: `${d}Z`, hole: rng() < 0.45 ? randomInt(rng, 2, 3) : 0 };
}

function makeCrescentGlyph(rng) {
  const rot = rng() * Math.PI * 2;
  const r = randomInt(rng, 7, 9);
  const depth = randomInt(rng, 1, 5);
  const rotPt = (x, y) => {
    const dx = x - 10;
    const dy = y - 10;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return [10 + dx * c - dy * s, 10 + dx * s + dy * c];
  };
  const [ax, ay] = rotPt(10, 10 - r);
  const [bx, by] = rotPt(10, 10 + r);
  const [c1x, c1y] = rotPt(10 + r * 1.35, 10);
  const [c2x, c2y] = rotPt(10 + depth, 10);
  return {
    d: `M${f1(ax)} ${f1(ay)}Q${f1(c1x)} ${f1(c1y)} ${f1(bx)} ${f1(by)}Q${f1(c2x)} ${f1(c2y)} ${f1(ax)} ${f1(ay)}Z`,
    hole: 0
  };
}

function makeLeafGlyph(rng) {
  const rot = rng() * Math.PI * 2;
  const len = randomInt(rng, 7, 9);
  const wid = randomInt(rng, 5, 9);
  const rotPt = (x, y) => {
    const dx = x - 10;
    const dy = y - 10;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return [10 + dx * c - dy * s, 10 + dx * s + dy * c];
  };
  const [tx, ty] = rotPt(10, 10 - len);
  const [bx, by] = rotPt(10, 10 + len);
  const [lx, ly] = rotPt(10 - wid, 11);
  const [rx, ry] = rotPt(10 + wid, 11);
  return {
    d: `M${f1(tx)} ${f1(ty)}Q${f1(rx)} ${f1(ry)} ${f1(bx)} ${f1(by)}Q${f1(lx)} ${f1(ly)} ${f1(tx)} ${f1(ty)}Z`,
    hole: rng() < 0.35 ? 1.5 : 0
  };
}

function makeCompassGlyph(rng) {
  const arms = rng() < 0.65 ? 4 : 8;
  const outer = randomInt(rng, 8, 9);
  const pinch = randomInt(rng, 2, 3);
  const rot = rng() * Math.PI * 0.5;
  const pt = (i) => {
    const a = rot + (i * Math.PI) / arms;
    const r = i % 2 ? pinch : outer;
    return [10 + r * Math.cos(a), 10 + r * Math.sin(a)];
  };
  const [sx, sy] = pt(0);
  let d = `M${f1(sx)} ${f1(sy)}`;
  for (let i = 1; i <= arms * 2; i += 2) {
    const [cx, cy] = pt(i);
    const [ex, ey] = pt(i + 1);
    d += `Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}`;
  }
  return { d: `${d}Z`, hole: rng() < 0.5 ? 1.5 : 0 };
}

function makeCrystalGlyph(rng) {
  const rot = rng() * Math.PI * 2;
  const h = randomInt(rng, 7, 9);
  const w = randomInt(rng, 4, 6);
  const shoulder = randomInt(rng, 2, 5);
  const rotPt = (x, y) => {
    const dx = x - 10;
    const dy = y - 10;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return [10 + dx * c - dy * s, 10 + dx * s + dy * c];
  };
  const pts = [
    rotPt(10, 10 - h),
    rotPt(10 + w, 10 - shoulder),
    rotPt(10 + w * 0.85, 10 + shoulder),
    rotPt(10, 10 + h),
    rotPt(10 - w * 0.85, 10 + shoulder),
    rotPt(10 - w, 10 - shoulder)
  ];
  return {
    d: pts.map(([x, y], idx) => `${idx === 0 ? "M" : "L"}${f1(x)} ${f1(y)}`).join("") + "Z",
    hole: rng() < 0.4 ? 1.5 : 0
  };
}

function makeOrbitalGlyph(rng) {
  const rot = rng() * Math.PI;
  const rx = randomInt(rng, 7, 9);
  const ry = randomInt(rng, 3, 5);
  const core = randomInt(rng, 2, 3);
  const rotPt = (x, y) => {
    const dx = x - 10;
    const dy = y - 10;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return [10 + dx * c - dy * s, 10 + dx * s + dy * c];
  };
  const [lx, ly] = rotPt(10 - rx, 10);
  const [rxp, ryp] = rotPt(10 + rx, 10);
  const [tx, ty] = rotPt(10, 10 - ry * 1.6);
  const [bx, by] = rotPt(10, 10 + ry * 1.6);
  const ringOuter = `M${f1(lx)} ${f1(ly)}Q${f1(tx)} ${f1(ty)} ${f1(rxp)} ${f1(ryp)}Q${f1(bx)} ${f1(by)} ${f1(lx)} ${f1(ly)}Z`;
  const [ilx, ily] = rotPt(10 - (rx - 2), 10);
  const [irx, iry] = rotPt(10 + (rx - 2), 10);
  const [itx, ity] = rotPt(10, 10 - Math.max(1.2, ry - 1.5) * 1.6);
  const [ibx, iby] = rotPt(10, 10 + Math.max(1.2, ry - 1.5) * 1.6);
  const ringInner = `M${f1(ilx)} ${f1(ily)}Q${f1(ibx)} ${f1(iby)} ${f1(irx)} ${f1(iry)}Q${f1(itx)} ${f1(ity)} ${f1(ilx)} ${f1(ily)}Z`;
  const [c1x, c1y] = rotPt(10, 10 - core);
  const [c2x, c2y] = rotPt(10 + core, 10);
  const [c3x, c3y] = rotPt(10, 10 + core);
  const [c4x, c4y] = rotPt(10 - core, 10);
  const jewel = `M${f1(c1x)} ${f1(c1y)}L${f1(c2x)} ${f1(c2y)}L${f1(c3x)} ${f1(c3y)}L${f1(c4x)} ${f1(c4y)}Z`;
  return { d: `${ringOuter}${ringInner}${jewel}`, hole: 0 };
}

function makeRuneGlyph(rng) {
  let d = "";
  let count = 0;
  for (let gx = 0; gx < 2; gx += 1) {
    for (let gy = 0; gy < 3; gy += 1) {
      if (rng() < 0.55) {
        const x1 = 4 + gx * 4;
        const y1 = 4 + gy * 4;
        const x2 = 16 - (gx + 1) * 4;
        d += `M${x1} ${y1}L${x1 + 3} ${y1}L${x1 + 3} ${y1 + 3}L${x1} ${y1 + 3}Z`;
        if (x2 !== x1) {
          d += `M${x2} ${y1}L${x2 + 3} ${y1}L${x2 + 3} ${y1 + 3}L${x2} ${y1 + 3}Z`;
        }
        count += 1;
      }
    }
  }
  if (count === 0) d = "M8 4L12 4L12 16L8 16ZM4 8L16 8L16 12L4 12Z";
  return { d, hole: 0 };
}

export function makeGlyphByKind(kind, rng) {
  switch (kind) {
    case "polygon":
      return { kind, ...makePolygonGlyph(rng) };
    case "crescent":
      return { kind, ...makeCrescentGlyph(rng) };
    case "leaf":
      return { kind, ...makeLeafGlyph(rng) };
    case "compass":
      return { kind, ...makeCompassGlyph(rng) };
    case "crystal":
      return { kind, ...makeCrystalGlyph(rng) };
    case "orbital":
      return { kind, ...makeOrbitalGlyph(rng) };
    case "rune":
      return { kind, ...makeRuneGlyph(rng) };
    case "star":
    default:
      return { kind: "star", ...makeStarGlyph(rng) };
  }
}

function rollSpecialWorld(rng) {
  const r = rng();
  // Son derece nadir (~%0.5 / 200'de 1) ConseptArt (Efsanevi) teması
  if (r < 0.005) {
    const art = pick(rng, LEGENDARY_ART_PACKS);
    return {
      id: `legendary_${art.id}`,
      packId: art.id,
      name: art.name,
      rarity: "legendary"
    };
  }
  // ~%11.5 olasılıkla nadir / çok nadir atmosferik dünya çıkar
  if (r >= 0.12) return null;
  const totalWeight = SPECIAL_WORLDS.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * totalWeight;
  for (const item of SPECIAL_WORLDS) {
    roll -= item.weight;
    if (roll <= 0) return { id: item.id, name: item.name, rarity: item.rarity };
  }
  return { ...SPECIAL_WORLDS[0] };
}

function buildSpecialAtmosphere(special, hue, dark) {
  switch (special.id) {
    case "eclipse":
      return {
        skyTop: hslToHex(252, 42, 8),
        sky: hslToHex(268, 48, 17),
        sun: hslToHex(38, 95, 68),
        glow: hslToHex(280, 72, 55),
        layers: [0, 1, 2].map((i) => hslToHex(258 + i * 8, 32, 22 - i * 6))
      };
    case "aurora":
      return {
        skyTop: hslToHex(218, 52, 9),
        sky: hslToHex(195, 48, 16),
        sun: hslToHex(156, 88, 66),
        glow: hslToHex(284, 82, 64),
        layers: [0, 1, 2].map((i) => hslToHex(198 + i * 10, 38, 28 - i * 7))
      };
    case "bloodmoon":
      return {
        skyTop: hslToHex(348, 48, 10),
        sky: hslToHex(8, 52, 20),
        sun: hslToHex(4, 88, 56),
        glow: hslToHex(24, 90, 60),
        layers: [0, 1, 2].map((i) => hslToHex(350 + i * 6, 34, 24 - i * 6))
      };
    case "biolum":
      return {
        skyTop: hslToHex(210, 58, 8),
        sky: hslToHex(194, 56, 14),
        sun: hslToHex(172, 92, 62),
        glow: hslToHex(148, 92, 60),
        layers: [0, 1, 2].map((i) => hslToHex(196 - i * 6, 46, 26 - i * 6))
      };
    case "cosmos":
      return {
        skyTop: hslToHex(266, 56, 9),
        sky: hslToHex(240, 52, 18),
        sun: hslToHex(44, 94, 66),
        glow: hslToHex(314, 86, 66),
        layers: [0, 1, 2].map((i) => hslToHex(252 + i * 14, 42, 30 - i * 8))
      };
    case "prism":
      return {
        skyTop: hslToHex((hue + 40) % 360, 64, dark ? 16 : 74),
        sky: hslToHex((hue + 140) % 360, 62, dark ? 24 : 84),
        sun: hslToHex((hue + 220) % 360, 92, 66),
        glow: hslToHex((hue + 300) % 360, 90, 68),
        layers: [0, 1, 2].map((i) => hslToHex((hue + i * 38) % 360, 48, dark ? 34 - i * 8 : 64 - i * 14))
      };
    default:
      return null;
  }
}

export function buildEmblem(userSeed) {
  const rng = createRng("emblem", userSeed);
  const cells = [];
  for (let y = 0; y < 7; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      if (rng() < 0.5) {
        cells.push([x, y]);
        if (x < 3) cells.push([6 - x, y]);
      }
    }
  }
  if (cells.length < 8) cells.push([3, 1], [3, 2], [3, 3], [3, 4], [2, 3], [4, 3]);
  return cells;
}

function buildMascot({ user, note, hue, land, special }) {
  const mRng = note("mascot");
  const bodyHue = (hue + randomInt(mRng, -45, 45) + 360) % 360;
  const leafHue = (110 + randomInt(mRng, -22, 48) + 360) % 360;
  const cheekHue = mRng() < 0.5 ? 350 : 14;
  let accessory = pick(note("mascot_acc"), MASCOT_ACCESSORIES);
  if (special && ["eclipse", "cosmos", "prism"].includes(special.id)) {
    accessory = mRng() < 0.55 ? "wizard" : "halo";
  } else if (land === "ruins" || land === "mountains" || land === "observatory") {
    accessory = mRng() < 0.45 ? "glasses" : mRng() < 0.7 ? "grad_cap" : accessory;
  } else if (land === "hills" || land === "waves" || land === "lighthouse") {
    accessory = mRng() < 0.45 ? "band" : mRng() < 0.75 ? "scarf" : accessory;
  } else if (land === "city" || land === "canyon" || land === "volcano") {
    accessory = mRng() < 0.45 ? "goggles" : mRng() < 0.75 ? "headphones" : accessory;
  } else if (land === "crystals") {
    accessory = "visor";
  } else if (land === "sakura" || land === "forest") {
    accessory = mRng() < 0.5 ? "beret" : accessory;
  } else if (land === "planets") {
    accessory = mRng() < 0.5 ? "wizard" : "halo";
  }

  let activity = pick(note("mascot_act"), MASCOT_ACTIVITIES);
  if (special && ["eclipse", "cosmos", "bloodmoon"].includes(special.id)) {
    activity = mRng() < 0.6 ? "stargazing" : "magic";
  } else if (land === "observatory" || land === "planets") {
    activity = mRng() < 0.65 ? "stargazing" : activity;
  } else if (land === "ruins" || land === "mountains") {
    activity = mRng() < 0.55 ? "reading" : "writing";
  } else if (land === "hills" || land === "sakura" || land === "dunes") {
    activity = mRng() < 0.55 ? "painting" : "camera";
  } else if (land === "forest" || land === "islands") {
    activity = mRng() < 0.55 ? "gardening" : "coffee";
  } else if (land === "waves" || land === "reef" || land === "lighthouse") {
    activity = mRng() < 0.55 ? "singing" : "skate";
  } else if (land === "city" || land === "crystals") {
    activity = mRng() < 0.55 ? "coding" : "coffee";
  }

  const expr = pick(note("mascot_expr"), MASCOT_EXPRESSIONS);
  let pose = pick(note("mascot_pose"), MASCOT_POSES);
  if (special && ["eclipse", "cosmos", "prism"].includes(special.id)) {
    pose = mRng() < 0.5 ? "floating" : "celebrating";
  } else if (expr === "sleepy") {
    pose = mRng() < 0.65 ? "lounging" : "stretching";
  } else if (activity === "singing") {
    pose = mRng() < 0.6 ? "dancing" : "celebrating";
  } else if (activity === "skate") {
    pose = mRng() < 0.7 ? "sprinting" : "rolling";
  } else if (land === "planets" || land === "crystals") {
    pose = mRng() < 0.55 ? "floating" : "spinning";
  } else if (land === "hills" || land === "dunes") {
    pose = mRng() < 0.55 ? "rolling" : "jumping";
  } else if (land === "forest" || land === "meadow") {
    pose = mRng() < 0.5 ? "lounging" : "peeking";
  }

  return {
    bodyColor: hslToHex(bodyHue, randomInt(mRng, 48, 66), randomInt(mRng, 62, 74)),
    shadeColor: hslToHex(bodyHue, 42, 28),
    cheekColor: hslToHex(cheekHue, 78, 74),
    leafColor: hslToHex(leafHue, 56, 54),
    expression: expr,
    leafStyle: special ? "bloom" : pick(user("mascot_leaf"), MASCOT_LEAVES),
    accessory,
    activity,
    pose,
    side: note("mascot_side")() < 0.5 ? "right" : "left"
  };
}

export function buildWorld({ userSeed, noteSeed, scheme, noteHue }) {
  const user = (name) => createRng("world", WORLD_VERSION, name, userSeed);
  const note = (name) => createRng("world", WORLD_VERSION, name, userSeed, noteSeed);
  const dark = scheme === "dark";
  const hue = noteHue + randomInt(note("tone"), -16, 16);
  const special = rollSpecialWorld(note("special"));
  const specialAtmos = special ? buildSpecialAtmosphere(special, hue, dark) : null;
  const homeLand = pick(user("land"), LAND_TYPES);
  const landRng = note("land");
  const land = landRng() < 0.65 ? pick(landRng, LAND_TYPES) : homeLand;
  const userMotion = pick(user("motion"), MOTIONS);
  const motionRng = note("motion");
  const motion = motionRng() < 0.6 ? pick(motionRng, MOTIONS) : userMotion;
  const tempo = pick(note("tempo"), TEMPOS);
  const mascot = buildMascot({ user, note, hue, land, special });
  const rarity = special ? special.rarity : note("rarity")() < 0.22 ? "uncommon" : "common";

  return {
    version: WORLD_VERSION,
    land,
    homeLand,
    special,
    rarity,
    packId: special && special.packId ? special.packId : null,
    mascot,
    landSeed: `${userSeed}|${noteSeed}|land`,
    particleSeed: `${userSeed}|${noteSeed}|fx`,
    skyTop: specialAtmos ? specialAtmos.skyTop : hslToHex(hue - 14, 48, dark ? 11 : 76),
    sky: specialAtmos ? specialAtmos.sky : hslToHex(hue, 50, dark ? 18 : 84),
    sun: specialAtmos ? specialAtmos.sun : hslToHex(hue + 160, 80, 62),
    glow: specialAtmos ? specialAtmos.glow : hslToHex(hue + 120, 74, 62),
    layers: specialAtmos
      ? specialAtmos.layers
      : [0, 1, 2].map((i) => hslToHex(hue + i * 12, 40, dark ? 36 - i * 9 : 66 - i * 16)),
    icon: makeGlyphByKind(pick(user("icon"), GLYPH_KINDS), user("icon")),
    tile: makeGlyphByKind(pick(user("tile"), GLYPH_KINDS), user("tile")),
    particle: makeGlyphByKind(pick(user("particle"), GLYPH_KINDS), user("particle")),
    motion,
    tempo
  };
}
