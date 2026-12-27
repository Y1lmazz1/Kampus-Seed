import AsyncStorage from "@react-native-async-storage/async-storage";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

const feedCacheKey = (userId = "anon") => `kampus_seed_cache_feed_v2_${userId}`;
const mineCacheKey = (userId = "anon") => `kampus_seed_cache_mine_v2_${userId}`;
const CACHE_KEY_PREFS = "kampus_seed_theme_prefs_v1";
const KEY_GUEST_NOTES = "kampus_guest_notes_v1";
const KEY_THEME_MODE = "kampus_theme_mode_v1";

export async function clearUserOfflineCache(userId) {
  if (!userId) return;
  await Promise.all([
    AsyncStorage.removeItem(feedCacheKey(userId)).catch(() => {}),
    AsyncStorage.removeItem(mineCacheKey(userId)).catch(() => {})
  ]);
}

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase yapılandırması eksik.");
  }
  return supabase;
}

function resolveExtension(file) {
  const mime = String(file.mimeType || "").toLowerCase();
  if (mime.includes("pdf")) return "pdf";
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
  if (file.name && /^[a-z0-9_.-]+\.([a-z0-9]{2,5})$/i.test(file.name)) {
    return file.name.split(".").pop().toLowerCase();
  }
  if (file.uri && !file.uri.startsWith("data:") && !file.uri.startsWith("blob:")) {
    const clean = file.uri.split("?")[0];
    const part = clean.split(".").pop();
    if (part && /^[a-z0-9]{2,5}$/i.test(part)) return part.toLowerCase();
  }
  return "jpg";
}

export async function uploadMaterialAsset(userId, file) {
  const client = ensureClient();
  if (!file || !file.uri) return null;
  const ext = resolveExtension(file);
  const path = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const response = await fetch(file.uri);
  const arrayBuffer = await response.arrayBuffer();
  const contentType =
    file.mimeType || (ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : "image/jpeg");

  const { error } = await client.storage.from("materials").upload(path, arrayBuffer, {
    contentType,
    upsert: false
  });
  if (error) throw error;

  const { data: signed } = await client.storage.from("materials").createSignedUrl(path, 3600);
  return {
    publicUrl: path,
    signedUrl: signed?.signedUrl || null,
    storagePath: path,
    fileName: file.name && file.name.length < 100 ? file.name : `materyal.${ext}`
  };
}

export async function resolveMaterialUrl(imageUrlOrPath) {
  if (!imageUrlOrPath) return null;
  if (
    imageUrlOrPath.startsWith("http://") ||
    imageUrlOrPath.startsWith("https://") ||
    imageUrlOrPath.startsWith("data:") ||
    imageUrlOrPath.startsWith("blob:") ||
    imageUrlOrPath.startsWith("file:")
  ) {
    return imageUrlOrPath;
  }
  try {
    const client = ensureClient();
    const { data, error } = await client.storage.from("materials").createSignedUrl(imageUrlOrPath, 3600);
    if (error) return null;
    return data?.signedUrl || null;
  } catch {
    return null;
  }
}

export async function fetchCampusFeed(userId = "anon") {
  const cacheKey = feedCacheKey(userId);
  try {
    const client = ensureClient();
    const { data, error } = await client
      .from("notes")
      .select("*")
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    await AsyncStorage.setItem(cacheKey, JSON.stringify(data || []));
    return { notes: data || [], offline: false };
  } catch (err) {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      return { notes: JSON.parse(cached), offline: true };
    }
    return { notes: [], offline: true };
  }
}

export async function fetchMyNotes(userId) {
  const cacheKey = mineCacheKey(userId);
  try {
    const client = ensureClient();
    const { data, error } = await client
      .from("notes")
      .select("*")
      .eq("user_id", userId)
      .order("pinned", { ascending: false })
      .order("updated_at", { ascending: false });
    if (error) throw error;
    await AsyncStorage.setItem(cacheKey, JSON.stringify(data || []));
    return { notes: data || [], offline: false };
  } catch (err) {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      return { notes: JSON.parse(cached), offline: true };
    }
    return { notes: [], offline: true };
  }
}

export async function createCampusNote(payload) {
  const client = ensureClient();
  const { data, error } = await client.from("notes").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateCampusNote(noteId, patch) {
  const client = ensureClient();
  const { data, error } = await client
    .from("notes")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", noteId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCampusNote(noteId) {
  const client = ensureClient();
  const { error } = await client.from("notes").delete().eq("id", noteId);
  if (error) throw error;
}

export async function fetchBookmarkIds(userId) {
  const client = ensureClient();
  const { data, error } = await client
    .from("bookmarks")
    .select("note_id")
    .eq("user_id", userId);
  if (error) throw error;
  return (data || []).map((row) => row.note_id);
}

export async function toggleBookmark(userId, noteId, currentlyBookmarked) {
  const client = ensureClient();
  if (currentlyBookmarked) {
    const { error } = await client
      .from("bookmarks")
      .delete()
      .eq("user_id", userId)
      .eq("note_id", noteId);
    if (error) throw error;
    return false;
  }
  const { error } = await client.from("bookmarks").insert({ user_id: userId, note_id: noteId });
  if (error) throw error;
  return true;
}

// Kayıtlı olmayan kullanıcı yalnızca cihaz içi kişisel notlarını saklayabilir (paylaşamaz)
export async function getGuestNotes() {
  try {
    const raw = await AsyncStorage.getItem(KEY_GUEST_NOTES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveGuestNote(note) {
  const list = await getGuestNotes();
  const next = [note, ...list.filter((n) => n.id !== note.id)];
  await AsyncStorage.setItem(KEY_GUEST_NOTES, JSON.stringify(next));
  return note;
}

export async function deleteGuestNote(noteId) {
  const list = await getGuestNotes();
  const next = list.filter((n) => n.id !== noteId);
  await AsyncStorage.setItem(KEY_GUEST_NOTES, JSON.stringify(next));
  return next;
}

export async function getThemeModePref() {
  try {
    const val = await AsyncStorage.getItem(KEY_THEME_MODE);
    return val === "light" || val === "dark" || val === "auto" ? val : "dark";
  } catch {
    return "dark";
  }
}

export async function setThemeModePref(mode) {
  const valid = mode === "light" || mode === "dark" || mode === "auto" ? mode : "dark";
  await AsyncStorage.setItem(KEY_THEME_MODE, valid);
  return valid;
}

export async function getThemePrefs() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY_PREFS);
    if (!raw) return { usageCounts: {} };
    const parsed = JSON.parse(raw);
    return { usageCounts: parsed.usageCounts || {} };
  } catch {
    return { usageCounts: {} };
  }
}

export async function recordThemeUsage(themeKey) {
  if (!themeKey) return { usageCounts: {} };
  const prefs = await getThemePrefs();
  const nextCounts = {
    ...prefs.usageCounts,
    [themeKey]: (prefs.usageCounts[themeKey] || 0) + 1
  };
  const next = { usageCounts: nextCounts };
  await AsyncStorage.setItem(CACHE_KEY_PREFS, JSON.stringify(next));
  return next;
}
