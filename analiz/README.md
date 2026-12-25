# analiz/

YouTube Studio'dan indirdiğin izleyici tutma dosyasını buraya koy:

    analiz/<video-klasör-adı>/retention.csv
    örnek: analiz/tmj-jaw-lock-release/retention.csv

Studio → videoyu aç → Analiz → Etkileşim → izleyici tutma grafiği → indirme / dışa aktar.

Sonra Claude'a "analiz et" de. Bulutta çalışıyorsan dosyayı önce GitHub'a yükle
(repoda Add file → Upload files) ya da sohbete ekle.

## Kurulum (kendi bilgisayarında, bir kez; API anahtarı gerekmez)

Node.js 22+ ve [uv](https://docs.astral.sh/uv/getting-started/installation/) gerekir.

```bash
uv tool install yt-dlp
```

```bash
npx -y vidlens-mcp@1.5.3 update-deps
```

VidLens MCP sunucusu repodaki `.mcp.json` içinde tanımlı.
