// ConseptArt maskot görselleri — temalar, paketler ve uygulama ikonu için tek merkez
export const MASCOT_ASSETS = {
  appIcon: require("../../assets/icon.png"),
  gif: require("../../ConseptArt/Gemini_Generated_Gif.gif"),
  defaultAvatar: require("../../ConseptArt/Gemini_Generated_Image (18).jpeg"),
  campusAvatar: require("../../ConseptArt/Gemini_Generated_Image (11).jpeg"),
  moodSheet: require("../../ConseptArt/Gemini_Generated_Image (10).jpeg"),
  packs: {
    tarot: {
      banner: require("../../ConseptArt/Gemini_Generated_Image (9).jpeg"),
      altBanner: require("../../ConseptArt/Gemini_Generated_Image (7).jpeg"),
      avatar: require("../../ConseptArt/Gemini_Generated_Image (15).jpeg")
    },
    sports: {
      banner: require("../../ConseptArt/Gemini_Generated_Image (1).jpeg"),
      avatar: require("../../ConseptArt/Gemini_Generated_Image (14).jpeg")
    },
    cars: {
      banner: require("../../ConseptArt/Gemini_Generated_Image (2).jpeg"),
      avatar: require("../../ConseptArt/Gemini_Generated_Image (13).jpeg")
    },
    campus: {
      banner: require("../../ConseptArt/Gemini_Generated_Image (3).jpeg"),
      avatar: require("../../ConseptArt/Gemini_Generated_Image (11).jpeg")
    },
    cyber: {
      banner: require("../../ConseptArt/Gemini_Generated_Image (4).jpeg"),
      avatar: require("../../ConseptArt/Gemini_Generated_Image (4).jpeg")
    },
    botanical: {
      banner: require("../../ConseptArt/Gemini_Generated_Image (6).jpeg"),
      avatar: require("../../ConseptArt/Gemini_Generated_Image (12).jpeg")
    }
  },
  lands: {
    crystals: require("../../ConseptArt/Gemini_Generated_Image (5).jpeg"),
    forest: require("../../ConseptArt/Gemini_Generated_Image (8).jpeg"),
    aurora: require("../../ConseptArt/Gemini_Generated_Image (6).jpeg")
  }
};

export function getMascotBanner(world) {
  if (!world) return null;
  if (world.packId && MASCOT_ASSETS.packs[world.packId]) {
    return MASCOT_ASSETS.packs[world.packId].banner;
  }
  if (world.special && world.special.id === "aurora") {
    return MASCOT_ASSETS.lands.aurora;
  }
  if (world.land && MASCOT_ASSETS.lands[world.land]) {
    return MASCOT_ASSETS.lands[world.land];
  }
  return null;
}

export function getMascotAvatar(packId) {
  if (packId && MASCOT_ASSETS.packs[packId]) {
    return MASCOT_ASSETS.packs[packId].avatar;
  }
  return MASCOT_ASSETS.campusAvatar;
}
