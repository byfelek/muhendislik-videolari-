# usage: python tools/vo_edge.py assets/script.txt assets/voice
import asyncio, json, sys, pathlib, edge_tts, certifi, os
# trust the sandbox proxy CA when present (verification stays on)
CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA): certifi.where = lambda: CA

async def main(script_path, out_dir):
    text = pathlib.Path(script_path).read_text(encoding="utf-8").strip()
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    comm = edge_tts.Communicate(text, "en-US-AndrewNeural", rate="+7%", boundary="WordBoundary",
                                proxy=os.environ.get("HTTPS_PROXY"))
    words = []
    with open(out / "vo.mp3", "wb") as f:
        async for c in comm.stream():
            if c["type"] == "audio": f.write(c["data"])
            elif c["type"] == "WordBoundary":
                words.append({"text": c["text"], "start": round(c["offset"]/1e7, 3),
                              "end": round((c["offset"]+c["duration"])/1e7, 3)})
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")
    print(len(words), "words", words[0]["start"], "->", words[-1]["end"])
asyncio.run(main(sys.argv[1], sys.argv[2]))
