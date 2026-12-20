# usage: python tools/vo_edge.py script.txt assets/voice [rate]
import asyncio, json, sys, pathlib, edge_tts
VOICE = "en-US-AndrewNeural"
async def main(script_path, out_dir, rate):
    text = pathlib.Path(script_path).read_text(encoding="utf-8").strip()
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    comm = edge_tts.Communicate(text, VOICE, rate=rate, boundary="WordBoundary")
    words = []
    with open(out / "vo.mp3", "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio": f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"]/1e7; e = (chunk["offset"]+chunk["duration"])/1e7
                words.append({"text": chunk["text"], "start": round(s,3), "end": round(e,3)})
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")
    print(len(words), "words, ends at", words[-1]["end"] if words else 0)
asyncio.run(main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv)>3 else "+5%"))
