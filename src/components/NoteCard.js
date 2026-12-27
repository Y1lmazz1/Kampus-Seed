import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { RARITY_META } from "../core/themePacks";
import { getFontFamily, resolveNoteTheme } from "../core/themeResolver";
import { GlyphIcon } from "./GlyphIcon";
import { WorldLandscape } from "./WorldLandscape";

function cleanExcerpt(text) {
  if (!text) return "";
  return String(text)
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*`>\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function NoteCard({ note, userSeed, themeMode = "dark", isBookmarked, onPress }) {
  const theme = resolveNoteTheme(note, userSeed, themeMode);
  const { palette, shape, world, pack, typography } = theme;
  const fontFamily = getFontFamily(typography);
  const excerpt = cleanExcerpt(note.body);
  const tagLabel = pack ? pack.name : note.course_code || "GENEL";
  const rarityKey = pack ? "legendary" : world.rarity || world.special?.rarity || "common";
  const rarityInfo = RARITY_META[rarityKey] || RARITY_META.common;

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: rarityKey === "legendary" ? "#facc15" : palette.border,
          borderRadius: 26
        }
      ]}
    >
      <View style={styles.banner}>
        <WorldLandscape world={world} height={78} />
        <Svg
          width="100%"
          height={18}
          viewBox="0 0 400 18"
          preserveAspectRatio="none"
          style={styles.waveCut}
        >
          <Path d="M0,8 Q100,20 200,8 T400,8 L400,18 L0,18 Z" fill={palette.surface} />
        </Svg>
        <View style={[styles.coursePill, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.courseText, { color: palette.accent }]}>
            {note.course_code || "GENEL"}
          </Text>
        </View>
        {rarityInfo ? (
          <View style={[styles.rarityPill, { backgroundColor: rarityInfo.bg }]}>
            <Text style={[styles.rarityText, { color: rarityInfo.text }]}>
              {rarityInfo.label}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <GlyphIcon glyph={world.icon} size={15} color={palette.accent} holeColor={palette.surface} />
          <Text numberOfLines={1} style={[styles.title, { color: palette.text, fontFamily }]}>
            {note.title || "Başlıksız Materyal"}
          </Text>
          {isBookmarked ? <Text style={{ color: palette.accent, fontSize: 13 }}>★</Text> : null}
        </View>

        <Text numberOfLines={2} style={[styles.excerpt, { color: palette.mutedText, fontFamily }]}>
          {excerpt || (note.image_url ? "Ekli ders materyali" : "İçerik yok")}
        </Text>

        <Text numberOfLines={1} style={[styles.metaText, { color: palette.mutedText }]}>
          {note.author_name || "Öğrenci"}
          {note.location_label ? ` · ${note.location_label}` : ""}
          {note.custom_theme?.sketch?.strokes?.length > 0 ? " · ✏️ Çizim" : ""}
          {pack ? ` · ${tagLabel}` : ""}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    borderWidth: 1,
    marginBottom: 14
  },
  banner: {
    position: "relative",
    height: 78
  },
  waveCut: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -1
  },
  coursePill: {
    position: "absolute",
    left: 10,
    top: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1
  },
  courseText: {
    fontSize: 11,
    fontWeight: "700"
  },
  rarityPill: {
    position: "absolute",
    right: 10,
    top: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999
  },
  rarityText: {
    fontSize: 10,
    fontWeight: "900"
  },
  body: {
    padding: 14,
    gap: 6
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1
  },
  excerpt: {
    fontSize: 13,
    lineHeight: 19
  },
  metaText: {
    fontSize: 11,
    marginTop: 2
  }
});
