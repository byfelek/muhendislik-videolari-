# Video standardı (her yeni videoda aynen uygula, bozma)

1. **Format:** 9:16 dikey, 1080×1920, 30 fps, MP4 (H.264 + AAC).
2. **Görsel:** koyu lacivert/siyah arka plan (#02040a → #0c1830 radyal), üzerinde Three.js ile
   3D teknik kesit (cross-section / cutaway) animasyonu ve leader çizgili teknik etiket kutucukları
   (JetBrains Mono, #38BDF8 çerçeve).
3. **Alt yazı:** ekranın ortasında (y ≈ 1046–1242, Shorts güvenli alanı içinde) kalın beyaz
   Inter 900 yazı; o an okunan kelime parlak mavi **#38BDF8** renkte, glow ile parlar.
4. **Dış ses:** ücretsiz `edge-tts`, ses **en-US-AndrewNeural**; kelime zamanlamaları
   (WordBoundary) alt yazı senkronu için kullanılır ve ses videoya gömülür.
5. **Teslim:** `out/<konu>.mp4` hazır video dosyası (sadece kod/HTML değil).

## Yeni video nasıl üretilir

Şablon proje: `quantum-cooling/` (HyperFrames). Kopyala, sonra:

```bash
cp -r quantum-cooling yeni-konu && cd yeni-konu
# 1) metni yaz
echo "Okunacak metin..." > assets/voice/script.txt
# 2) sesi + kelime zamanlarını üret (edge-tts, en-US-AndrewNeural)
python3 tools/vo_edge.py +5%
# 3) alt yazıları üret (argüman: video süresi, sn)
python3 tools/caps.py 20
# 4) compositions/stage.html (3D kesit) ve compositions/labels.html (başlıklar) konuya göre düzenle
# 5) kontrol + render
node ../.claude/skills/hyperframes/scripts/plugin-cli.mjs check
node ../.claude/skills/hyperframes/scripts/plugin-cli.mjs render -o ../out/yeni_konu.mp4 --quality delivery
```

`index.html` içindeki `<audio id="vo">` süresini yeni `vo.mp3` süresine göre güncelle.
