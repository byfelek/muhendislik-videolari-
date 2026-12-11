# tools/vo_edge.py  —  usage: python tools/vo_edge.py script.txt assets/voice
import asyncio, json, sys, pathlib, edge_tts

VOICE = "en-US-AndrewNeural"
RATE = "+5%"

async def main(script_path, out_dir):
    text = pathlib.Path(script_path).read_text(encoding="utf-8").strip()
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    words = []
    with open(out / "vo.mp3", "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7          # 100-ns units -> seconds
                end = (chunk["offset"] + chunk["duration"]) / 1e7
                words.append({"text": chunk["text"], "start": round(start, 3), "end": round(end, 3)})
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")
    print(f"{len(words)} words, ends at {words[-1]['end'] if words else 0}s")

asyncio.run(main(sys.argv[1], sys.argv[2]))
