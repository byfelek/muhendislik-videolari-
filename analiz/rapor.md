# Retention analizi

## Sonuç: veri yok, retention kuralı eklenmedi

`kanal1.csv` (mühendislik) ve `kanal2.csv` (anatomi) birer **içerik tablosu** dışa aktarımı.
İkisinde de yalnızca "Toplam" satırı var ve görüntüleme, izlenme süresi, abone, gösterim,
tıklama oranı **0**. Zaman içinde izleyici tutma eğrisi yok. Bu yüzden ilk 3 saniye kaçış oranı
ve en sert düşüş saniyesi **hesaplanamaz**; skill dosyalarındaki retention kuralları değişmedi.

## Kare incelemesi (retention verisi değil, mevcut kurallarla karşılaştırma)

İki video da SKILL.md'deki 0. bölüm kurallarından **önce** üretildi. İncelenen kareler:
0.0, 0.5, 2.0, 3.0, 9.0, 15.0 s.

### gyratory-rock-crusher
- 0–3 s: "This massive gyratory crusher swallows entire truckloads"
- 0.0 s tüm makine ve kamyon uzaktan görünüyor (0.1'e aykırı).
- Çizgili bilgi kutuları var (0.5'e aykırı); alt yazıda kontur yerine koyu şerit var.

### tmj-jaw-lock-release
- 0–3 s: "A locked jaw happens when the small cartilage disc inside your"
- 0.0 s makro değil: eklem karenin küçük bir bölümü; 0.0 ile 0.5 arasında belirgin hareket yok (0.1).
- İğneler ve eller ilk 3 saniyede yok.
- Çizgili bilgi kutuları var (0.5); alt yazıda koyu şerit var.
- Tıbbi not: "suctions the disc back onto the bone" yanıltıcı. Artrosentez eklemi yıkar ve ağız
  açıklığını iyileştirebilir, ama genellikle diski yerine geri oturtmaz.

Bunların izleyici kaçırdığı **ölçülmedi**. Kurallar zaten 0. bölümde olduğu için yeniden eklenmedi.

## Gerekli dosya

Video başına: Studio → video → Analiz → Etkileşim → izleyici tutma grafiği → dışa aktar,
`analiz/<video-adı>/retention.csv` olarak kaydet. Grafiğin ekran görüntüsü de yaklaşık analiz için yeter.
