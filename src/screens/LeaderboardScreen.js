import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { EmblemIcon } from "../components/GlyphIcon";
import { MascotCharacter } from "../components/MascotCharacter";
import { hslToHex } from "../core/contrast";
import { createRng } from "../core/seed";
import { CAMPUS_CONTRIBUTORS } from "../data/demoCampusNotes";
import { getAppUiPalette } from "../theme/appPalette";

// Etkileşim puanı: Paylaşılan not (10) + Beğeni (3) + Kayıt/Yer İmi (5) + Zengin ek/konum bonusu (4)
function computeEngagementScore({ notesCount, likes, saves, richBonus }) {
  return notesCount * 10 + likes * 3 + saves * 5 + richBonus * 4;
}

function buildPodiumMascot(seed, rankIndex) {
  const rng = createRng("podium", seed);
  const hue = Math.floor(rng() * 360);
  const configs = [
    { accessory: "crown", pose: "celebrating", expression: "starry", activity: "magic" },
    { accessory: "headphones", pose: "dancing", expression: "happy", activity: "singing" },
    { accessory: "beret", pose: "peeking", expression: "wink", activity: "painting" }
  ];
  const cfg = configs[rankIndex] || configs[2];
  return {
    bodyColor: hslToHex(hue, 56, 68),
    shadeColor: hslToHex(hue, 42, 28),
    cheekColor: hslToHex(350, 78, 74),
    leafColor: hslToHex(124, 56, 54),
    leafStyle: rankIndex === 0 ? "bloom" : "twin",
    ...cfg
  };
}

