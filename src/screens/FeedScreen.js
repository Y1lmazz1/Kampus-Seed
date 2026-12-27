import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { NoteCard } from "../components/NoteCard";
import { THEME_PACKS } from "../core/themePacks";
import { getAppUiPalette } from "../theme/appPalette";

export function FeedScreen({
  notes = [],
  userSeed,
  themeMode = "dark",
  onToggleThemeMode,
  bookmarkIds = [],
  offline = false,
  isGuest = false,
  hasRealDbNotes = true,
  seedingDemo = false,
  refreshing = false,
  onRefresh,
  onSeedDemoToSupabase,
  onRequireAuth,
  onOpenNote,
  onOpenCreate,
  onOpenThemeStudio
}) {
  const [query, setQuery] = useState("");
  const [packFilter, setPackFilter] = useState("ALL");

  const ui = getAppUiPalette(themeMode);
  const popularPacks = useMemo(() => THEME_PACKS.filter((p) => p.popular), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (packFilter !== "ALL" && n.theme_pack_id !== packFilter) {
        return false;
      }
      if (!q) return true;
      const inTags = Array.isArray(n.tags) && n.tags.some((t) => t.toLowerCase().includes(q));
      return (
        (n.title || "").toLowerCase().includes(q) ||
        (n.body || "").toLowerCase().includes(q) ||
        (n.course_code || "").toLowerCase().includes(q) ||
        (n.author_name || "").toLowerCase().includes(q) ||
        (n.ocr_text || "").toLowerCase().includes(q) ||
        (n.location_label || "").toLowerCase().includes(q) ||
        inTags
      );
    });
  }, [notes, query, packFilter]);

  return (
    <View style={[styles.root, { backgroundColor: ui.bg }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: ui.text }]}>Kampüs</Text>
          <Text style={[styles.subtitle, { color: ui.muted }]}>
            {isGuest
              ? "Misafir Görünümü"
              : offline
                ? "Çevrimdışı Önbellek"
                : `${filtered.length} ders materyali`}
          </Text>
        </View>

        <View style={styles.headerActions}>
          {onToggleThemeMode ? (
            <TouchableOpacity
              onPress={onToggleThemeMode}
              accessibilityLabel="Tema modunu değiştir"
              style={[styles.iconBtn, { backgroundColor: ui.surface, borderColor: ui.border }]}
            >
              <Text style={{ fontSize: 13 }}>{ui.dark ? "☀️" : "🌙"}</Text>
            </TouchableOpacity>
          ) : null}
          {isGuest && onRequireAuth ? (
            <TouchableOpacity
              onPress={onRequireAuth}
              style={[styles.ghostBtn, { backgroundColor: ui.surface, borderColor: ui.accentSoft }]}
            >
              <Text style={[styles.ghostText, { color: ui.accent }]}>Giriş</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={onOpenCreate} style={[styles.addBtn, { backgroundColor: ui.accent }]}>
            <Text style={[styles.addBtnText, { color: ui.onAccent }]}>
              {isGuest ? "+ Not Al" : "+ Paylaş"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Ders, konu, kişi veya etiket ara..."
        placeholderTextColor={ui.muted}
        style={[
          styles.searchInput,
          { backgroundColor: ui.surface, color: ui.text, borderColor: ui.border }
        ]}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        <TouchableOpacity
          onPress={() => setPackFilter("ALL")}
          style={[
            styles.pill,
            { backgroundColor: packFilter === "ALL" ? ui.accent : ui.surface, borderColor: ui.border }
          ]}
        >
          <Text style={[styles.pillText, { color: packFilter === "ALL" ? ui.onAccent : ui.muted }]}>
            Tümü
          </Text>
        </TouchableOpacity>

        {popularPacks.map((p) => {
          const active = packFilter === p.id;
          return (
            <TouchableOpacity
              key={p.id}
              onPress={() => setPackFilter(active ? "ALL" : p.id)}
              style={[
                styles.pill,
                { backgroundColor: active ? ui.accent : ui.surface, borderColor: active ? ui.accent : ui.border }
              ]}
            >
              <Text style={[styles.pillText, { color: active ? ui.onAccent : ui.muted }]}>
                {p.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        {onOpenThemeStudio ? (
          <TouchableOpacity
            onPress={onOpenThemeStudio}
            style={[styles.pill, { backgroundColor: ui.surfaceAlt, borderColor: ui.accentSoft }]}
          >
            <Text style={[styles.pillText, { color: ui.accent }]}>Tema Atölyesi</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      {!isGuest && !hasRealDbNotes && onSeedDemoToSupabase ? (
        <TouchableOpacity
          onPress={onSeedDemoToSupabase}
          disabled={seedingDemo}
          style={[styles.seedChip, { backgroundColor: ui.surface, borderColor: ui.accentSoft }]}
        >
          {seedingDemo ? (
            <ActivityIndicator size="small" color={ui.accent} />
          ) : (
            <Text style={[styles.seedChipText, { color: ui.accent }]}>
              + Örnek Kampüs Notlarını Veritabanına Kaydet
            </Text>
          )}
        </TouchableOpacity>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ui.accent} />
        }
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            userSeed={userSeed}
            themeMode={themeMode}
            isBookmarked={!isGuest && bookmarkIds.includes(item.id)}
            onPress={() => onOpenNote(item)}
          />
        )}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: ui.muted }]}>
            Aramana uyan ders materyali bulunamadı.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 18, paddingTop: 14 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 10
  },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 24, fontWeight: "800" },
  subtitle: { fontSize: 12, marginTop: 2 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  ghostBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1
  },
  ghostText: { fontSize: 12, fontWeight: "700" },
  addBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  addBtnText: { fontWeight: "800", fontSize: 12 },
  searchInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 12,
    fontSize: 14
  },
  filterScroll: { flexGrow: 0, flexShrink: 0, minHeight: 38, marginBottom: 12 },
  filterRow: { gap: 8, paddingRight: 8, alignItems: "center" },
  pill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  pillText: { fontSize: 12, fontWeight: "700" },
  seedChip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: 12
  },
  seedChipText: { fontSize: 12, fontWeight: "700" },
  listContent: { paddingBottom: 32 },
  emptyText: { textAlign: "center", marginTop: 40, lineHeight: 20 }
});
