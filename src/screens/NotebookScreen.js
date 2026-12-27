import React, { useMemo, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { NoteCard } from "../components/NoteCard";
import { getAppUiPalette } from "../theme/appPalette";

export function NotebookScreen({
  userSeed,
  isGuest = false,
  themeMode = "dark",
  myNotes = [],
  feedNotes = [],
  bookmarkIds = [],
  onOpenNote,
  onOpenCreate
}) {
  const [tab, setTab] = useState("mine"); // mine | bookmarks
  const [courseFilter, setCourseFilter] = useState("ALL");
  const ui = getAppUiPalette(themeMode);

  const bookmarkedNotes = useMemo(() => {
    if (isGuest) return [];
    const allMap = new Map();
    [...myNotes, ...feedNotes].forEach((n) => allMap.set(n.id, n));
    return bookmarkIds.map((id) => allMap.get(id)).filter(Boolean);
  }, [isGuest, myNotes, feedNotes, bookmarkIds]);

  const baseList = tab === "mine" ? myNotes : bookmarkedNotes;
  const courseCodes = useMemo(() => {
    const set = new Set();
    baseList.forEach((n) => {
      if (n.course_code) set.add(String(n.course_code).toUpperCase());
    });
    return ["ALL", ...Array.from(set)];
  }, [baseList]);

  const listData = useMemo(() => {
    if (courseFilter === "ALL") return baseList;
    return baseList.filter((n) => String(n.course_code || "").toUpperCase() === courseFilter);
  }, [baseList, courseFilter]);

  return (
    <View style={[styles.root, { backgroundColor: ui.bg }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: ui.text }]}>Defterim</Text>
          <Text style={[styles.subtitle, { color: ui.muted }]}>
            {isGuest ? "Cihaz içi kişisel notlar" : `${myNotes.length} not · ${bookmarkedNotes.length} kayıt`}
          </Text>
        </View>
        <TouchableOpacity onPress={onOpenCreate} style={[styles.addBtn, { backgroundColor: ui.accent }]}>
          <Text style={[styles.addBtnText, { color: ui.onAccent }]}>
            {isGuest ? "+ Not Al" : "+ Yeni Not"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        {[
          { id: "mine", label: `Notlarım (${myNotes.length})` },
          { id: "bookmarks", label: `Kayıtlı (${bookmarkedNotes.length})` }
        ].map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => {
              setTab(t.id);
              setCourseFilter("ALL");
            }}
            style={[
              styles.tabBtn,
              {
                backgroundColor: tab === t.id ? ui.accent : ui.surface,
                borderColor: tab === t.id ? ui.accent : ui.border
              }
            ]}
          >
            <Text style={[styles.tabText, { color: tab === t.id ? ui.onAccent : ui.muted }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {courseCodes.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.folderRow}
          style={{ flexGrow: 0, flexShrink: 0, minHeight: 36, marginBottom: 10 }}
        >
          {courseCodes.map((code) => {
            const active = courseFilter === code;
            return (
              <TouchableOpacity
                key={code}
                onPress={() => setCourseFilter(code)}
                style={[
                  styles.folderChip,
                  {
                    backgroundColor: active ? ui.accent : ui.surface,
                    borderColor: active ? ui.accent : ui.border
                  }
                ]}
              >
                <Text style={{ color: active ? ui.onAccent : ui.muted, fontSize: 11, fontWeight: "800" }}>
                  {code === "ALL" ? "📁 Tüm Dersler" : `📂 ${code}`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : null}

      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            userSeed={userSeed}
            themeMode={themeMode}
            isBookmarked={bookmarkIds.includes(item.id)}
            onPress={() => onOpenNote(item)}
          />
        )}
        ListEmptyComponent={
          <View style={[styles.emptyBox, { backgroundColor: ui.surface, borderColor: ui.border }]}>
            <Text style={[styles.emptyTitle, { color: ui.text }]}>
              {tab === "bookmarks" ? "Henüz kayıtlı materyal yok" : "Defterin henüz boş"}
            </Text>
            <Text style={[styles.emptySub, { color: ui.muted }]}>
              {tab === "bookmarks"
                ? isGuest
                  ? "Kayıtlı materyaller için giriş yapmalısın."
                  : "Keşfet'te beğendiğin ders notlarını ☆ Kaydet ile buraya toplayabilirsin."
                : "İlk ders notunu veya çizimini oluşturarak kendi dünyanı kur."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 18, paddingTop: 14 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  title: { fontSize: 24, fontWeight: "800" },
  subtitle: { fontSize: 12, marginTop: 2 },
  addBtn: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { fontWeight: "800", fontSize: 12 },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 12 },
  tabBtn: { flex: 1, borderRadius: 999, borderWidth: 1, paddingVertical: 9, alignItems: "center" },
  tabText: { fontSize: 12, fontWeight: "700" },
  folderRow: { gap: 8, paddingVertical: 4, alignItems: "center" },
  folderChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  listContent: { paddingBottom: 32 },
  emptyBox: { borderRadius: 20, borderWidth: 1, padding: 24, alignItems: "center", gap: 6, marginTop: 16 },
  emptyTitle: { fontSize: 15, fontWeight: "700" },
  emptySub: { fontSize: 12, textAlign: "center", lineHeight: 18 }
});