export function LeaderboardScreen({
  feedNotes = [],
  bookmarkIds = [],
  currentUserId,
  currentUserName,
  themeMode = "dark",
  onSelectAuthor
}) {
  const ui = getAppUiPalette(themeMode);

  const rankings = useMemo(() => {
    const contribMap = new Map();
    for (const c of CAMPUS_CONTRIBUTORS) {
      contribMap.set(c.name.toLowerCase(), {
        name: c.name,
        dept: c.dept,
        seed: c.seed,
        notesCount: 0,
        likes: 0,
        saves: 0,
        richBonus: 0,
        isCurrentUser: false
      });
    }

    for (const n of feedNotes) {
      const author = (n.author_name || "Öğrenci").trim();
      const key = author.toLowerCase();
      const existing = contribMap.get(key) || {
        name: author,
        dept: n.course_code || "Kampüs",
        seed: n.author_seed || author,
        notesCount: 0,
        likes: 0,
        saves: 0,
        richBonus: 0,
        isCurrentUser: false
      };

      existing.notesCount += 1;
      existing.likes += Number(n.likes_count) || 0;
      if (bookmarkIds.includes(n.id)) existing.saves += 1;
      if (n.image_url || n.location_label || n.ocr_text) existing.richBonus += 1;
      if (currentUserId && n.user_id === currentUserId && (!currentUserName || author === currentUserName)) {
        existing.isCurrentUser = true;
      }
      contribMap.set(key, existing);
    }

    return Array.from(contribMap.values())
      .map((entry) => ({
        ...entry,
        score: computeEngagementScore(entry)
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [feedNotes, bookmarkIds, currentUserId, currentUserName]);

  const topThree = rankings.slice(0, 3);
  const rest = rankings.slice(3);

  // Kürsü sırası: Sol (#2 Gümüş), Orta (#1 Altın, en yüksek), Sağ (#3 Bronz)
  const podiumSlots = [
    {
      rank: 1,
      medal: "🥈",
      label: "2.",
      height: 74,
      border: themeMode === "light" ? "#94a3b8" : "#cbd5e1",
      accent: themeMode === "light" ? "#64748b" : "#e2e8f0",
      pillBg: "#cbd5e1"
    },
    {
      rank: 0,
      medal: "🥇",
      label: "1.",
      height: 98,
      border: "#facc15",
      accent: themeMode === "light" ? "#b45309" : "#facc15",
      pillBg: "#facc15"
    },
    {
      rank: 2,
      medal: "🥉",
      label: "3.",
      height: 60,
      border: "#d97706",
      accent: themeMode === "light" ? "#c2410c" : "#fb923c",
      pillBg: "#fb923c"
    }
  ];

  return (
    <View style={[styles.root, { backgroundColor: ui.bg }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: ui.text }]}>Liderlik Kürsüsü</Text>
        <Text style={[styles.subtitle, { color: ui.muted }]}>
          Etkileşim puanı = Not (10) + Beğeni (3) + Kayıt (5) + Zengin Ek (4)
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 3 Basamaklı Madalya Kürsüsü */}
        <View style={[styles.podiumWrap, { backgroundColor: ui.surface, borderColor: ui.border }]}>
          <View style={styles.podiumRow}>
            {podiumSlots.map((slot) => {
              const person = topThree[slot.rank];
              if (!person) return <View key={slot.rank} style={styles.podiumCol} />;
              const mascot = buildPodiumMascot(person.seed, slot.rank);
              return (
                <TouchableOpacity
                  key={person.name}
                  activeOpacity={0.86}
                  onPress={() => onSelectAuthor && onSelectAuthor(person.name)}
                  style={styles.podiumCol}
                >
                  <MascotCharacter
                    mascot={mascot}
                    accent={slot.accent}
                    size={slot.rank === 0 ? 74 : 60}
                  />
                  <Text numberOfLines={1} style={[styles.podiumName, { color: ui.text }]}>
                    {person.name}
                  </Text>
                  <Text numberOfLines={1} style={[styles.podiumMeta, { color: ui.muted }]}>
                    {person.notesCount} not · ♥ {person.likes}
                  </Text>
                  <View
                    style={[
                      styles.pedestal,
                      {
                        height: slot.height,
                        backgroundColor: ui.surfaceAlt,
                        borderColor: slot.border
                      }
                    ]}
                  >
                    <Text style={styles.medal}>{slot.medal}</Text>
                    <Text style={[styles.pedestalRank, { color: slot.accent }]}>{slot.label}</Text>
                    <View style={[styles.scorePill, { backgroundColor: slot.pillBg }]}>
                      <Text style={styles.scorePillText}>{person.score} p</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {rest.length > 0 ? (
          <View style={styles.restList}>
            {rest.map((person, idx) => (
              <TouchableOpacity
                key={person.name}
                activeOpacity={0.86}
                onPress={() => onSelectAuthor && onSelectAuthor(person.name)}
                style={[
                  styles.rowCard,
                  {
                    backgroundColor: ui.surface,
                    borderColor: person.isCurrentUser ? ui.accent : ui.border
                  }
                ]}
              >
                <Text style={[styles.rankNum, { color: ui.muted }]}>#{idx + 4}</Text>
                <EmblemIcon userSeed={person.seed} size={20} color={ui.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.personName, { color: ui.text }]}>
                    {person.name} {person.isCurrentUser ? "(Sen)" : ""}
                  </Text>
                  <Text style={[styles.personMeta, { color: ui.muted }]}>
                    {person.notesCount} not · {person.likes} beğeni · {person.saves} kayıt
                  </Text>
                </View>
                <Text style={[styles.rowScore, { color: ui.accent }]}>{person.score} p</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 18, paddingTop: 14 },
  header: { marginBottom: 12, gap: 4 },
  title: { fontSize: 24, fontWeight: "800" },
  subtitle: { fontSize: 11, lineHeight: 16 },
  scroll: { paddingBottom: 32, gap: 14 },
  podiumWrap: {
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 12
  },
  podiumRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 8
  },
  podiumCol: {
    flex: 1,
    alignItems: "center",
    gap: 4
  },
  podiumName: {
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center"
  },
  podiumMeta: {
    fontSize: 10,
    marginBottom: 4
  },
  pedestal: {
    width: "100%",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 1.8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    gap: 2
  },
  medal: { fontSize: 18 },
  pedestalRank: { fontSize: 12, fontWeight: "900" },
  scorePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    marginTop: 2
  },
  scorePillText: { fontSize: 10, fontWeight: "900", color: "#000003" },
  restList: { gap: 10 },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 11
  },
  rankNum: { fontSize: 13, fontWeight: "800", width: 28 },
  personName: { fontSize: 14, fontWeight: "700" },
  personMeta: { fontSize: 11, marginTop: 2 },
  rowScore: { fontSize: 14, fontWeight: "800" }
});
