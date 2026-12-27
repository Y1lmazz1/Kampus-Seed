import React, { useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { EmblemIcon } from "../components/GlyphIcon";
import { MascotButton } from "../components/MascotButton";
import { LAND_LABELS, resolveNoteTheme } from "../core/themeResolver";
import { LAND_TYPES } from "../core/world";
import { MASCOT_ASSETS } from "../data/mascotAssets";
import { getAppUiPalette } from "../theme/appPalette";

export function ProfileScreen({
  profile,
  isGuest = false,
  themeMode = "dark",
  onChangeThemeMode,
  particlesEnabled = true,
  onToggleParticles,
  myNotesCount = 0,
  bookmarksCount = 0,
  myNotes = [],
  feedNotes = [],
  bookmarkIds = [],
  onUpdateUserSeed,
  onOpenThemeStudio,
  onRequireAuth,
  onSignOut
}) {
  const [seedDraft, setSeedDraft] = useState((profile && profile.user_seed) || "kampus");
  const ui = getAppUiPalette(themeMode);
  const userSeed = (profile && profile.user_seed) || "kampus";

  const discoveredLands = useMemo(() => {
    const set = new Set();
    const bookmarked = feedNotes.filter((n) => bookmarkIds.includes(n.id));
    [...myNotes, ...bookmarked].forEach((n) => {
      const t = resolveNoteTheme(n, userSeed, themeMode);
      if (t.world && t.world.land) set.add(t.world.land);
    });
    return set;
  }, [bookmarkIds, feedNotes, myNotes, themeMode, userSeed]);

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: ui.bg }]}
      contentContainerStyle={styles.content}
    >
      {/* Üst Başlık + Sağ Üstte Tema Mağazası & Giriş/Çıkış */}
      <View style={styles.topHeader}>
        <Text style={[styles.pageTitle, { color: ui.text }]}>Profil</Text>
        <View style={styles.topRightActions}>
          <TouchableOpacity
            onPress={onOpenThemeStudio}
            style={[styles.topActionPill, { backgroundColor: ui.surface, borderColor: ui.accent }]}
          >
            <Text style={{ color: ui.accent, fontSize: 11, fontWeight: "800" }}>
              🎨 Tema Mağazası
            </Text>
          </TouchableOpacity>
          {isGuest ? (
            <TouchableOpacity
              onPress={onRequireAuth}
              style={[styles.topActionPill, { backgroundColor: ui.accent, borderColor: ui.accent }]}
            >
              <Text style={{ color: ui.onAccent, fontSize: 11, fontWeight: "800" }}>
                Giriş Yap
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={onSignOut}
              style={[styles.topActionPill, { backgroundColor: ui.surface, borderColor: "#ef4444" }]}
            >
              <Text style={{ color: "#f87171", fontSize: 11, fontWeight: "800" }}>
                Çıkış
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: ui.surface, borderColor: ui.border }]}>
        <View style={styles.profileTop}>
          <View style={[styles.emblemBox, { backgroundColor: ui.surfaceAlt, borderColor: ui.accent }]}>
            <Image source={MASCOT_ASSETS.campusAvatar} style={styles.mascotImg} resizeMode="cover" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: ui.text }]}>
              {isGuest ? "Misafir Öğrenci" : profile?.full_name || "Kampüs Öğrencisi"}
            </Text>
            <Text style={[styles.dept, { color: ui.muted }]}>
              {isGuest
                ? "Paylaşım ve beğeniler için sağ üstten giriş yapabilirsin"
                : profile?.department || "Bölüm belirtilmedi"}
            </Text>
          </View>
          <EmblemIcon userSeed={profile?.user_seed || "misafir"} size={24} color={ui.accent} />
        </View>

        <View style={styles.statsRow}>
          {[
            { label: "Not", val: myNotesCount },
            { label: "Kayıtlı", val: bookmarksCount },
            { label: "Özel Tema", val: (profile?.custom_themes || []).length }
          ].map((s) => (
            <View
              key={s.label}
              style={[styles.statBubble, { backgroundColor: ui.surfaceAlt, borderColor: ui.border }]}
            >
              <Text style={[styles.statVal, { color: ui.accent }]}>{s.val}</Text>
              <Text style={[styles.statLabel, { color: ui.muted }]}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Dünya Atlası (Defterim'den Profil'e taşındı) */}
      <View style={[styles.card, { backgroundColor: ui.surface, borderColor: ui.border }]}>
        <View style={styles.atlasHeader}>
          <Text style={[styles.sectionTitle, { color: ui.text }]}>Dünya Atlası</Text>
          <View style={[styles.atlasCountPill, { backgroundColor: ui.surfaceAlt, borderColor: ui.accent }]}>
            <Text style={{ color: ui.accent, fontSize: 11, fontWeight: "800" }}>
              {discoveredLands.size}/{LAND_TYPES.length} Keşfedildi
            </Text>
          </View>
        </View>
        <View style={styles.atlasGrid}>
          {LAND_TYPES.map((land) => {
            const unlocked = discoveredLands.has(land);
            return (
              <View
                key={land}
                style={[
                  styles.atlasChip,
                  {
                    backgroundColor: ui.surfaceAlt,
                    borderColor: unlocked ? ui.accent : ui.border,
                    opacity: unlocked ? 1 : 0.6
                  }
                ]}
              >
                <Text style={[styles.atlasText, { color: unlocked ? ui.accent : ui.muted }]}>
                  {unlocked ? `✦ ${LAND_LABELS[land]}` : `? ${LAND_LABELS[land]}`}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: ui.surface, borderColor: ui.border }]}>
        <Text style={[styles.sectionTitle, { color: ui.text }]}>Görünüm ve Dünya Kimliği</Text>

        <View style={styles.prefRow}>
          <Text style={[styles.prefLabel, { color: ui.muted }]}>Tema Modu</Text>
          <View style={styles.modeGroup}>
            {[
              { id: "dark", label: "🌙 Koyu" },
              { id: "light", label: "☀️ Açık" }
            ].map((m) => (
              <TouchableOpacity
                key={m.id}
                onPress={() => onChangeThemeMode && onChangeThemeMode(m.id)}
                style={[
                  styles.modeChip,
                  {
                    backgroundColor: themeMode === m.id ? ui.accent : ui.surfaceAlt,
                    borderColor: ui.border
                  }
                ]}
              >
                <Text
                  style={{
                    color: themeMode === m.id ? ui.onAccent : ui.muted,
                    fontSize: 12,
                    fontWeight: "700"
                  }}
                >
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.prefRow}>
          <Text style={[styles.prefLabel, { color: ui.muted }]}>Hareketli Parçacıklar</Text>
          <Switch value={particlesEnabled} onValueChange={onToggleParticles} />
        </View>

        {!isGuest ? (
          <View style={styles.seedRow}>
            <TextInput
              value={seedDraft}
              onChangeText={setSeedDraft}
              placeholder="Kullanıcı Seed..."
              placeholderTextColor={ui.muted}
              style={[
                styles.seedInput,
                { backgroundColor: ui.surfaceAlt, color: ui.text, borderColor: ui.border }
              ]}
            />
            <MascotButton
              label="Güncelle"
              variant="outline"
              bgColor={ui.accent}
              onPress={() => onUpdateUserSeed && onUpdateUserSeed(seedDraft)}
            />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 32, gap: 14 },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  pageTitle: { fontSize: 24, fontWeight: "800" },
  topRightActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  topActionPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1.2
  },
  card: { borderRadius: 26, borderWidth: 1, padding: 16, gap: 14 },
  profileTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  emblemBox: { padding: 3, borderRadius: 999, borderWidth: 2, overflow: "hidden" },
  mascotImg: { width: 48, height: 48, borderRadius: 999 },
  name: { fontSize: 18, fontWeight: "800" },
  dept: { fontSize: 12, marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 8 },
  statBubble: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    gap: 2
  },
  statVal: { fontSize: 17, fontWeight: "800" },
  statLabel: { fontSize: 11 },
  atlasHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  atlasCountPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  atlasGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  atlasChip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 6 },
  atlasText: { fontSize: 11, fontWeight: "700" },
  sectionTitle: { fontSize: 15, fontWeight: "700" },
  prefRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  prefLabel: { fontSize: 13, fontWeight: "600" },
  modeGroup: { flexDirection: "row", gap: 8 },
  modeChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  seedRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  seedInput: { flex: 1, borderRadius: 999, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 9, fontSize: 13 }
});
