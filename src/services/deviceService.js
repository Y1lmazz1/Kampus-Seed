import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

export async function takePhotoWithCamera() {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    throw new Error("Tahta veya not fotoğrafı çekmek için kamera izni gerekli.");
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ["images"],
    quality: 0.8
  });
  if (result.canceled || !result.assets || result.assets.length === 0) return null;
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.fileName || `kamera_${Date.now()}.jpg`,
    mimeType: asset.mimeType || "image/jpeg",
    kind: "camera"
  };
}

export async function pickImageFromGallery() {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    throw new Error("Galeriden görsel seçmek için galeri izni gerekli.");
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.82
  });
  if (result.canceled || !result.assets || result.assets.length === 0) return null;
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.fileName || `galeri_${Date.now()}.jpg`,
    mimeType: asset.mimeType || "image/jpeg",
    kind: "gallery"
  };
}

export async function pickDocumentFile() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/pdf", "image/*"],
    copyToCacheDirectory: true
  });
  if (result.canceled || !result.assets || result.assets.length === 0) return null;
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.name || `dosya_${Date.now()}`,
    mimeType: asset.mimeType || "application/pdf",
    kind: "document"
  };
}

export async function captureCampusLocation() {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) {
    throw new Error("Kampüs konumu eklemek için konum izni gerekli.");
  }
  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced
  });
  let label = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
  try {
    const geo = await Location.reverseGeocodeAsync({
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude
    });
    if (geo && geo.length > 0) {
      const place = geo[0];
      const parts = [place.name, place.street, place.district, place.city].filter(Boolean);
      if (parts.length > 0) label = parts.slice(0, 2).join(", ");
    }
  } catch {
    // Koordinat etiketi yeterli
  }
  return {
    label,
    lat: pos.coords.latitude,
    lng: pos.coords.longitude
  };
}
