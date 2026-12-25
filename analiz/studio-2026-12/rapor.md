# Retention raporu (Studio ekran görüntüsü)

**Video adı ekran görüntüsünde yok.** Süre ~0:22; hem `tmj-jaw-lock-release` (22,27 s) hem
`gyratory-rock-crusher` (22,93 s) uyuyor, bu yüzden ikisiyle de eşleştirildi.
Eğri görüntüden sayıya çevrildi (`retention.csv`): yaklaşık ±2 puan, ±0,2 s.

## Genel sayılar
- İzlemeye devam eden %29,2, **izlemeden geçen %70,8**
- Ortalama görüntüleme 0:13 (%59)

## Eğri
| Aralık | Tutma | Kayıp |
|---|---|---|
| 0–3 s | %131 → %111 | 20 puan (başlangıcın %15'i) |
| **4–5 s** | %107 → %88 | **19 puan, en sert saniye** |
| 5–6 s | %88 → %75 | 13 puan |
| 6–9 s | %75 → %55 | 20 puan |
| 9–21 s | %55 → %32 | yavaş erime |
| 21–22 s | %32 → %19 | son saniye |

%100 üstü, döngüde tekrar izlemeden gelir.

## O anda ne var (sebepler çıkarımdır, ölçüm değil)

| | TMJ ise | Kırıcı ise |
|---|---|---|
| 4–6 s söz | "out of place. Instead of cushioning" | "turns them into gravel in seconds. Without" |
| 4–6 s görüntü | Kamera yakından tüm kafaya çekiliyor; siyah boş zemin, bilgi kutuları | Ekranın üstünü kaplayan bilgi kartı; sonra uzak plana çekilme |

Ortak desen: kanca bitiyor, ekran açıklama moduna geçiyor (uzaklaşma ve/veya kutu), ikinci cümle
yeni bir merak yerine arka plan bilgisiyle başlıyor.

İlk kare: ikisi de uzak/orta plan ve 0.0'da alt yazı yok. %70,8 geçme oranının olası sebebi budur,
ancak eğri bunu tek başına göstermez.

## Ek: "Why Jet Engine Blades Don't Melt at 3,000°F" (jet-turbine-cooling)

Kullanıcıya göre bu videonun istatistikleri grafikle hemen hemen aynı (kendi grafiği görülmedi).
Video `claude/relaxed-pasteur-lzclxi` dalında; yeni kurallardan önce, Three.js ile üretilmiş.

- **Ses 3,3 s'de başlıyor** (final.mp4 ile vo.mp3 karşılaştırmasından ölçüldü). 0.0'da kapalı gri
  gövde, sonra "1,700 °C" başlık kartı.
- 4–6 s (en sert düşüş, ~33 puan): "a jet engine burns hotter than the melting"; kamera neredeyse
  sabit, "COMBUSTION FLAME" kutusu.
- Başlıktaki sorunun karşılığı ("Yet they never melt") ancak ~8,7 s'de geliyor.
- 55 kelime (kural 72–78). "Never melt" abartılı: soğutma bozulursa kanatçık hasar görür.

### Yeniden üretim için taslak metin (73 kelime)

This jet engine blade should be melting. It isn't. The gas hitting it can be hotter than the
melting point of its metal. So what saves it? Air. Cooler air, bled from the compressor, flows
through tiny channels inside the blade. Then it escapes through small holes and spreads a thin
film over the surface. A ceramic coating adds another heat barrier. Block those holes, and the
blade can quickly overheat and fail.
