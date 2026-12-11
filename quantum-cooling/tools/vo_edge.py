"""Standard VO: edge-tts en-US-AndrewNeural + word timings -> assets/voice/vo.mp3 + words.json"""
import asyncio, json, os, ssl, sys, edge_tts
import edge_tts.communicate as _comm
# behind a TLS-intercepting proxy, trust its CA bundle (no-op elsewhere)
_ca = os.environ.get("EDGE_TTS_CA", "/root/.ccr/ca-bundle.crt")
if os.path.exists(_ca):
    _comm.SSL_CTX = ssl.create_default_context(cafile=_ca)
VOICE = "en-US-AndrewNeural"
async def main(text, rate="+0%"):
    c = edge_tts.Communicate(text, VOICE, rate=rate, boundary="WordBoundary")
    words = []
    with open("assets/voice/vo.mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7; d = ch["duration"] / 1e7
                words.append({"text": ch["text"], "start": round(s, 3), "end": round(s + d, 3)})
    json.dump(words, open("assets/voice/words.json", "w"), indent=1)
    print(len(words), "words, last end", words[-1]["end"])
text = open("assets/voice/script.txt").read().strip()
asyncio.run(main(text, sys.argv[1] if len(sys.argv) > 1 else "+0%"))
