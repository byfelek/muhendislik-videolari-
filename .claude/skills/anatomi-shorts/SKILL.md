---
name: anatomi-shorts
description: House style for the channel's anatomy / medical-procedure YouTube Shorts (kanal-2-anatomi). Use whenever the user asks for an anatomy, medical-procedure or "how the body works" Short, e.g. "/anatomi-shorts <topic>". Fixes the format (1080x1920, 60 fps, 21-24 s), the side cross-section look, the colour palette, the word-highlight captions, the edge-tts en-US-AndrewNeural voiceover, frame-synced Foley and the final .mp4 location.
---

# Anatomi Shorts — channel house style

Bu beceri `muhendislik-shorts` ile aynı üretim hattını kullanır (HyperFrames + Three.js, edge-tts,
sentezlenmiş Foley, FFmpeg son geçiş). Aşağıdaki kurallar **hepsi bağlayıcıdır**. Bir kural
karşılanamıyorsa (araç hatası, engelli host) sessizce başka bir şeye geçme; hatayı olduğu gibi raporla.

## 1. Format ve çıktı

- 1080x1920 (9:16), **60 fps**, H.264 (`libx264`, `yuv420p`, `-crf 18`, `-preset slow`), AAC 48 kHz 192 kbps, `-movflags +faststart`.
- **Süre 21–24 sn** (YouTube Shorts < 60 sn). Süre = dış ses süresi + başlangıç boşluğu + 0,5 sn kuyruk.
- Proje klasörü: `kanal-2-anatomi/<konu>/`. Teslim dosyası: `kanal-2-anatomi/<konu>/final.mp4`
  (animasyon + ses + Foley/ambiyans miksi + yakılmış alt yazı tek dosyada).
- Doğrulama: `ffprobe` ile 1080x1920, `r_frame_rate=60/1`, ses akışı var, süre 21–24 sn.

## 2. Renk paleti

| Öğe | Renk |
|---|---|
| Arka plan (klinik, koyu) | `#03060C` → `#0B1628` gradyan, hafif vinyet, soluk mavi ızgara |
| Vurgu / etiket / ses dalgası | `#38BDF8` (parlak mavi) |
| Yumuşak doku, kulak kanalı, kepçe | mercan-pembe `#FF8672` / `#FF9FA6` (katmanlı, yarı saydam) |
| Kemik (kemikçikler, labirent) | sıcak fildişi `#F3E4C6` |
| İşitme sinirleri / sinyal | altın `#FFC933` (parlayan akış `#FFF3B0`) |
| Kılcal damarlar | yakut `#C00F30` ve safir `#1A3FD0` |
| Kulak kiri / patolojik doku | koyu kehribar `#7B3F06` → `#A85C0F` |
| Eldiven | mavi nitril `#2A7DE8` |
| Stres / tehlike | kırmızı `#FF2A2A` |

## 3. Alt yazı stili (hiçbir konuda değişmez)

- Orta-alt bölge (blok merkezi y ≈ 1300–1450 px), kalın beyaz sans-serif (Inter / Montserrat, ağırlık 800–900), ~64–76 px, grup başına 2–3 kelime, en çok 2 satır.
- Konuşulan kelime **`#38BDF8`**'e döner (hafif ölçek 1.0 → 1.08), diğerleri beyaz.
- Arkada `rgba(0,0,0,0.55)` yumuşak okunabilirlik şeridi, yuvarlak köşe, hafif metin gölgesi.
- Kelime zamanları edge-tts `WordBoundary` olaylarından gelir; tahmin edilmez. Cümle sonlarında grup kırılır.
- Shorts güvenli bölgesi: üst ~220 px, alt ~380 px ve sağ ~140 px kullanılmaz (etiketler dahil).
- Zorunlu feragat satırı: son 1,5 sn'de **"Educational 3D animation — not medical advice."** (alt yazı bloğunun altında, okunaklı şeritle).

## 4. Dış ses

- Yalnızca `edge-tts`, ses **`en-US-AndrewNeural`**. Başka motor/ses yok.
- Metin İngilizce, kısa cümleler; kelime sayısı istenen sayıya tam uymalı. Hız, videoyu 21–24 sn'ye oturtacak şekilde ayarlanır (örn. `-7%`).
- Sandbox'ta `CERTIFICATE_VERIFY_FAILED` olursa `certifi.where`'i proxy CA paketine yönlendir (doğrulamayı kapatma).
- Ses bittikten sonra video 0,5 sn daha sürüp kapanır.

## 5. Foley ve karışım

- Ekrandaki her fiziksel olayın (temas, emme, kırılma, pamuk sürtünmesi, "pop", kemikçik titreşimi, sinyal akışı) kendi sesi vardır ve **kare hizasında** yerleştirilir; cue listesi animasyon zaman çizelgesinden çıkarılır, kulakla değil.
- Sentez deterministik (sabit tohum); CC0 kaynak kullanılırsa `assets/sfx/CREDITS.txt` içine kaynak ve lisans yazılır.
- Ambiyans: koyu klinik stüdyo oda tonu. Ses her zaman kazanır (sidechain ducking), hedef −14 LUFS, true peak ≤ −1,5 dBTP.

