import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { ThemeStudioModal } from "./src/components/ThemeStudioModal";
import { getAppUiPalette } from "./src/theme/appPalette";
import { DEMO_CAMPUS_NOTES } from "./src/data/demoCampusNotes";
import { isSupabaseConfigured, supabase } from "./src/lib/supabase";
import { AuthScreen } from "./src/screens/AuthScreen";
import { DetailScreen } from "./src/screens/DetailScreen";
import { EditorScreen } from "./src/screens/EditorScreen";
import { FeedScreen } from "./src/screens/FeedScreen";
import { LeaderboardScreen } from "./src/screens/LeaderboardScreen";
import { NotebookScreen } from "./src/screens/NotebookScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import {
  fetchOrCreateProfile,
  signOutStudent,
  updateProfileSettings
} from "./src/services/authService";
import {
  clearUserOfflineCache,
  createCampusNote,
  deleteCampusNote,
  deleteGuestNote,
  fetchBookmarkIds,
  fetchCampusFeed,
  fetchMyNotes,
  getGuestNotes,
  getThemeModePref,
  getThemePrefs,
  recordThemeUsage,
  saveGuestNote,
  setThemeModePref,
  toggleBookmark,
  updateCampusNote,
  uploadMaterialAsset
} from "./src/services/notesService";

