# Kampüs Seed
**Yılmaz Arslantürk · Mobil & Web Ders Materyali ve Not Paylaşım Uygulaması**

Her notun yalnızca düz metin değil; yazarının ve notun seed'inden deterministik olarak üretilen kendine özgü bir **renk paleti, biyomu, animasyonlu 4 katmanlı maskotu ve nadirlik derecesine** sahip olduğu bir kampüs not/ders materyali paylaşım uygulaması.

![Kampüs Seed Profil ve Dünya Atlası](docs/screenshots/06-profil-atlas-ve-palet.png)

---

## Amaç ve Problem

Klasik not uygulamalarında tüm notlar birbirinin aynısıdır; kampüs içi ders notu paylaşımı ise dağınık sohbet gruplarında kaybolur. **Kampüs Seed** iki temel ihtiyacı tek yapıda birleştirir:

1. **Kampüs İçi Yapılandırılmış Paylaşım:** Ders kodu (`BIL101`, `MAT102`...), etiket, konum, fotoğraf/PDF eki ve kalem çizimiyle not oluşturma; Supabase Auth ve RLS kurallarıyla güvenli paylaşım ve etkileşim tabanlı **Liderlik Kürsüsü**.
2. **Prosedürel Kimlik ve Toplanabilir Dünyalar:** Kullanıcının ve notun seed'inden üretilen binlerce farklı tema kombinasyonu, canlı SVG maskotlar ve **%0.5 (`200'de 1`)** olasılıkla düşen **Efsanevi `ConseptArt`** temaları.

---

## Nasıl Kullanılır?

### 1. Giriş ve Güvenlik Şefi Maskotu
- E-posta veya ad yazıldıkça giriş ekranının renkleri, yazı tipi ve dünyası canlı olarak şekillenir.
- Şifre alanına odaklanıldığında katmanlı SVG **Güvenlik Şefi Maskotu** (`SecurityMascot`) gözlerini kapatıp şapkasını öne eğerek **gizlilik moduna** geçer.
- Kayıt olmadan da **Misafir Modu** ile kendi cihazına yerel not ve çizim kaydedilebilir; kampüsle paylaşmak, beğenmek veya kaydetmek için giriş yapmak gerekir.

![Giriş Ekranı ve Güvenlik Şefi Maskotu](docs/screenshots/01-giris-guvenlik-maskotu.png)

### 2. İki Aşamalı Not Oluşturma (`+`)
1. **Tema & Dünya Seçimi:** `+` butonuna basıldığında önce **`Not Temanı Seç`** ekranı açılır. `🎲 Dünyayı Yenile` ile rastgele dünya aranır veya `🎨 Tema Atölyesi` üzerinden özel/paket tema seçilir. Nadir bir dünya düştüğünde flaş efekti ve epik bildirim şeridi görünür.
2. **OneNote Tarzı Üst Şeritli Çalışma Alanı:** `"Bu Temayla Notun İçine Gir →"` ile not sayfasına geçilir. Üst şeritteki **`Giriş`**, **`Çiz`** (tek tıkla tam ekran kalem/fosforlu/silgi tuvali), **`Ekle`** (kamera, galeri, PDF/dosya, GPS konum) ve **`Görünüm`** sekmeleriyle içerik üretilir. Kişisel notlarda başlık boş bırakılırsa otomatik `Not 1, Not 2...` atanır; kampüs paylaşımında başlık zorunludur.

| Nadir Dünya Düşüşü | OneNote Tarzı Üst Şeritli Not | Kalem & El Yazısı Tuvali |
| :---: | :---: | :---: |
| ![Nadir Dünya Düşüşü](docs/screenshots/02-nadir-dunya-dususu.png) | ![Üst Şeritli Not Alanı](docs/screenshots/03-onenote-seritli-not.png) | ![Kalem Tuvali](docs/screenshots/04-kalem-cizim-tuvali.png) |

### 3. Keşfet, Defterim, Liderlik Kürsüsü ve Profil
- **Keşfet:** Ders kodu, etiket ve OCR ek metni üzerinden anlık arama; kavisli dalga geçişli kartlar; okuma ekranında başlık/kontrol listesi/kod bloğu Markdown desteği ve tek tıkla **`.md` dışa aktarma**.
- **Defterim:** `Notlarım` ve `Kayıtlı` sekmeleriyle ders kodlarına göre otomatik klasörleme (`📁 Tüm Dersler`, `📂 BIL101`...).
- **Liderlik Kürsüsü:** Paylaşılan not (`10 p`), beğeni (`3 p`), kayıt (`5 p`) ve ek/konum (`4 p`) puanlarına göre **3 basamaklı Madalya Kürsüsü** (`🥇`, `🥈`, `🥉`) ve konuma özel animasyonlu maskotlar.
- **Profil & Dünya Atlası:** Sağ üst köşede **Tema Mağazası** ve **Giriş/Çıkış**; profil kartı altında 16 biyomluk **Dünya Atlası** ve koyu/açık mod ayarları.

![Defterim ve Ders Klasörleri](docs/screenshots/05-defterim-ve-klasorler.png)

---

## Tema Çeşitliliği ve Nadirlik Sistemi

Temalar kullanıcı/yazar seed'i (`author_seed`) ve not seed'i (`note_seed`) üzerinden deterministik olarak üretilir; böylece aynı notu açan herkes yazarın dünyasını birebir aynı görür:

| Katman | Çeşit | Detaylar |
| :--- | :---: | :--- |
| **Biyomlar (`LAND_TYPES`)** | **16** | `mountains`, `hills`, `city`, `waves`, `forest`, `planets`, `dunes`, `crystals`, `islands`, `ruins`, `canyon`, `reef`, `observatory`, `lighthouse`, `volcano`, `sakura` |
| **Özel Dünyalar (`SPECIAL_WORLDS`)** | **6** | `eclipse`, `aurora`, `bloodmoon`, `biolum` (**✦ Nadir**) · `cosmos`, `prism` (**✧ Çok Nadir**) |
| **ConseptArt Paketleri (`THEME_PACKS`)** | **6** | `tarot`, `sports`, `cars`, `campus`, `cyber`, `botanical` (**★ Efsanevi**, rastgele düşme şansı **%0.5**) |
| **Maskot Aktiviteleri** | **12** | `reading`, `painting`, `singing`, `stargazing`, `coding`, `waving`, `coffee`, `camera`, `gardening`, `magic`, `skate`, `writing` |
| **Maskot Pozları & Animasyonları** | **10** | `jumping`, `rolling`, `lounging`, `floating`, `peeking`, `dancing`, `spinning`, `stretching`, `celebrating`, `sprinting` |
| **Maskot Aksesuarları** | **12** | `none`, `glasses`, `band`, `goggles`, `visor`, `wizard`, `crown`, `headphones`, `beret`, `scarf`, `halo`, `grad_cap` |
| **Şekil & Parçacık & Tipografi** | **8 × 6 × 3** | 8 glif ailesi, 6 parçacık hareketi (`rise`, `fall`, `drift`, `blink`, `sway`, `orbit`), 3 yazı tipi |

### Nadirlik Kademeleri

| Kademe | Rozet | Güç (HP) | Olasılık / Kaynak |
| :--- | :--- | :---: | :--- |
| **Yaygın** | `● Yaygın` | `120` | Standart dünya üretimi |
| **Sıradışı** | `◆ Sıradışı` | `260` | ~%22 ikincil dünya varyasyonu |
| **Nadir** | `✦ Nadir` | `480` | Özel atmosferik dünyalar (`eclipse`, `aurora`, `bloodmoon`, `biolum`) |
| **Çok Nadir** | `✧ Çok Nadir` | `720` | Kozmik ve prizma dünyaları (`cosmos`, `prism`) |
| **Efsanevi** | `★ Efsanevi` | `999` | **%0.5 (200'de 1)** şans veya Tema Atölyesi `ConseptArt` paketleri |

---

## Kullanılan Teknolojiler ve Mimari

- **Mobil & Web Arayüz:** React Native (`0.76.9`), Expo SDK 52 (`expo-image-picker`, `expo-location`, `expo-document-picker`, `react-native-svg`, `@react-native-async-storage/async-storage`)
- **Backend & Güvenlik (Supabase):**
  - E-posta/Şifre tabanlı **Supabase Auth** ve kullanıcıya özel `profiles` / `notes` / `bookmarks` tabloları (**RLS** aktif).
  - Gizli (`private`) `materials` depolama bucket'ı; `auth.uid()` klasör izolasyonu ve **1 saatlik imzalı URL** (`createSignedUrl`) ile dosya erişimi.
  - Kullanıcı ID'sine göre izole edilmiş çevrimdışı önbellek ve çıkışta otomatik önbellek temizliği.
- **Uygulama Paleti:** `#2b4847`, `#395750`, `#587165`, `#859e87`, `#c6d9b7` (açık mod uyumlu).

---

## Yeniden Üretme ve Çalıştırma

Windows PowerShell, Node.js (18+) ve Android APK derlemesi için JDK 17 + Android SDK.

### 1. Kurulum ve Web / Geliştirme Sunucusu
```powershell
npm install
npm run web
```
`.env` dosyasına Supabase bilgilerini ekleyin:
```env
EXPO_PUBLIC_SUPABASE_URL=https://PROJE_ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_KEY
```
Ardından [supabase/schema.sql](supabase/schema.sql) dosyasını **Supabase Dashboard > SQL Editor** içinde çalıştırın.

### 2. Yerel Android Release APK Derlemesi
```powershell
npx expo prebuild --platform android --clean
cd android
.\gradlew.bat assembleRelease --no-daemon
```
Derlenen APK dosyası `android/app/build/outputs/apk/release/app-release.apk` konumunda üretilir.
