import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { FloatingParticles } from "../components/FloatingParticles";
import { MascotButton } from "../components/MascotButton";
import { SketchPadModal, SketchPreview } from "../components/SketchPadModal";
import { WorldLandscape } from "../components/WorldLandscape";
import { RARITY_META } from "../core/themePacks";
import { LAND_LABELS, getFontFamily, resolveNoteTheme } from "../core/themeResolver";
import {
  captureCampusLocation,
  pickDocumentFile,
  pickImageFromGallery,
  takePhotoWithCamera
} from "../services/deviceService";

const RIBBON_TABS = [
  { id: "home", label: "Giriş" },
  { id: "draw", label: "Çiz" },
  { id: "insert", label: "Ekle" },
  { id: "view", label: "Görünüm" }
];

export function EditorScreen({
  initialNote = null,
  nextNoteNumber = 1,
  userSeed,
  themeMode = "dark",
  particlesEnabled = true,
  isGuest = false,
  onRequireAuth,
  onSave,
  onOpenThemeStudio,
  selectedPackId,
  selectedCustomTheme,
  onClearThemeSelection,
  onCancel
}) {
  const isEditing = Boolean(initialNote && initialNote.id);
  const hasPreselectedTheme = Boolean(selectedPackId || selectedCustomTheme || isEditing);

  const [stage, setStage] = useState(hasPreselectedTheme ? "write" : "pick");
  const [ribbonTab, setRibbonTab] = useState("home");
  const [showBannerInPage, setShowBannerInPage] = useState(true);

  const [courseCode, setCourseCode] = useState((initialNote && initialNote.course_code) || "BIL101");
  const [title, setTitle] = useState((initialNote && initialNote.title) || "");
  const [body, setBody] = useState((initialNote && initialNote.body) || "");
  const [tagsRaw, setTagsRaw] = useState(
    initialNote && Array.isArray(initialNote.tags) ? initialNote.tags.join(", ") : ""
  );
  const [noteSeed, setNoteSeed] = useState(
    (initialNote && initialNote.note_seed) || `ns_${Math.random().toString(16).slice(2, 10)}`
  );
  const [isPublic, setIsPublic] = useState(
    isGuest ? false : initialNote ? Boolean(initialNote.is_public) : true
  );
  const [pinned, setPinned] = useState(Boolean(initialNote && initialNote.pinned));
  const [localAsset, setLocalAsset] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(
    (initialNote && initialNote.image_url) || null
  );
  const [attachmentName, setAttachmentName] = useState(
    (initialNote && initialNote.attachment_name) || ""
  );
  const [ocrText, setOcrText] = useState((initialNote && initialNote.ocr_text) || "");
  const [locationLabel, setLocationLabel] = useState(
    (initialNote && initialNote.location_label) || ""
  );
  const [coords, setCoords] = useState(
    initialNote && initialNote.lat
      ? { lat: initialNote.lat, lng: initialNote.lng }
      : { lat: null, lng: null }
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [sketchOpen, setSketchOpen] = useState(false);
  const [sketch, setSketch] = useState(
    (initialNote && initialNote.custom_theme && initialNote.custom_theme.sketch) || null
  );
  const [epicDrop, setEpicDrop] = useState(null);
  const revealScale = useRef(new Animated.Value(1)).current;
  const flashOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (selectedPackId || selectedCustomTheme) {
      setStage("write");
    }
  }, [selectedPackId, selectedCustomTheme]);

  useEffect(() => {
    setErrorMsg("");
    if (initialNote) {
      setStage("write");
      setCourseCode(initialNote.course_code || "GENEL");
      setTitle(initialNote.title || "");
      setBody(initialNote.body || "");
      setTagsRaw(Array.isArray(initialNote.tags) ? initialNote.tags.join(", ") : "");
      setNoteSeed(initialNote.note_seed || "ns_campus");
      setIsPublic(isGuest ? false : Boolean(initialNote.is_public));
      setPinned(Boolean(initialNote.pinned));
      setExistingImageUrl(initialNote.image_url || null);
      setAttachmentName(initialNote.attachment_name || "");
      setOcrText(initialNote.ocr_text || "");
      setLocationLabel(initialNote.location_label || "");
      setCoords({ lat: initialNote.lat || null, lng: initialNote.lng || null });
      setLocalAsset(null);
      setSketch((initialNote.custom_theme && initialNote.custom_theme.sketch) || null);
    }
  }, [initialNote, isGuest]);

  const activePackId =
    selectedPackId !== undefined ? selectedPackId : initialNote ? initialNote.theme_pack_id : null;
  const activeCustomTheme =
    selectedCustomTheme !== undefined
      ? selectedCustomTheme
      : initialNote
      ? initialNote.custom_theme
      : null;

  const previewTheme = resolveNoteTheme(
    {
      note_seed: noteSeed,
      theme_pack_id: activePackId,
      custom_theme: activeCustomTheme
    },
    userSeed,
    themeMode
  );
  const { palette, typography, world, pack } = previewTheme;
  const fontFamily = getFontFamily(typography);
  const rarityKey = pack ? "legendary" : world.rarity || world.special?.rarity || "common";
  const rarityInfo = RARITY_META[rarityKey] || RARITY_META.common;
  const isEpicTier = rarityKey === "rare" || rarityKey === "mythic" || rarityKey === "legendary";

  const handleRerollWorld = () => {
    if ((selectedPackId || selectedCustomTheme) && onClearThemeSelection) {
      onClearThemeSelection();
    }
    const nextSeed = `ns_${Math.random().toString(16).slice(2, 10)}`;
    setNoteSeed(nextSeed);
    const rolled = resolveNoteTheme({ note_seed: nextSeed }, userSeed, themeMode);
    const rk = rolled.pack
      ? "legendary"
      : rolled.world?.rarity || rolled.world?.special?.rarity || "common";
    const info = RARITY_META[rk] || RARITY_META.common;
    const wName = rolled.pack
      ? rolled.pack.name
      : rolled.world?.special?.name || LAND_LABELS[rolled.world?.land] || "Yeni Dünya";

    if (rk === "rare" || rk === "mythic" || rk === "legendary") {
      setEpicDrop({ rarityKey: rk, info, worldName: wName });
    } else {
      setEpicDrop(null);
    }

    revealScale.setValue(rk === "legendary" || rk === "mythic" ? 0.92 : 0.97);
    flashOpacity.setValue(rk === "legendary" ? 0.9 : rk === "mythic" ? 0.65 : rk === "rare" ? 0.45 : 0.2);

    Animated.parallel([
      Animated.spring(revealScale, {
        toValue: 1,
        friction: rk === "legendary" || rk === "mythic" ? 4 : 6,
        tension: 120,
        useNativeDriver: false
      }),
      Animated.timing(flashOpacity, {
        toValue: 0,
        duration: rk === "legendary" ? 950 : 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false
      })
    ]).start();
  };

  const appendSnippet = (snippet) => {
    setBody((prev) => (prev ? `${prev}\n${snippet}` : snippet));
  };

  const handleCamera = async () => {
    setErrorMsg("");
    try {
      const asset = await takePhotoWithCamera();
      if (asset) {
        setLocalAsset(asset);
        setAttachmentName(asset.name);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleGallery = async () => {
    setErrorMsg("");
    try {
      const asset = await pickImageFromGallery();
      if (asset) {
        setLocalAsset(asset);
        setAttachmentName(asset.name);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDoc = async () => {
    setErrorMsg("");
    try {
      const asset = await pickDocumentFile();
      if (asset) {
        setLocalAsset(asset);
        setAttachmentName(asset.name);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleLocation = async () => {
    setErrorMsg("");
    try {
      const loc = await captureCampusLocation();
      setLocationLabel(loc.label);
      setCoords({ lat: loc.lat, lng: loc.lng });
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSubmit = async () => {
    setErrorMsg("");
    const willSharePublic = !isGuest && isPublic;
    if (willSharePublic && !title.trim()) {
      setErrorMsg("Kampüsle paylaşmak için lütfen bir başlık gir.");
      return;
    }
    const finalTitle = title.trim() || `Not ${nextNoteNumber}`;
    setSaving(true);
    try {
      const tags = tagsRaw
        .split(",")
        .map((t) => t.trim().replace(/^#/, "").toLowerCase())
        .filter(Boolean);
      const baseCustom =
        activeCustomTheme && typeof activeCustomTheme === "object" ? { ...activeCustomTheme } : {};
      if (sketch && sketch.strokes && sketch.strokes.length > 0) {
        baseCustom.sketch = sketch;
      } else {
        delete baseCustom.sketch;
      }
      const nextCustom = Object.keys(baseCustom).length > 0 ? baseCustom : null;

      await onSave({
        id: initialNote && initialNote.id ? initialNote.id : null,
        course_code: courseCode.trim().toUpperCase() || "GENEL",
        title: finalTitle,
        body,
        tags,
        note_seed: noteSeed,
        theme_pack_id: activePackId || null,
        custom_theme: nextCustom,
        is_public: isGuest ? false : isPublic,
        pinned,
        localAsset,
        existingImageUrl,
        attachment_name: attachmentName,
        ocr_text: ocrText.trim(),
        location_label: locationLabel.trim(),
        lat: coords.lat,
        lng: coords.lng
      });
    } catch (err) {
      setErrorMsg(err && err.message ? err.message : "Not kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  };

  const todayDisplay = new Date().toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  // ADIM 1: TEMA VE DÜNYA SEÇİMİ
  if (stage === "pick") {
    return (
      <View style={[styles.root, { backgroundColor: palette.bg }]}>
        <FloatingParticles
          world={world}
          color={palette.accent}
          holeColor={palette.bg}
          count={9}
          enabled={particlesEnabled}
        />

        <ScrollView contentContainerStyle={styles.pickScroll} showsVerticalScrollIndicator={false}>
          <Text style={[styles.pickHeading, { color: palette.text, fontFamily }]}>
            Not Temanı Seç
          </Text>
          <Text style={[styles.pickSub, { color: palette.mutedText }]}>
            İstersen rastgele bir dünya yakala, istersen Tema Atölyesi'nden seç ve notun içine gir.
          </Text>

          <Animated.View
            style={[
              styles.heroCard,
              {
                backgroundColor: palette.surface,
                borderColor:
                  rarityKey === "legendary"
                    ? "#facc15"
                    : rarityKey === "mythic"
                    ? "#c084fc"
                    : rarityKey === "rare"
                    ? "#38bdf8"
                    : palette.border,
                borderWidth: isEpicTier ? 2.4 : 1,
                borderRadius: 26,
                transform: [{ scale: revealScale }]
              }
            ]}
          >
            <View style={{ position: "relative" }}>
              <WorldLandscape world={world} height={176} />
              <View style={[styles.rarityBadge, { backgroundColor: rarityInfo.bg }]}>
                <Text style={[styles.rarityBadgeText, { color: rarityInfo.text }]}>
                  {rarityInfo.label} · HP {rarityInfo.hp}
                </Text>
              </View>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.flashOverlay,
                  {
                    opacity: flashOpacity,
                    backgroundColor:
                      rarityKey === "legendary"
                        ? "#facc15"
                        : rarityKey === "mythic"
                        ? "#c084fc"
                        : rarityKey === "rare"
                        ? "#38bdf8"
                        : "#ffffff"
                  }
                ]}
              />
            </View>

            {epicDrop ? (
              <View style={[styles.epicBanner, { backgroundColor: epicDrop.info.bg }]}>
                <Text style={[styles.epicBannerText, { color: epicDrop.info.text }]}>
                  {epicDrop.rarityKey === "legendary"
                    ? `★ EFSANEVİ CONSEPART YAKALANDI! (%0.5 Şans) · ${epicDrop.worldName}`
                    : epicDrop.rarityKey === "mythic"
                    ? `✧ ÇOK NADİR KOZMİK DÜNYA! · ${epicDrop.worldName}`
                    : `✦ NADİR DÜNYA KEŞFEDİLDİ! · ${epicDrop.worldName}`}
                </Text>
              </View>
            ) : null}

            <View style={styles.pickCardMeta}>
              <Text style={[styles.pickWorldTitle, { color: palette.text, fontFamily }]}>
                {pack ? pack.name : world.special?.name || LAND_LABELS[world.land] || "Özel Dünya"}
              </Text>
              <Text style={[styles.pickWorldSub, { color: palette.mutedText }]}>
                {typography.label} · {LAND_LABELS[world.land] || world.land}
              </Text>
              <View style={styles.heroActions}>
                <TouchableOpacity
                  onPress={handleRerollWorld}
                  style={[styles.heroChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.accent }]}
                >
                  <Text style={[styles.heroChipText, { color: palette.text }]}>🎲 Dünyayı Yenile</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onOpenThemeStudio}
                  style={[styles.heroChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.accent }]}
                >
                  <Text style={[styles.heroChipText, { color: palette.text }]}>🎨 Tema Atölyesi</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>

          <View style={styles.pickButtons}>
            <MascotButton
              label="Bu Temayla Notun İçine Gir →"
              bgColor={palette.accent}
              textColor={palette.onAccent}
              onPress={() => setStage("write")}
            />
            {onCancel ? (
              <MascotButton
                label="Vazgeç"
                variant="outline"
                bgColor={palette.text}
                borderColor={palette.border}
                onPress={onCancel}
              />
            ) : null}
          </View>
        </ScrollView>
      </View>
    );
  }

  // ADIM 2: ONENOTE TARZI ÜST ŞERİTLİ NOT ÇALIŞMA ALANI
  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <FloatingParticles
        world={world}
        color={palette.accent}
        holeColor={palette.bg}
        count={6}
        enabled={particlesEnabled}
      />

      {/* Üst Başlık & Kaydet Çubuğu */}
      <View style={[styles.topBar, { backgroundColor: palette.surface, borderBottomColor: palette.border }]}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            onPress={() => setStage("pick")}
            style={[styles.topPill, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
          >
            <Text style={{ color: palette.text, fontSize: 11, fontWeight: "700" }}>← Tema</Text>
          </TouchableOpacity>
          <View style={[styles.rarityMiniPill, { backgroundColor: rarityInfo.bg }]}>
            <Text style={{ color: rarityInfo.text, fontSize: 10, fontWeight: "900" }}>
              {rarityInfo.label}
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          {onCancel ? (
            <TouchableOpacity
              onPress={onCancel}
              style={[styles.topPill, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.mutedText, fontSize: 11, fontWeight: "700" }}>Kapat</Text>
            </TouchableOpacity>
          ) : null}
          <MascotButton
            label={saving ? "..." : isGuest ? "Kaydet" : isPublic ? "Paylaş" : "Kaydet"}
            bgColor={palette.accent}
            textColor={palette.onAccent}
            disabled={saving}
            onPress={handleSubmit}
          />
        </View>
      </View>

      {/* OneNote Tarzı Üst Şerit (Ribbon Tabs + Araçlar) */}
      <View style={[styles.ribbonWrap, { backgroundColor: palette.surface, borderBottomColor: palette.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ribbonTabs}>
          {RIBBON_TABS.map((rt) => {
            const active = ribbonTab === rt.id;
            return (
              <TouchableOpacity
                key={rt.id}
                onPress={() => {
                  setRibbonTab(rt.id);
                  if (rt.id === "draw") {
                    setSketchOpen(true);
                  }
                }}
                style={[
                  styles.ribbonTabBtn,
                  active && { borderBottomColor: palette.accent, borderBottomWidth: 2.5 }
                ]}
              >
                <Text
                  style={[
                    styles.ribbonTabText,
                    { color: active ? palette.accent : palette.mutedText }
                  ]}
                >
                  {rt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ribbonTools}>
          {ribbonTab === "home" ? (
            <>
              <TouchableOpacity
                onPress={() => appendSnippet("## Bölüm Başlığı")}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}># Başlık</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => appendSnippet("- [ ] Yapılacak madde")}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>☑ Liste</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => appendSnippet("```\n// kod veya formül\n```")}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>{"<> Kod"}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setPinned((v) => !v)}
                style={[
                  styles.toolChip,
                  {
                    backgroundColor: pinned ? palette.accent : palette.surfaceAlt,
                    borderColor: palette.border
                  }
                ]}
              >
                <Text style={[styles.toolChipText, { color: pinned ? palette.onAccent : palette.text }]}>
                  📌 {pinned ? "Sabitli" : "Sabitle"}
                </Text>
              </TouchableOpacity>
              {!isGuest ? (
                <TouchableOpacity
                  onPress={() => setIsPublic((v) => !v)}
                  style={[
                    styles.toolChip,
                    {
                      backgroundColor: isPublic ? palette.accent : palette.surfaceAlt,
                      borderColor: palette.border
                    }
                  ]}
                >
                  <Text style={[styles.toolChipText, { color: isPublic ? palette.onAccent : palette.text }]}>
                    🌐 {isPublic ? "Kampüste Açık" : "Özel Not"}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : ribbonTab === "draw" ? (
            <>
              <TouchableOpacity
                onPress={() => setSketchOpen(true)}
                style={[styles.toolChip, { backgroundColor: palette.accent, borderColor: palette.accent }]}
              >
                <Text style={[styles.toolChipText, { color: palette.onAccent }]}>
                  ✏️ Kalem & Çizim Tuvalini Aç
                </Text>
              </TouchableOpacity>
              {sketch && sketch.strokes && sketch.strokes.length > 0 ? (
                <TouchableOpacity
                  onPress={() => setSketch(null)}
                  style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: "#ef4444" }]}
                >
                  <Text style={[styles.toolChipText, { color: "#f87171" }]}>🧹 Çizimi Temizle</Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : ribbonTab === "insert" ? (
            <>
              <TouchableOpacity
                onPress={handleCamera}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>📷 Kamera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleGallery}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>🖼️ Galeri</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDoc}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>📄 PDF / Dosya</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLocation}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>📍 Konum</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                onPress={handleRerollWorld}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.accent }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>🎲 Dünyayı Yenile</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onOpenThemeStudio}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.accent }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>🎨 Tema Atölyesi</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowBannerInPage((v) => !v)}
                style={[styles.toolChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
              >
                <Text style={[styles.toolChipText, { color: palette.text }]}>
                  🖼️ {showBannerInPage ? "Başlık Görselini Gizle" : "Başlık Görselini Göster"}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </View>

      {/* Temiz Not Sayfası (OneNote Sayfa Alanı) */}
      <ScrollView contentContainerStyle={styles.pageScroll} showsVerticalScrollIndicator={false}>
        {showBannerInPage ? (
          <View style={[styles.pageBanner, { borderColor: palette.border }]}>
            <WorldLandscape world={world} height={74} />
          </View>
        ) : null}

        {epicDrop ? (
          <View style={[styles.epicBanner, { backgroundColor: epicDrop.info.bg, borderRadius: 14 }]}>
            <Text style={[styles.epicBannerText, { color: epicDrop.info.text }]}>
              {epicDrop.rarityKey === "legendary"
                ? `★ EFSANEVİ CONSEPART! · ${epicDrop.worldName}`
                : epicDrop.rarityKey === "mythic"
                ? `✧ ÇOK NADİR KOZMİK DÜNYA! · ${epicDrop.worldName}`
                : `✦ NADİR DÜNYA! · ${epicDrop.worldName}`}
            </Text>
          </View>
        ) : null}

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder={
            !isGuest && isPublic
              ? "Materyal Başlığı (zorunlu)..."
              : `Başlıksız Not (boşsa: Not ${nextNoteNumber})`
          }
          placeholderTextColor={palette.mutedText}
          style={[styles.pageTitleInput, { color: palette.text, fontFamily }]}
        />

        <Text style={[styles.pageDate, { color: palette.mutedText }]}>{todayDisplay}</Text>

        <View style={styles.metaRow}>
          <TextInput
            value={courseCode}
            onChangeText={setCourseCode}
            placeholder="Ders (BIL101)"
            placeholderTextColor={palette.mutedText}
            style={[
              styles.metaChipInput,
              { backgroundColor: palette.surface, color: palette.accent, borderColor: palette.border }
            ]}
          />
          <TextInput
            value={tagsRaw}
            onChangeText={setTagsRaw}
            placeholder="Etiketler (vize, özet)"
            placeholderTextColor={palette.mutedText}
            style={[
              styles.metaChipInput,
              { flex: 1, backgroundColor: palette.surface, color: palette.text, borderColor: palette.border }
            ]}
          />
        </View>

        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Buraya yazmaya başla... Üst şeritten kalem, resim, belge veya liste ekleyebilirsin."
          placeholderTextColor={palette.mutedText}
          multiline
          textAlignVertical="top"
          style={[
            styles.pageBodyInput,
            {
              backgroundColor: palette.surface,
              color: palette.text,
              borderColor: palette.border,
              fontFamily
            }
          ]}
        />

        {sketch && sketch.strokes && sketch.strokes.length > 0 ? (
          <View style={[styles.previewBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <SketchPreview sketch={sketch} height={190} bgColor={palette.bg} gridColor={palette.border} />
          </View>
        ) : null}

        {localAsset || existingImageUrl ? (
          <View style={[styles.previewBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {(localAsset && localAsset.mimeType?.startsWith("image")) ||
            (existingImageUrl && !attachmentName.toLowerCase().endsWith(".pdf")) ? (
              <Image
                source={{ uri: localAsset ? localAsset.uri : existingImageUrl }}
                style={styles.attImage}
                resizeMode="cover"
              />
            ) : null}
            <Text style={[styles.attName, { color: palette.accent }]}>
              📎 {attachmentName || "Ekli dosya"}
            </Text>
            <TextInput
              value={ocrText}
              onChangeText={setOcrText}
              placeholder="Fotoğraf / PDF arama metni (OCR notu)..."
              placeholderTextColor={palette.mutedText}
              style={[
                styles.metaChipInput,
                { backgroundColor: palette.surfaceAlt, color: palette.text, borderColor: palette.border }
              ]}
            />
          </View>
        ) : null}

        {locationLabel ? (
          <Text style={[styles.locBadge, { color: palette.accent }]}>📍 Konum: {locationLabel}</Text>
        ) : null}

        {isGuest ? (
          <View style={[styles.guestLockBox, { backgroundColor: palette.surface, borderColor: palette.accent }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: palette.text, fontWeight: "700", fontSize: 12 }}>
                🔒 Misafir Modu — Yalnızca Cihazına Kaydedilir
              </Text>
            </View>
            {onRequireAuth ? (
              <MascotButton
                label="Giriş Yap"
                bgColor={palette.accent}
                textColor={palette.onAccent}
                onPress={onRequireAuth}
              />
            ) : null}
          </View>
        ) : null}

        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>⚠️ {errorMsg}</Text>
          </View>
        ) : null}
      </ScrollView>

      <SketchPadModal
        visible={sketchOpen}
        initialSketch={sketch}
        themeMode={themeMode}
        accentColor={palette.accent}
        onClose={() => setSketchOpen(false)}
        onSave={(nextSketch) => setSketch(nextSketch)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pickScroll: { padding: 18, gap: 14, paddingBottom: 36 },
  pickHeading: { fontSize: 22, fontWeight: "800" },
  pickSub: { fontSize: 12, lineHeight: 17 },
  heroCard: { overflow: "hidden", borderWidth: 1 },
  rarityBadge: {
    position: "absolute",
    right: 12,
    top: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  rarityBadgeText: { fontSize: 11, fontWeight: "900" },
  flashOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  epicBanner: { paddingHorizontal: 14, paddingVertical: 8, alignItems: "center" },
  epicBannerText: { fontSize: 12, fontWeight: "900", textAlign: "center" },
  pickCardMeta: { padding: 14, gap: 6 },
  pickWorldTitle: { fontSize: 16, fontWeight: "800" },
  pickWorldSub: { fontSize: 11 },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  heroChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  heroChipText: { fontSize: 12, fontWeight: "700" },
  pickButtons: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10, marginTop: 6 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1
  },
  topBarLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  topBarRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  topPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  rarityMiniPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },

  ribbonWrap: { borderBottomWidth: 1 },
  ribbonTabs: { paddingHorizontal: 12, gap: 16 },
  ribbonTabBtn: { paddingVertical: 8, paddingHorizontal: 4 },
  ribbonTabText: { fontSize: 12, fontWeight: "800" },
  ribbonTools: { paddingHorizontal: 12, paddingBottom: 9, paddingTop: 2, gap: 8 },
  toolChip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  toolChipText: { fontSize: 11, fontWeight: "700" },

  pageScroll: { padding: 16, gap: 10, paddingBottom: 36 },
  pageBanner: { borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  pageTitleInput: { fontSize: 22, fontWeight: "800", paddingVertical: 4 },
  pageDate: { fontSize: 11, textTransform: "capitalize" },
  metaRow: { flexDirection: "row", gap: 8 },
  metaChipInput: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: "700"
  },
  pageBodyInput: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    minHeight: 210,
    fontSize: 14,
    lineHeight: 21
  },
  previewBox: { padding: 10, borderRadius: 18, borderWidth: 1, gap: 8 },
  attImage: { width: "100%", height: 170, borderRadius: 14 },
  attName: { fontSize: 12, fontWeight: "700" },
  locBadge: { fontSize: 12, fontWeight: "700" },
  guestLockBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1
  },
  errorBanner: {
    backgroundColor: "#3b171b",
    borderColor: "#ef4444",
    borderWidth: 1,
    borderRadius: 14,
    padding: 10
  },
  errorBannerText: { color: "#fca5a5", fontSize: 12, fontWeight: "700" }
});
