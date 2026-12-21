# METEBLOCK — Yayınlama, Reklam & Banka Hesabı Bağlama Rehberi

Bu rehber, **METEBLOCK** oyununu hem **Google Play Store** hem de **Apple App Store** üzerinde yayına almanız ve **reklam (AdMob) + oyun içi satın alma (IAP)** gelirlerini doğrudan **kendi banka hesabınıza** bağlamanız için gereken tüm adımları sırayla anlatır.

> **Güvenlik Hatırlatması:** Banka IBAN/SWIFT bilgilerinizi, kimlik belgelerinizi ve ödeme şifrelerinizi hiçbir zaman üçüncü kişilerle veya sohbet pencerelerinde paylaşmayın. Tüm banka bağlantıları doğrudan Google ve Apple'ın resmi ödeme panellerinden yalnızca sizin tarafınızdan yapılır.

---

## Adım 1: GitHub Pages ile Ücretsiz Gizlilik Politikası ve `app-ads.txt` Yayını
Hem Google Play, hem Apple App Store hem de Google AdMob; uygulamanız için herkese açık bir **Gizlilik Politikası URL'si** ve AdMob doğrulaması için bir **`app-ads.txt`** dosyası ister. Bunların tamamı `docs/` klasöründe hazır!

1. GitHub deponuzda **Settings → Pages** bölümüne gidin.
2. **Source** seçeneğini **GitHub Actions** olarak seçin (`.github/workflows/deploy-pages.yml` zaten hazır).
3. Yayınlandıktan sonra adresleriniz şu şekilde aktif olur:
   - Gizlilik Politikası: `https://alparslanerdal-design.github.io/meteblock-mobile-game/privacy-policy.html`
   - AdMob doğrulama: `https://alparslanerdal-design.github.io/meteblock-mobile-game/app-ads.txt`

---

## Adım 2: Google AdMob Kurulumu ve Banka Hesabı Bağlama (Reklam Gelirleri)
Oyununuzda en yüksek gelir (eCPM) getiren 3 reklam formatı entegre edilmiştir:
- **Ödüllü Video (Rewarded Video):** En çok kazandıran format! (Oyuna devam etme / Revive, ücretsiz güçlendirici, 2× günlük ödül, ücretsiz tema açma)
- **Geçiş Reklamı (Interstitial):** Oyunlar arası akıllı 90 sn bekleme süreli tam ekran reklam
- **Alt Banner (Adaptive Banner):** Ekranın altında güvenli alanda sabit reklam

