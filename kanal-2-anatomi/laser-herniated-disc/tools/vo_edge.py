# usage: python tools/vo_edge.py s1.txt assets/voice/s1 [rate]   (edge-tts, en-US-AndrewNeural, WordBoundary timings)
import certifi, os
certifi.where = lambda: os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")  # sandbox proxy CA, verification stays ON
import asyncio, json, sys, pathlib, edge_tts
VOICE = "en-US-AndrewNeural"
async def main(script_path, out_dir, rate="-5%"):
    text = pathlib.Path(script_path).read_text(encoding="utf-8").strip()
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    comm = edge_tts.Communicate(text, VOICE, rate=rate, boundary="WordBoundary")
    words = []
    with open(out / "vo.mp3", "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio": f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 1e7; e = (chunk["offset"] + chunk["duration"]) / 1e7
                words.append({"text": chunk["text"], "start": round(s, 3), "end": round(e, 3)})
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")
    print(out, len(words), "words, ends", words[-1]["end"])
asyncio.run(main(*sys.argv[1:4]))