export default function App() {
  const [session, setSession] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("feed"); // feed | editor | profile
  const [selectedNote, setSelectedNote] = useState(null);
  const [editingNote, setEditingNote] = useState(null);

  const [feedNotes, setFeedNotes] = useState([]);
  const [hasRealDbNotes, setHasRealDbNotes] = useState(false);
  const [myNotes, setMyNotes] = useState([]);
  const [bookmarkIds, setBookmarkIds] = useState([]);
  const [offline, setOffline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);

  const [themeMode, setThemeMode] = useState("dark");
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioPackId, setStudioPackId] = useState(undefined);
  const [studioCustomTheme, setStudioCustomTheme] = useState(undefined);
  const [usageCounts, setUsageCounts] = useState({});
  const [toastMsg, setToastMsg] = useState("");

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? "" : prev));
    }, 2600);
  }, []);

  const loadUserData = useCallback(async (activeSession) => {
    if (!activeSession || !activeSession.user) return;
    const userId = activeSession.user.id;
    const prof = await fetchOrCreateProfile(activeSession.user).catch(() => null);
    if (prof) setProfile(prof);

    const [feedRes, mineRes, bms, prefs] = await Promise.all([
      fetchCampusFeed(userId).catch(() => ({ notes: [], offline: true })),
      fetchMyNotes(userId).catch(() => ({ notes: [], offline: true })),
      fetchBookmarkIds(userId).catch(() => []),
      getThemePrefs()
    ]);

    const realFeed = feedRes.notes || [];
    setHasRealDbNotes(realFeed.length > 0);
    setFeedNotes(realFeed.length > 0 ? realFeed : DEMO_CAMPUS_NOTES.filter((n) => n.is_public));
    setMyNotes(mineRes.notes || []);
    setOffline(Boolean(prof?._offlineFallback || feedRes.offline || mineRes.offline));
    setBookmarkIds(bms);
    setUsageCounts(prefs.usageCounts || {});
  }, []);

  useEffect(() => {
    getThemeModePref().then((m) => setThemeMode(m));

    if (!isSupabaseConfigured || !supabase) {
      setBooting(false);
      return undefined;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) {
        loadUserData(data.session).finally(() => setBooting(false));
      } else {
        setBooting(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        setIsGuest(false);
        setTimeout(() => {
          loadUserData(nextSession).catch(() => {});
        }, 0);
      } else {
        setProfile(null);
        setFeedNotes([]);
        setMyNotes([]);
        setBookmarkIds([]);
        setSelectedNote(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, [loadUserData]);

  const handleChangeThemeMode = async (nextMode) => {
    const valid = await setThemeModePref(nextMode);
    setThemeMode(valid);
  };

  const enterGuestMode = async () => {
    const localNotes = await getGuestNotes();
    setIsGuest(true);
    setProfile({ id: "guest", user_seed: "misafir_gezgin", custom_themes: [] });
    setFeedNotes(DEMO_CAMPUS_NOTES.filter((n) => n.is_public));
    setMyNotes(localNotes);
    setHasRealDbNotes(false);
    setBookmarkIds([]);
    setSelectedNote(null);
    setTab("feed");
  };

  const exitToAuth = () => {
    setIsGuest(false);
    setSelectedNote(null);
    setEditingNote(null);
  };

  const handleRefresh = async () => {
    if (isGuest) {
      setRefreshing(false);
      return;
    }
    if (!session) return;
    setRefreshing(true);
    try {
      await loadUserData(session);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSeedDemoToSupabase = async () => {
    if (!session || !session.user) return;
    setSeedingDemo(true);
    try {
      await fetchOrCreateProfile(session.user);
      for (const item of DEMO_CAMPUS_NOTES) {
        await createCampusNote({
          user_id: session.user.id,
          author_name: item.author_name,
          author_seed: item.author_seed || item.author_name || "kampus",
          course_code: item.course_code,
          title: item.title,
          body: item.body,
          tags: item.tags,
          note_seed: item.note_seed,
          theme_pack_id: item.theme_pack_id,
          custom_theme: item.custom_theme,
          pinned: item.pinned,
          is_public: true,
          ocr_text: item.ocr_text,
          location_label: item.location_label,
          lat: item.lat,
          lng: item.lng
        });
      }
      await loadUserData(session);
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleSaveNote = async (form) => {
    if (isGuest) {
      const now = new Date().toISOString();
      const localRecord = {
        id: form.id || `guest_${Date.now()}`,
        user_id: "guest",
        author_name: "Misafir (Yerel)",
        author_seed: profile?.user_seed || "misafir",
        course_code: form.course_code,
        title: form.title,
        body: form.body,
        tags: form.tags,
        note_seed: form.note_seed,
        theme_pack_id: form.theme_pack_id || null,
        custom_theme: form.custom_theme || null,
        is_public: false,
        pinned: form.pinned,
        image_url: form.localAsset ? form.localAsset.uri : form.image_url || null,
        attachment_name: form.attachment_name || null,
        ocr_text: form.ocr_text || "",
        location_label: form.location_label || null,
        lat: form.lat,
        lng: form.lng,
        created_at: now,
        updated_at: now
      };
      await saveGuestNote(localRecord);
      setMyNotes(await getGuestNotes());
      setEditingNote(null);
      setStudioPackId(undefined);
      setStudioCustomTheme(undefined);
      setSelectedNote(localRecord);
      setTab("notebook");
      showToast("Not cihazına kaydedildi ✓");
      return;
    }

    if (!session || !session.user) {
      throw new Error("Paylaşım yapmak için önce giriş yapmalısın.");
    }

    const ensuredProfile = profile || (await fetchOrCreateProfile(session.user));
    if (!profile && ensuredProfile) setProfile(ensuredProfile);

    let imageUrl = form.image_url || null;
    if (form.localAsset) {
      const uploaded = await uploadMaterialAsset(session.user.id, form.localAsset);
      if (uploaded) imageUrl = uploaded.publicUrl;
    }

    const dbPayload = {
      user_id: session.user.id,
      author_name: ensuredProfile?.full_name || "Öğrenci",
      author_seed: ensuredProfile?.user_seed || "kampus",
      course_code: form.course_code,
      title: form.title,
      body: form.body,
      tags: form.tags,
      note_seed: form.note_seed,
      theme_pack_id: form.theme_pack_id || null,
      custom_theme: form.custom_theme || null,
      is_public: form.is_public,
      pinned: form.pinned,
      image_url: imageUrl,
      attachment_name: form.attachment_name || null,
      ocr_text: form.ocr_text || "",
      location_label: form.location_label || null,
      lat: form.lat,
      lng: form.lng
    };

    const saved = form.id
      ? await updateCampusNote(form.id, dbPayload)
      : await createCampusNote(dbPayload);

    if (form.theme_pack_id) {
      const nextPrefs = await recordThemeUsage(form.theme_pack_id);
      setUsageCounts(nextPrefs.usageCounts || {});
    }

    await loadUserData(session);
    setEditingNote(null);
    setStudioPackId(undefined);
    setStudioCustomTheme(undefined);
    setSelectedNote(saved);
    setTab(form.is_public ? "feed" : "notebook");
    showToast(form.is_public ? "Kampüsle paylaşıldı ✓" : "Defterine kaydedildi ✓");
  };

  const handleDeleteNote = async (noteId) => {
    if (isGuest) {
      const next = await deleteGuestNote(noteId);
      setMyNotes(next);
      setSelectedNote(null);
      showToast("Not silindi");
      return;
    }
    await deleteCampusNote(noteId);
    setSelectedNote(null);
    await loadUserData(session);
    showToast("Not silindi");
  };

  const handleToggleBookmark = async (noteId) => {
    if (isGuest || !session) return;
    const isBm = bookmarkIds.includes(noteId);
    const next = await toggleBookmark(session.user.id, noteId, isBm);
    setBookmarkIds((prev) => (next ? [...prev, noteId] : prev.filter((id) => id !== noteId)));
  };

  const handleToggleLike = async (note) => {
    if (isGuest || !session || !note) return;
    const nextLikes = (Number(note.likes_count) || 0) + 1;
    if (String(note.id).startsWith("demo-")) {
      setFeedNotes((prev) =>
        prev.map((n) => (n.id === note.id ? { ...n, likes_count: nextLikes } : n))
      );
      setSelectedNote((prev) => (prev && prev.id === note.id ? { ...prev, likes_count: nextLikes } : prev));
      return;
    }
    const updated = await updateCampusNote(note.id, { likes_count: nextLikes });
    setSelectedNote(updated);
    await loadUserData(session);
  };

  const handleForkNote = async (note) => {
    if (isGuest || !session) return;
    const forked = await createCampusNote({
      user_id: session.user.id,
      author_name: profile?.full_name || "Öğrenci",
      author_seed: note.author_seed || profile?.user_seed || "kampus",
      course_code: note.course_code,
      title: `${note.title} (Kopya)`,
      body: note.body,
      tags: note.tags || [],
      note_seed: note.note_seed,
      theme_pack_id: note.theme_pack_id || null,
      custom_theme: note.custom_theme || null,
      is_public: false,
      image_url: note.image_url || null,
      attachment_name: note.attachment_name || null,
      ocr_text: note.ocr_text || "",
      location_label: note.location_label || null
    });
    await loadUserData(session);
    setSelectedNote(forked);
    showToast("Defterine kopyalandı ✓");
  };

  const handleSaveCustomTheme = async (spec) => {
    if (!profile) return;
    const nextThemes = [spec, ...(profile.custom_themes || [])];
    if (isGuest) {
      setProfile({ ...profile, custom_themes: nextThemes });
      return;
    }
    const updated = await updateProfileSettings(profile.id, { custom_themes: nextThemes });
    setProfile(updated);
  };

  const handleDeleteCustomTheme = async (themeId) => {
    if (!profile) return;
    const nextThemes = (profile.custom_themes || []).filter((t) => t.id !== themeId);
    if (isGuest) {
      setProfile({ ...profile, custom_themes: nextThemes });
      return;
    }
    const updated = await updateProfileSettings(profile.id, { custom_themes: nextThemes });
    setProfile(updated);
  };

  const ui = getAppUiPalette(themeMode);
  const dark = ui.dark;
  const shellBg = ui.shellBg;
  const frameBg = ui.bg;
  const tabBg = ui.surface;
  const tabBorder = ui.border;
  const accent = ui.accent;
  const onAccent = ui.onAccent;
  const muted = ui.muted;

  const activeUserId = isGuest ? "guest" : session?.user?.id;

  if (booting) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[styles.center, { backgroundColor: frameBg }]}>
          <ActivityIndicator size="large" color={accent} />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!session && !isGuest) {
    return (
      <SafeAreaProvider>
        <StatusBar style={dark ? "light" : "dark"} />
        <SafeAreaView style={[styles.outer, { backgroundColor: shellBg }]}>
          <View style={[styles.phoneFrame, { backgroundColor: frameBg, borderColor: tabBorder }]}>
            <AuthScreen
              themeMode={themeMode}
              onChangeThemeMode={handleChangeThemeMode}
              onAuthSuccess={(s) => setSession(s)}
              onEnterGuest={enterGuestMode}
            />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={dark ? "light" : "dark"} />
      <SafeAreaView style={[styles.outer, { backgroundColor: shellBg }]}>
        <View style={[styles.phoneFrame, { backgroundColor: frameBg, borderColor: tabBorder }]}>
          <View style={{ flex: 1 }}>
            {selectedNote ? (
              <DetailScreen
                note={selectedNote}
                currentUserId={activeUserId}
                userSeed={profile?.user_seed}
                themeMode={themeMode}
                particlesEnabled={particlesEnabled}
                isGuest={isGuest}
                isBookmarked={bookmarkIds.includes(selectedNote.id)}
                onBack={() => setSelectedNote(null)}
                onRequireAuth={exitToAuth}
                onToggleBookmark={handleToggleBookmark}
                onToggleLike={handleToggleLike}
                onForkToMyNotes={handleForkNote}
                onEdit={(n) => {
                  setSelectedNote(null);
                  setEditingNote(n);
                  setStudioPackId(undefined);
                  setStudioCustomTheme(undefined);
                  setTab("editor");
                }}
                onDelete={handleDeleteNote}
              />
            ) : tab === "editor" ? (
              <EditorScreen
                initialNote={editingNote}
                nextNoteNumber={myNotes.length + 1}
                userSeed={profile?.user_seed}
                themeMode={themeMode}
                particlesEnabled={particlesEnabled}
                isGuest={isGuest}
                onRequireAuth={exitToAuth}
                selectedPackId={studioPackId}
                selectedCustomTheme={studioCustomTheme}
                onClearThemeSelection={() => {
                  setStudioPackId(null);
                  setStudioCustomTheme(null);
                }}
                onOpenThemeStudio={() => setStudioOpen(true)}
                onSave={handleSaveNote}
                onCancel={() => {
                  setEditingNote(null);
                  setTab("feed");
                }}
              />
            ) : tab === "notebook" ? (
              <NotebookScreen
                userSeed={profile?.user_seed}
                isGuest={isGuest}
                themeMode={themeMode}
                myNotes={myNotes}
                feedNotes={feedNotes}
                bookmarkIds={bookmarkIds}
                onOpenNote={(n) => setSelectedNote(n)}
                onOpenCreate={() => {
                  setEditingNote(null);
                  setStudioPackId(undefined);
                  setStudioCustomTheme(undefined);
                  setTab("editor");
                }}
              />
            ) : tab === "leaderboard" ? (
              <LeaderboardScreen
                feedNotes={feedNotes}
                bookmarkIds={bookmarkIds}
                currentUserId={activeUserId}
                currentUserName={profile?.full_name}
                themeMode={themeMode}
                onSelectAuthor={() => setTab("feed")}
              />
            ) : tab === "profile" ? (
              <ProfileScreen
                profile={profile}
                isGuest={isGuest}
                themeMode={themeMode}
                onChangeThemeMode={handleChangeThemeMode}
                particlesEnabled={particlesEnabled}
                onToggleParticles={setParticlesEnabled}
                myNotesCount={myNotes.length}
                bookmarksCount={bookmarkIds.length}
                myNotes={myNotes}
                feedNotes={feedNotes}
                bookmarkIds={bookmarkIds}
                onOpenNote={(n) => setSelectedNote(n)}
                onUpdateUserSeed={async (nextSeed) => {
                  if (isGuest) return;
                  const updated = await updateProfileSettings(profile.id, { user_seed: nextSeed.trim() });
                  setProfile(updated);
                }}
                onOpenThemeStudio={() => setStudioOpen(true)}
                onRequireAuth={exitToAuth}
                onSignOut={async () => {
                  const uid = session?.user?.id;
                  await clearUserOfflineCache(uid);
                  await signOutStudent(uid);
                }}
              />
            ) : (
              <FeedScreen
                notes={feedNotes}
                userSeed={profile?.user_seed}
                themeMode={themeMode}
                onToggleThemeMode={() => handleChangeThemeMode(dark ? "light" : "dark")}
                bookmarkIds={bookmarkIds}
                offline={offline}
                isGuest={isGuest}
                hasRealDbNotes={hasRealDbNotes}
                seedingDemo={seedingDemo}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onSeedDemoToSupabase={handleSeedDemoToSupabase}
                onRequireAuth={exitToAuth}
                onOpenNote={(n) => setSelectedNote(n)}
                onOpenThemeStudio={() => setStudioOpen(true)}
                onOpenCreate={() => {
                  setEditingNote(null);
                  setStudioPackId(undefined);
                  setStudioCustomTheme(undefined);
                  setTab("editor");
                }}
              />
            )}
          </View>

          {toastMsg ? (
            <View style={[styles.toastPill, { backgroundColor: accent }]}>
              <Text style={[styles.toastText, { color: onAccent }]}>{toastMsg}</Text>
            </View>
          ) : null}

          {!selectedNote ? (
            <View style={[styles.tabBar, { backgroundColor: tabBg, borderColor: tabBorder }]}>
              {[
                { id: "feed", label: "Keşfet" },
                { id: "notebook", label: "Defterim" },
                { id: "editor", label: isGuest ? "+" : "+", isCenter: true },
                { id: "leaderboard", label: "Liderlik" },
                { id: "profile", label: "Profil" }
              ].map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => {
                    if (item.id === "editor" && tab !== "editor") {
                      setEditingNote(null);
                    }
                    setTab(item.id);
                  }}
                  style={[
                    item.isCenter ? styles.centerTabBtn : styles.tabItem,
                    item.isCenter
                      ? { backgroundColor: accent, borderColor: tabBorder }
                      : tab === item.id && { backgroundColor: accent }
                  ]}
                >
                  <Text
                    style={[
                      item.isCenter ? styles.centerTabLabel : styles.tabLabel,
                      { color: item.isCenter || tab === item.id ? onAccent : muted }
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          <ThemeStudioModal
            visible={studioOpen}
            onClose={() => setStudioOpen(false)}
            themeMode={themeMode}
            customThemes={profile?.custom_themes || []}
            usageCounts={usageCounts}
            onSelectPack={(packId) => {
              setStudioPackId(packId);
              setStudioCustomTheme(null);
              if (tab !== "editor") setTab("editor");
            }}
            onSelectCustomTheme={(ct) => {
              setStudioCustomTheme(ct);
              setStudioPackId(null);
              if (tab !== "editor") setTab("editor");
            }}
            onSaveCustomTheme={handleSaveCustomTheme}
            onDeleteCustomTheme={handleDeleteCustomTheme}
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: "center" },
  phoneFrame: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 500 : "100%",
    borderLeftWidth: Platform.OS === "web" ? 1 : 0,
    borderRightWidth: Platform.OS === "web" ? 1 : 0
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 999,
    marginHorizontal: 14,
    marginBottom: 10,
    marginTop: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 4
  },
  toastPill: {
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 6
  },
  toastText: { fontSize: 12, fontWeight: "800" },
  tabItem: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: 999,
    alignItems: "center"
  },
  centerTabBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    marginHorizontal: 2
  },
  tabLabel: { fontWeight: "700", fontSize: 11 },
  centerTabLabel: { fontWeight: "900", fontSize: 22, lineHeight: 24 }
});
