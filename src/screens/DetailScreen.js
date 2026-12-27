import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { FloatingParticles } from "../components/FloatingParticles";
import { GlyphIcon } from "../components/GlyphIcon";
import { SketchPreview } from "../components/SketchPadModal";
import { WorldLandscape } from "../components/WorldLandscape";
import { RARITY_META } from "../core/themePacks";
import { LAND_LABELS, getFontFamily, resolveNoteTheme } from "../core/themeResolver";
import { resolveMaterialUrl } from "../services/notesService";

function MarkdownBody({ body, palette, fontFamily }) {
  if (!body) {
    return (
      <Text style={[styles.bodyText, { color: palette.mutedText, fontFamily }]}>
        Metin içeriği bulunmuyor.
      </Text>
    );
  }
  const lines = String(body).split("\n");
  const blocks = [];
  let inCode = false;
  let codeLines = [];

  lines.forEach((line, idx) => {
    if (line.trim().startsWith("```")) {
      if (inCode) {
        blocks.push(
          <View
            key={`code_${idx}`}
            style={[styles.codeBlock, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
          >
            <Text style={[styles.codeText, { color: palette.accent }]}>{codeLines.join("\n")}</Text>
          </View>
        );
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }
    if (inCode) {
      codeLines.push(line);
      return;
    }
    const hMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      blocks.push(
        <Text
          key={`h_${idx}`}
          style={{
            color: palette.text,
            fontFamily,
            fontSize: level === 1 ? 20 : level === 2 ? 17 : 15,
            fontWeight: "800",
            marginTop: 4
          }}
        >
          {hMatch[2]}
        </Text>
      );
      return;
    }
    const checkMatch = line.match(/^\s*-\s*\[([ xX])\]\s+(.*)$/);
    if (checkMatch) {
      const checked = checkMatch[1].toLowerCase() === "x";
      blocks.push(
        <View key={`chk_${idx}`} style={styles.checkRow}>
          <Text style={{ color: palette.accent, fontWeight: "800", fontSize: 15 }}>
            {checked ? "☑" : "☐"}
          </Text>
          <Text
            style={[
              styles.bodyText,
              {
                color: checked ? palette.mutedText : palette.text,
                textDecorationLine: checked ? "line-through" : "none",
                flex: 1,
                fontFamily
              }
            ]}
          >
            {checkMatch[2]}
          </Text>
        </View>
      );
      return;
    }
    if (line.trim() === "") {
      blocks.push(<View key={`sp_${idx}`} style={{ height: 4 }} />);
      return;
    }
    blocks.push(
      <Text key={`p_${idx}`} style={[styles.bodyText, { color: palette.text, fontFamily }]}>
        {line}
      </Text>
    );
  });

  if (inCode && codeLines.length > 0) {
    blocks.push(
      <View
        key="code_end"
        style={[styles.codeBlock, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
      >
        <Text style={[styles.codeText, { color: palette.accent }]}>{codeLines.join("\n")}</Text>
      </View>
    );
  }

  return <View style={{ gap: 4 }}>{blocks}</View>;
}

export function DetailScreen({
  note,
  currentUserId,
  userSeed,
  themeMode = "dark",
  particlesEnabled = true,
  isGuest = false,
  isBookmarked,
  onBack,
  onRequireAuth,
  onToggleBookmark,
  onToggleLike,
  onForkToMyNotes,
  onEdit,
  onDelete
}) {
  const [resolvedAttachmentUrl, setResolvedAttachmentUrl] = useState(null);

  useEffect(() => {
    let active = true;
    if (!note || !note.image_url) {
      setResolvedAttachmentUrl(null);
      return () => {
        active = false;
      };
    }
    resolveMaterialUrl(note.image_url).then((url) => {
      if (active) setResolvedAttachmentUrl(url);
    });
    return () => {
      active = false;
    };
  }, [note]);

  if (!note) return null;
  const theme = resolveNoteTheme(note, userSeed, themeMode);
  const { palette, world, pack, typography } = theme;
  const fontFamily = getFontFamily(typography);
  const isOwner = note.user_id === currentUserId;
  const lockedForGuest = isGuest && !isOwner;

  const handleExportMarkdown = async () => {
    const md = [
      `# ${note.title || "Başlıksız Not"}`,
      "",
      `- **Ders:** ${note.course_code || "GENEL"}`,
      `- **Yazar:** ${note.author_name || "Öğrenci"}`,
      note.location_label ? `- **Konum:** ${note.location_label}` : null,
      Array.isArray(note.tags) && note.tags.length > 0 ? `- **Etiketler:** ${note.tags.map((t) => `#${t}`).join(" ")}` : null,
      "",
      note.body || ""
    ]
      .filter((line) => line !== null)
      .join("\n");

    if (Platform.OS === "web" && typeof document !== "undefined") {
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(note.title || "kampus-not").replace(/[^a-z0-9_-]/gi, "_")}.md`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    await Share.share({ message: md, title: note.title || "Kampüs Notu" });
  };

  const confirmDelete = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Bu ders materyali kalıcı olarak silinecek. Emin misin?")) {
        onDelete(note.id);
      }
      return;
    }
    Alert.alert("Notu Sil", "Bu ders materyali kalıcı olarak silinecek. Emin misin?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => onDelete(note.id) }
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <FloatingParticles
        world={world}
        color={palette.accent}
        holeColor={palette.bg}
        count={10}
        enabled={particlesEnabled}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={onBack}
            style={[styles.pillBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <Text style={{ color: palette.text, fontWeight: "700" }}>← Geri</Text>
          </TouchableOpacity>

          <View style={styles.rightActions}>
            {!lockedForGuest ? (
              <>
                <TouchableOpacity
                  onPress={handleExportMarkdown}
                  style={[styles.pillBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
                >
                  <Text style={{ color: palette.text, fontWeight: "700" }}>⬇ .md</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onToggleLike && onToggleLike(note)}
                  style={[
                    styles.pillBtn,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.accent
                    }
                  ]}
                >
                  <Text style={{ color: palette.accent, fontWeight: "700" }}>
                    ♥ {Number(note.likes_count) || 0}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onToggleBookmark(note.id)}
                  style={[
                    styles.pillBtn,
                    {
                      backgroundColor: isBookmarked ? palette.accent : palette.surface,
                      borderColor: palette.accent
                    }
                  ]}
                >
                  <Text style={{ color: isBookmarked ? palette.onAccent : palette.accent, fontWeight: "700" }}>
                    {isBookmarked ? "★ Kayıtlı" : "☆ Kaydet"}
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}

            {!isOwner && !lockedForGuest ? (
              <TouchableOpacity
                onPress={() => onForkToMyNotes(note)}
                style={[styles.pillBtn, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={{ color: palette.text, fontWeight: "700" }}>Defterime Kopyala</Text>
              </TouchableOpacity>
            ) : isOwner ? (
              <>
                <TouchableOpacity
                  onPress={() => onEdit(note)}
                  style={[styles.pillBtn, { backgroundColor: palette.accent, borderColor: palette.accent }]}
                >
                  <Text style={{ color: palette.onAccent, fontWeight: "700" }}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmDelete}
                  style={[styles.pillBtn, { backgroundColor: palette.surface, borderColor: "#ef4444" }]}
                >
                  <Text style={{ color: "#f87171", fontWeight: "700" }}>Sil</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.surface,
              borderColor: pack || world.special ? palette.accent : palette.border,
              borderRadius: theme.shape.radiusLg
            }
          ]}
        >
          <WorldLandscape world={world} height={156} />

          <View style={styles.cardBody}>
            <View style={styles.badgesRow}>
              <Text style={[styles.badge, { backgroundColor: palette.accent, color: palette.onAccent }]}>
                {note.course_code || "GENEL"}
              </Text>
              <Text style={[styles.badge, { backgroundColor: palette.surfaceAlt, color: palette.text }]}>
                {LAND_LABELS[world.land] || world.land}
              </Text>
              {pack ? (
                <Text style={[styles.badge, { backgroundColor: palette.surfaceAlt, color: palette.accent }]}>
                  {pack.name}
                </Text>
              ) : null}
              {(pack || world.special?.rarity) && RARITY_META[pack ? "legendary" : world.special.rarity] ? (
                <Text
                  style={[
                    styles.badge,
                    {
                      backgroundColor: RARITY_META[pack ? "legendary" : world.special.rarity].bg,
                      color: RARITY_META[pack ? "legendary" : world.special.rarity].text
                    }
                  ]}
                >
                  {RARITY_META[pack ? "legendary" : world.special.rarity].label}
                </Text>
              ) : null}
            </View>

            <View style={styles.titleRow}>
              <GlyphIcon glyph={world.icon} size={22} color={palette.accent} holeColor={palette.surface} />
              <Text style={[styles.title, { color: palette.text, fontFamily }]}>{note.title}</Text>
            </View>

            <Text style={[styles.author, { color: palette.mutedText }]}>
              Yazar: {note.author_name || "Öğrenci"} · Seed: {note.note_seed}
            </Text>

            {note.location_label ? (
              <Text style={[styles.location, { color: palette.accent }]}>
                📍 Konum: {note.location_label}
              </Text>
            ) : null}

            <View style={styles.contentWrap}>
              <MarkdownBody body={note.body} palette={palette} fontFamily={fontFamily} />

              {Array.isArray(note.tags) && note.tags.length > 0 ? (
                <View style={styles.badgesRow}>
                  {note.tags.map((tag) => (
                    <Text
                      key={tag}
                      style={[styles.badge, { backgroundColor: palette.surfaceAlt, color: palette.accent }]}
                    >
                      #{tag}
                    </Text>
                  ))}
                </View>
              ) : null}

              {note.custom_theme?.sketch?.strokes?.length > 0 && !lockedForGuest ? (
                <SketchPreview
                  sketch={note.custom_theme.sketch}
                  height={220}
                  bgColor={palette.bg}
                  gridColor={palette.border}
                />
              ) : null}

              {resolvedAttachmentUrl && !lockedForGuest ? (
                <View style={[styles.attBox, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}>
                  {note.attachment_name?.toLowerCase().endsWith(".pdf") ? (
                    <TouchableOpacity onPress={() => Linking.openURL(resolvedAttachmentUrl)}>
                      <Text style={{ color: palette.accent, fontWeight: "700" }}>
                        📄 PDF Aç: {note.attachment_name}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <Image source={{ uri: resolvedAttachmentUrl }} style={styles.attImage} resizeMode="contain" />
                  )}
                  {note.ocr_text ? (
                    <Text style={[styles.ocrText, { color: palette.mutedText }]}>
                      Aranabilir Ek Metni: {note.ocr_text}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              {lockedForGuest ? (
                <View
                  style={[
                    styles.blurGate,
                    {
                      backgroundColor:
                        theme.scheme === "light"
                          ? "rgba(244, 246, 250, 0.88)"
                          : "rgba(15, 19, 26, 0.88)",
                      borderColor: palette.accent
                    },
                    Platform.OS === "web" ? { backdropFilter: "blur(10px)" } : null
                  ]}
                >
                  <Text style={[styles.blurTitle, { color: palette.text, fontFamily }]}>
                    🔒 Okumak ve Kaydetmek İçin Kayıt Ol
                  </Text>
                  <Text style={[styles.blurDesc, { color: palette.mutedText }]}>
                    Kampüs materyallerinin tamamını okumak, defterine kaydetmek ve kendi notlarını
                    kampüsle paylaşmak için giriş yapmalısın.
                  </Text>
                  <TouchableOpacity
                    onPress={onRequireAuth}
                    style={[styles.blurBtn, { backgroundColor: palette.accent }]}
                  >
                    <Text style={{ color: palette.onAccent, fontWeight: "800", fontSize: 14 }}>
                      Giriş Yap / Kayıt Ol
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 44 },
  topActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  rightActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pillBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1
  },
  card: { overflow: "hidden", borderWidth: 1.5 },
  cardBody: { padding: 16, gap: 12 },
  badgesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  badge: {
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden"
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 22, fontWeight: "800", flex: 1 },
  author: { fontSize: 12 },
  location: { fontSize: 13, fontWeight: "600" },
  contentWrap: { position: "relative", minHeight: 190, gap: 12 },
  bodyText: { fontSize: 15, lineHeight: 24 },
  checkRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  codeBlock: { padding: 12, borderRadius: 12, borderWidth: 1, marginVertical: 4 },
  codeText: { fontFamily: Platform.select({ web: "monospace", default: "monospace" }), fontSize: 13 },
  attBox: { padding: 10, borderRadius: 12, borderWidth: 1, gap: 8 },
  attImage: { width: "100%", height: 240, borderRadius: 8 },
  ocrText: { fontSize: 12, fontStyle: "italic" },
  blurGate: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  blurTitle: { fontSize: 17, fontWeight: "800", textAlign: "center" },
  blurDesc: { fontSize: 13, textAlign: "center", lineHeight: 19 },
  blurBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 12, marginTop: 4 }
});