---

## Görsel Kalite ve Kamera Kuralları (Zack D. Films Standardı)

### 1. Yandan kesit (side cross-section) kuralı

- **Asla** karanlık bir boru/tünel içinden (POV) çekim yapma. İzleyicinin müdahaleyi tek bakışta anlaması için sahneyi daima **yandan kesit** olarak kur; dış organ/vücut silüeti ile iç anatomi **aynı kadrajda** görünür.
- İlk 1,5 sn'de baş/vücut silüeti ve dış organ net görünür; izleyici yazısız bile neye baktığını anlar. Sonra kamera yörüngesiyle kesit görünümüne geçilir.
- Kesit sınırlarında **sert dikdörtgen kutu veya keskin çerçeve bırakma**. Doku kesit yüzeyleri (levha/plane) kenarlarında alfa maskesiyle yumuşakça kaybolur ve koyu klinik arka plana entegre olur. Kesit düzlemi kenarları kadraj içinde okunur bir çizgi olarak kalmamalıdır.
- Kamera dolly/pan/zoom ile ilerler (`power2/3.inOut`, 0.8–1.5 sn); kesit düzlemi bozulmaz, sert kesme yoktur. En az bir anda tüm ilgili yapılar tek geniş kadrajda yan yana görünür.

### 2. Gerçekçi cerrah eli ve müdahale

- Mavi nitril eldivenli cerrah eli **kopuk geometrik parçalar halinde değil, birleşik ve anatomik parmak formunda** modellenir: avuç içi, birbirine temas eden kalın parmaklar (eklem/boğum şişlikleri), başparmak tabanı, bilek ve manşet tek bir bütün olarak okunur. Parmaklar alet sapını gerçekten kavrar (güç/kalem tutuşu); aralarında "tarak" gibi boşluk kalmaz.
- Tıbbi aletler (vakum, lazer, stent, implant) dokuya temas ettiği anda **fiziksel tepki** üretir: esneme/uzama ve boyun oluşumu, çekilme, titreşim veya ışık parlaması. Alet "havada duran boru" gibi görünmez; temas, çekiş ve kopma anı ayrı ayrı animasyonlanır.
- Alet ve el, dokuyla kesişmez; temas noktasında küçük bir ışık/parıltı ve uygun Foley zorunludur.

### 3. Sinematik ışık, doku ve derinlik (Three.js / WebGL — en üst seviye)

- Tüm dokularda (kemik, kas, damar, sinir, eldiven) **`MeshPhysicalMaterial`** kullan; ıslak doku parlaklığı için `clearcoat`/`clearcoatRoughness`, deri ve mukoza için `sheen`. Organik yüzey dokusu için **prosedürel bump/normal map** (canvas veya vertex gürültüsü, deterministik tohumlu) uygula; düz plastik görünüm kabul edilmez.
- **Üç noktalı sinematik ışık** (key + rim + fill), yumuşak gölgeler (`renderer.shadowMap.enabled = true`, `PCFSoftShadowMap`), `ACESFilmicToneMapping` ve **PMREM ortam yansıması** (`PMREMGenerator` ile üretilmiş environment map, `scene.environment`).
- Arka plandaki ikincil organlara hafif **derinlik bulanıklığı (bokeh/DOF)**; altın sinirlere ve aktif müdahale noktalarına (alet ucu, kırmızı stres halkası, sinyal akışı) hafif **ışık taşması (`UnrealBloomPass`)** uygula. Üç efekt de seekable/deterministik olmalı (kare başına `composer.render()`, zamana bağlı rastgelelik yok).
- Basit silindir/halka yerine anatomik form kullan: kemikçikler gerçek kemik formunda, kanal katmanlı yumuşak doku, kılcal damarlar ince organik dallanma (taper'lı, dallı), sinirler lif demeti.
- Yazılım GL'de render süresini ölç: ağır efektler yüzünden kare başına süre kabul edilemezse (60 fps × 22 sn için toplam > ~25 dk) efekt kalitesini düşürmeden önce kullanıcıya bildir.

## Teslimden önce kontrol listesi

- [ ] 1080x1920, 60 fps, 21–24 sn, H.264 + AAC, `kanal-2-anatomi/<konu>/final.mp4`
- [ ] Yandan kesit, tünel/POV yok, kesit kenarlarında sert kutu yok
- [ ] İlk 1,5 sn'de dış organ + silüet net
- [ ] El birleşik ve anatomik; alet teması fiziksel tepki veriyor
- [ ] `MeshPhysicalMaterial` + bump, 3 noktalı ışık, PCFSoft gölge, ACES, PMREM, bloom, DOF
- [ ] Alt yazı: beyaz, aktif kelime `#38BDF8`, orta-alt, güvenli bölgede; feragat satırı son 1,5 sn
- [ ] Ses `en-US-AndrewNeural`, kelime sayısı tam, Foley kare hizalı, −14 LUFS
