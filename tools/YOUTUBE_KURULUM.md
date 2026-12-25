# YouTube kanallarını bağlama (Mühendislik + MedSection 3D)

Bu adımları **kendi bilgisayarında** yap (bulut oturumundaki dosyalar silinir).
Gerekenler: bu reponun güncel kopyası, Claude Code, Node.js 22+ ve [uv](https://docs.astral.sh/uv/getting-started/installation/).

## Bir kez: Google tarafı (console.cloud.google.com)

1. Yeni proje oluştur.
2. **APIs & Services → Library**: "YouTube Data API v3" ve "YouTube Analytics API" için **Enable**.
3. **APIs & Services → Credentials → Create credentials → API key**: anahtarı kopyala.
4. **OAuth consent screen (Google Auth Platform)**: User type **External**; uygulama adı ve e-postanı yaz.
   Sonra **Publish app** (In production). "Testing"de bırakırsan giriş 7 günde bir düşer.
5. **Credentials → Create credentials → OAuth client ID → Web application**.
   Authorized redirect URI: `http://localhost:8765/oauth2callback`. JSON dosyasını indir.

## Bir kez: repoda

6. Repo klasöründe `secrets` adlı klasör aç (git'e gitmez).
7. İndirdiğin JSON'u `secrets/google_client_secret.json` adıyla koy.
8. `secrets/youtube.env` dosyası oluştur, içine tek satır: `YTMCP_YOUTUBE_API_KEY=anahtarın`

## Her kanal için bir giriş

9. Mühendislik kanalı:

```bash
uv run tools/youtube_insights.py muhendislik login
```

10. MedSection 3D kanalı:

```bash
uv run tools/youtube_insights.py medsection login
```

Açılan Google ekranında kanalın sahibi hesabı, ardından **o komuta ait kanalı** seç.
"Google hasn't verified this app" uyarısında **Advanced → Go to …** de; tüm izin kutularını işaretle.

## Kullanım

11. Repo klasöründe `claude` aç, üç MCP sunucusu için onay ver, `/mcp` ile bağlandıklarını gör.
12. Her kanalda bir kez "Kanalımın adını göster" diye sor (`youtube-muhendislik` ve `youtube-medsection`);
    adlar ters çıkarsa o kanalın `login` komutunu tekrar çalıştır.

Not: "İzleyip geçti / kaydırdı" yüzdesi, gösterim ve tıklama oranı Google API'sinde yok;
Studio'dan okuyup Claude'a söylersen kaydeder.