### 2.1. AdMob Hesabı ve Reklam Birimleri
1. [https://admob.google.com](https://admob.google.com) adresinden Google hesabınızla AdMob hesabı açın.
2. **Uygulamalar → Uygulama Ekle** diyerek **Android** ve **iOS** için 2 uygulama kaydı oluşturun.
3. Her iki platform için şu 3 reklam birimini oluşturun ve Kimlikleri (Ad Unit ID) not alın:
   - **Banner**
   - **Geçiş Reklamı (Interstitial)**
   - **Ödüllü (Rewarded)**
4. AdMob sol menüden **Ayarlar → Hesap Bilgileri** kısmından **Yayıncı Kimliğinizi (`pub-xxxxxxxxxxxxxxxx`)** kopyalayın ve projedeki `docs/app-ads.txt` dosyasına yapıştırıp GitHub'a gönderin.

### 2.2. AdMob Reklam Gelirlerini Banka Hesabınıza Bağlama
1. AdMob sol menüden **Ödemeler → Ödeme Bilgileri** bölümüne girin.
2. **Ödeme Yöntemi Ekle** diyerek kendi adınıza kayıtlı **Banka Hesabınızı (IBAN / SWIFT)** ekleyin.
3. Google, hesabınızı doğrulamak için 2-5 iş günü içinde hesabınıza küçük bir test tutarı yatırır; bu tutarı panele girerek bankayı onaylayın.
4. **Vergi Bilgileri Yönetimi** kısmından ABD vergi formunu (**W-8BEN** — bireysel yabancı geliştirici) doldurun (Türkiye/Özbekistan vergi anlaşması sayesinde kesinti oranı düşer).
5. Geliriniz ödeme eşiğine (genellikle $100 / ₺200) ulaştığında her ayın 21-26'sı arasında doğrudan banka hesabınıza yatar.

---

## Adım 3: Oyun İçi Satın Alma (IAP) Gelirleri — Google Play, Apple & RevenueCat
Oyunda 5 ürün tanımlıdır:
- `meteblock_starter_pack` — Süper Başlangıç Paketi (Reklamsız + 500 Altın + 5×3 Güçlendirici)
- `meteblock_remove_ads` — Reklamları Kaldır (Tek seferlik)
- `meteblock_coins_500`, `meteblock_coins_1500`, `meteblock_coins_5000` — Altın Paketleri

1. **Google Play Console ($25 tek seferlik):** [https://play.google.com/console](https://play.google.com/console) üzerinden geliştirici hesabı açın.
   - **Kurulum → Ödeme Profili** bölümünden **Satıcı (Merchant) Hesabınızı** oluşturup kendi **banka hesabınızı (IBAN/SWIFT)** bağlayın.
   - **Para Kazanma → Uygulama İçi Ürünler** kısmından yukarıdaki 5 Ürün Kimliğini (Product ID) birebir aynı isimlerle oluşturun.
2. **Apple Developer Program ($99/yıl):** [https://developer.apple.com](https://developer.apple.com) üzerinden geliştirici hesabı açın.
   - [https://appstoreconnect.apple.com](https://appstoreconnect.apple.com) → **Business (Agreements, Tax, and Banking)** bölümünden **Paid Apps Agreement** sözleşmesini onaylayıp **Banka Hesabınızı** ve vergi formunuzu ekleyin.
   - Uygulamanızın altında **In-App Purchases** sekmesinden aynı 5 Ürün Kimliğini oluşturun.
3. **RevenueCat (Ücretsiz başlangıç — Aylık $2.500 gelire kadar $0):**
   - [https://app.revenuecat.com](https://app.revenuecat.com) üzerinde ücretsiz proje açın, Google Play & App Store Connect hesaplarınızı bağlayın ve aldığınız `goog_...` ile `appl_...` Public SDK Key'lerini kopyalayın.

---

## Adım 4: Canlı Reklam & Satın Alma Kimliklerini Oyuna Girme
1. GitHub deponuzda **Settings → Secrets and variables → Actions → New repository secret** kısmına şu 9 anahtarı ekleyin:
   - `VITE_USE_LIVE_ADS` = `true`
   - `VITE_ADMOB_ANDROID_BANNER`, `VITE_ADMOB_ANDROID_INTERSTITIAL`, `VITE_ADMOB_ANDROID_REWARDED`
   - `VITE_ADMOB_IOS_BANNER`, `VITE_ADMOB_IOS_INTERSTITIAL`, `VITE_ADMOB_IOS_REWARDED`
   - `VITE_REVENUECAT_ANDROID_KEY`, `VITE_REVENUECAT_IOS_KEY`
   - `VITE_PRIVACY_POLICY_URL`
2. Ayrıca Android ve iOS native dosyalarına AdMob **App ID**'nizi (`ca-app-pub-XXXX~YYYY`) ekleyin:
   - Android: `android/app/src/main/AndroidManifest.xml` içindeki `com.google.android.gms.ads.APPLICATION_ID` değeri
   - iOS: `ios/App/App/Info.plist` içindeki `GADApplicationIdentifier` değeri

---

## Adım 5: Android `.aab` ve iOS `.ipa` Derleme (Mac Bilgisayar Gerekmez!)
- **Android (Google Play):** GitHub'a kod gönderdiğinizde `.github/workflows/build-android.yml` otomatik olarak hem test için **`app-debug.apk`** hem de Google Play'e yükleyeceğiniz **`app-release.aab`** dosyasını üretir (**GitHub → Actions → Artifacts** kısmından indirin).
  - *Not:* Google Play yeni kişisel geliştirici hesaplarında yayına almadan önce **14 gün boyunca 12 test kullanıcısı** ile kapalı test (Closed Testing) şartı arar; arkadaşlarınızı test listesine ekleyerek bu adımı kolayca geçebilirsiniz.
- **iOS (Apple App Store — Mac olmadan):** [https://codemagic.io](https://codemagic.io) sitesine GitHub hesabınızla ücretsiz üye olun (ayda 500 dakika ücretsiz macOS derleme verir). Projedeki hazır `codemagic.yaml` dosyası sayesinde tek tıkla imzalı **`.ipa`** üretip doğrudan **App Store Connect / TestFlight**'a gönderir!
