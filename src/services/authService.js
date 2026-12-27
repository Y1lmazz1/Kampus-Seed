import AsyncStorage from "@react-native-async-storage/async-storage";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

const profileCacheKey = (userId) => `kampus_profile_cache_v2_${userId}`;

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase URL ve Anon Key henüz .env dosyasına eklenmemiş.");
  }
  return supabase;
}

function generateInitialUserSeed(email) {
  const prefix = String(email || "ogrenci")
    .split("@")[0]
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 10)
    .toLowerCase();
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix || "kampus"}_${num}`;
}

export async function signUpStudent({ email, password, fullName, department }) {
  const client = ensureClient();
  const userSeed = generateInitialUserSeed(email);
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        department: department.trim(),
        user_seed: userSeed
      }
    }
  });
  if (error) throw error;

  if (data.session && data.user) {
    await client.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName.trim() || "Kampüs Öğrencisi",
      department: department.trim() || "Genel",
      user_seed: userSeed
    });
  }
  return data;
}

export async function signInStudent({ email, password }) {
  const client = ensureClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password
  });
  if (error) throw error;
  return data;
}

export async function signOutStudent(userId) {
  const client = ensureClient();
  if (userId) {
    await AsyncStorage.removeItem(profileCacheKey(userId)).catch(() => {});
  }
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function fetchOrCreateProfile(user) {
  const client = ensureClient();
  if (!user) return null;
  try {
    const { data, error } = await client
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    if (error) throw error;
    if (data) {
      await AsyncStorage.setItem(profileCacheKey(user.id), JSON.stringify(data)).catch(() => {});
      return data;
    }

    const meta = user.user_metadata || {};
    const fallback = {
      id: user.id,
      full_name: meta.full_name || "Kampüs Öğrencisi",
      department: meta.department || "Genel",
      user_seed: meta.user_seed || generateInitialUserSeed(user.email),
      custom_themes: []
    };
    const { data: created, error: insertErr } = await client
      .from("profiles")
      .upsert(fallback)
      .select()
      .single();
    if (insertErr) throw insertErr;
    await AsyncStorage.setItem(profileCacheKey(user.id), JSON.stringify(created)).catch(() => {});
    return created;
  } catch (err) {
    const cached = await AsyncStorage.getItem(profileCacheKey(user.id)).catch(() => null);
    if (cached) {
      return JSON.parse(cached);
    }
    const meta = user.user_metadata || {};
    return {
      id: user.id,
      full_name: meta.full_name || "Kampüs Öğrencisi",
      department: meta.department || "Genel",
      user_seed: meta.user_seed || `kampus_${String(user.id).slice(0, 6)}`,
      custom_themes: [],
      _offlineFallback: true
    };
  }
}

export async function updateProfileSettings(userId, patch) {
  const client = ensureClient();
  const { data, error } = await client
    .from("profiles")
    .update(patch)
    .eq("id", userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
