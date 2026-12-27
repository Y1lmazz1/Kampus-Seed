import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { FloatingParticles } from "../components/FloatingParticles";
import { EmblemIcon, GlyphIcon } from "../components/GlyphIcon";
import { MascotButton } from "../components/MascotButton";
import { SecurityMascot } from "../components/SecurityMascot";
import { WorldLandscape } from "../components/WorldLandscape";
import { generateNoteTheme } from "../core/themeEngine";
import { LAND_LABELS, getFontFamily } from "../core/themeResolver";
import { getAppUiPalette } from "../theme/appPalette";
import { MASCOT_ASSETS } from "../data/mascotAssets";
import { isSupabaseConfigured } from "../lib/supabase";
import { signInStudent, signUpStudent } from "../services/authService";

export function AuthScreen({
  themeMode = "dark",
  onChangeThemeMode,
  onAuthSuccess,
  onEnterGuest
}) {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  // Yazdıkça kullanıcının renkleri, yazı tipi, logosu ve dünyası canlı olarak değişir
  const hasTypedSeed = Boolean((mode === "signup" && fullName.trim()) || email.trim());
  const seedKey = (mode === "signup" && fullName.trim()) || email.trim() || "kampus_gezgini";
  const generatedTheme = useMemo(
    () =>
      generateNoteTheme(seedKey, "giris_dunyasi", {
        mode: themeMode === "auto" ? "dark" : themeMode,
        minContrast: 4.5
      }),
    [seedKey, themeMode]
  );

  const defaultUi = getAppUiPalette(themeMode);
  const palette = hasTypedSeed
    ? generatedTheme.palette
    : {
        bg: defaultUi.bg,
        surface: defaultUi.surface,
        surfaceAlt: defaultUi.surfaceAlt,
        text: defaultUi.text,
        mutedText: defaultUi.muted,
        accent: defaultUi.accent,
        onAccent: defaultUi.onAccent,
        border: defaultUi.border
      };
  const { typography, shape, world, meta } = generatedTheme;
  const displayWorld = hasTypedSeed
    ? world
    : {
        ...world,
        skyTop: "#000003",
        sky: "#1e1f35",
        sun: "#9e95e8",
        glow: "#6c69a5",
        layers: ["#6c69a5", "#424269", "#1e1f35"]
      };
  const fontFamily = getFontFamily(typography);

  const handleSubmit = async () => {
    setError("");
    setInfo("");
    if (!email.trim() || !password) {
      setError("E-posta ve şifre zorunludur.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const res = await signUpStudent({ email, password, fullName, department });
        if (res.session && onAuthSuccess) {
          onAuthSuccess(res.session);
        } else {
          setInfo("Kayıt oluşturuldu! E-posta doğrulaması açıksa kutunu kontrol edip giriş yap.");
          setMode("login");
        }
      } else {
        const res = await signInStudent({ email, password });
        if (res.session && onAuthSuccess) onAuthSuccess(res.session);
      }
    } catch (err) {
      setError(err && err.message ? err.message : "İşlem sırasında hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: palette.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <FloatingParticles
        world={displayWorld}
        color={palette.accent}
        holeColor={palette.bg}
        count={8}
        enabled
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.modeRow}>
          {[
            { id: "dark", label: "🌙 Koyu" },
            { id: "light", label: "☀️ Açık" }
          ].map((m) => (
            <TouchableOpacity
              key={m.id}
              onPress={() => onChangeThemeMode && onChangeThemeMode(m.id)}
              style={[
                styles.modePill,
                {
                  backgroundColor: themeMode === m.id ? palette.accent : palette.surface,
                  borderColor: palette.border
                }
              ]}
            >
              <Text
                style={{
                  color: themeMode === m.id ? palette.onAccent : palette.mutedText,
                  fontSize: 11,
                  fontWeight: "700"
                }}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.accent,
              borderRadius: shape.radiusLg
            }
          ]}
        >
          <WorldLandscape world={displayWorld} height={104} />
          <View style={styles.brandInner}>
            <View
              style={[
                styles.emblemBox,
                {
                  backgroundColor: "#1b2230",
                  borderColor: isPasswordFocused ? palette.accent : palette.border,
                  borderRadius: shape.radiusMd
                }
              ]}
            >
              <SecurityMascot
                size={68}
                isEmailFocused={isEmailFocused}
                isPasswordFocused={isPasswordFocused}
                hasError={Boolean(error)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: palette.text, fontFamily }]}>
                Kampüs Seed Notlar
              </Text>
              <Text style={[styles.subtitle, { color: palette.mutedText, fontFamily }]}>
                {isPasswordFocused
                  ? "Güvenlik Şefi şifrene bakmıyor — gizlilik modu aktif."
                  : "Yazdıkça renklerin, yazı tipin ve tohum maskotun dünyası şekillenir."}
              </Text>
            </View>
            <EmblemIcon userSeed={seedKey} size={24} color={palette.accent} />
          </View>

          <View style={[styles.identityStrip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
            <GlyphIcon glyph={world.icon} size={14} color={palette.accent} holeColor={palette.surfaceAlt} />
            <Text style={[styles.identityText, { color: palette.text, fontFamily }]}>
              {meta.hueFamily} · {typography.label} · {LAND_LABELS[world.land] || world.land}
            </Text>
          </View>
        </View>

        {!isSupabaseConfigured ? (
          <View style={styles.warnBox}>
            <Text style={styles.warnTitle}>Supabase Bağlantısı Bekleniyor</Text>
            <Text style={styles.warnText}>
              `.env` dosyasına URL ve Key eklendikten sonra canlı giriş aktif olur.
            </Text>
          </View>
        ) : null}

        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              borderRadius: shape.radiusLg
            }
          ]}
        >
          <View style={styles.switchRow}>
            <TouchableOpacity
              onPress={() => setMode("login")}
              style={[
                styles.switchBtn,
                {
                  backgroundColor: mode === "login" ? palette.accent : palette.surfaceAlt,
                  borderRadius: shape.radiusSm
                }
              ]}
            >
              <Text
                style={[
                  styles.switchText,
                  { color: mode === "login" ? palette.onAccent : palette.mutedText, fontFamily }
                ]}
              >
                Giriş Yap
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setMode("signup")}
              style={[
                styles.switchBtn,
                {
                  backgroundColor: mode === "signup" ? palette.accent : palette.surfaceAlt,
                  borderRadius: shape.radiusSm
                }
              ]}
            >
              <Text
                style={[
                  styles.switchText,
                  { color: mode === "signup" ? palette.onAccent : palette.mutedText, fontFamily }
                ]}
              >
                Kayıt Ol
              </Text>
            </TouchableOpacity>
          </View>

          {mode === "signup" ? (
            <>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="Ad Soyad"
                placeholderTextColor={palette.mutedText}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.surfaceAlt,
                    color: palette.text,
                    borderColor: palette.border,
                    borderRadius: shape.radiusSm,
                    fontFamily
                  }
                ]}
              />
              <TextInput
                value={department}
                onChangeText={setDepartment}
                placeholder="Bölüm (ör. Bilgisayar Müh.)"
                placeholderTextColor={palette.mutedText}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.surfaceAlt,
                    color: palette.text,
                    borderColor: palette.border,
                    borderRadius: shape.radiusSm,
                    fontFamily
                  }
                ]}
              />
            </>
          ) : null}

          <TextInput
            value={email}
            onChangeText={setEmail}
            onFocus={() => setIsEmailFocused(true)}
            onBlur={() => setIsEmailFocused(false)}
            placeholder="Üniversite E-posta (yazdıkça teman değişir)"
            placeholderTextColor={palette.mutedText}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[
              styles.input,
              {
                backgroundColor: palette.surfaceAlt,
                color: palette.text,
                borderColor: palette.border,
                borderRadius: shape.radiusSm,
                fontFamily
              }
            ]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            onFocus={() => setIsPasswordFocused(true)}
            onBlur={() => setIsPasswordFocused(false)}
            placeholder="Şifre (en az 6 karakter)"
            placeholderTextColor={palette.mutedText}
            secureTextEntry
            style={[
              styles.input,
              {
                backgroundColor: palette.surfaceAlt,
                color: palette.text,
                borderColor: palette.border,
                borderRadius: shape.radiusSm,
                fontFamily
              }
            ]}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {info ? <Text style={styles.infoText}>{info}</Text> : null}

          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10, marginTop: 4 }}>
            <MascotButton
              label={
                loading
                  ? "İşleniyor..."
                  : mode === "signup"
                    ? "Hesap Oluştur"
                    : "Kampüse Giriş Yap"
              }
              bgColor={palette.accent}
              textColor={palette.onAccent}
              disabled={loading}
              onPress={handleSubmit}
            />
            {onEnterGuest ? (
              <MascotButton
                label="Misafir Olarak Göz At"
                variant="outline"
                bgColor={palette.text}
                borderColor={palette.border}
                onPress={onEnterGuest}
              />
            ) : null}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 18, gap: 14 },
  modeRow: { flexDirection: "row", justifyContent: "flex-end", gap: 8 },
  modePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  heroCard: { borderWidth: 1.5, overflow: "hidden" },
  brandInner: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  emblemBox: { padding: 3, borderWidth: 1.5, overflow: "hidden" },
  mascotGif: { width: 44, height: 44, borderRadius: 10 },
  title: { fontSize: 21, fontWeight: "800" },
  subtitle: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  identityStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1
  },
  identityText: { fontSize: 11, fontWeight: "700" },
  warnBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#2a1f14",
    borderWidth: 1,
    borderColor: "#f59e0b",
    gap: 4
  },
  warnTitle: { color: "#fbbf24", fontWeight: "700", fontSize: 13 },
  warnText: { color: "#fde68a", fontSize: 12, lineHeight: 17 },
  card: { borderWidth: 1, padding: 16, gap: 12 },
  switchRow: { flexDirection: "row", gap: 8 },
  switchBtn: { flex: 1, paddingVertical: 10, alignItems: "center" },
  switchText: { fontWeight: "700", fontSize: 14 },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14 },
  errorText: { color: "#f87171", fontSize: 13 },
  infoText: { color: "#34d399", fontSize: 13 },
  submitBtn: { paddingVertical: 14, alignItems: "center", marginTop: 2 },
  submitText: { fontSize: 15, fontWeight: "800" },
  guestBtn: { paddingVertical: 12, alignItems: "center", borderWidth: 1 },
  guestText: { fontSize: 13, fontWeight: "700" }
});
