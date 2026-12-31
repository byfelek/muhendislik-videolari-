# Kanal kuralları

- Tıbbi videolarda komuttaki (dış ses metni veya sahne akışı) bilgi tıbben yanlış ya da yanıltıcıysa
  sormadan kendin düzelt: metni ve animasyonu birlikte güncelle, videoyu üret, sonunda neyi
  değiştirdiğini kısaca yaz. Bu kural "metni birebir kullan" talimatından da önce gelir.
- `analiz/` altında raporu (`rapor.md`) olmayan ya da rapordan yeni bir `retention.csv` görürsen,
  videonun kanalına ait Shorts skill'indeki "Retention feedback loop" adımlarını uygula.
- Yeni video konusu seçmeden önce `KONULAR.md`'ye bak; listedeki konuyu tekrar yapma. Video bitince
  konuyu listeye ekle. `claude/*` dalında kalan işi yeni sohbet görmez: kalıcı olması için `main`'e
  alınması gerekir, bunu kullanıcıya söyle.
- Yeni video `kanal-1-muhendislik/<video-adi>/` veya `kanal-2-anatomi/<video-adi>/` altında durur,
  final dosyası `final.mp4`. Bir kanalın dosyasını diğer kanalın klasörüne yazma.
- Anatomi videolarında insan eli her zaman `.claude/skills/anatomi-shorts/templates/hand.js`
  şablonundan gelir (örnek: aynı klasörde `hand-ornek.jpg`): elin sırtı karşıya bakar, parmaklar tek tek
  seçilir, bitişik/eldiven gibi el çizilmez.
