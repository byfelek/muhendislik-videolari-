"""Match a YouTube Studio retention CSV to a video's voice timing, second by second.

usage: python tools/retention.py analiz/<video>/retention.csv kanal-*/<video>
"""
import csv
import json
import pathlib
import re
import sys


def number(cell):
    cell = cell.strip().replace("%", "").replace(" ", "")
    if re.fullmatch(r"(\d+:)?\d{1,2}:\d{2}([.,]\d+)?", cell):  # 0:05
        seconds = 0.0
        for part in cell.replace(",", ".").split(":"):
            seconds = seconds * 60 + float(part)
        return seconds
    if re.fullmatch(r"-?\d+,\d+", cell):  # decimal comma
        cell = cell.replace(",", ".")
    try:
        return float(cell)
    except ValueError:
        return None


def load_csv(path, duration):
    text = pathlib.Path(path).read_text(encoding="utf-8-sig", errors="replace")
    head = text.split("\n", 1)[0]
    rows = list(csv.reader(text.splitlines(), delimiter=max(",;\t", key=head.count)))
    header = [c.lower() for c in rows[0]] if rows else []
    col = 1
    for i, name in enumerate(header):
        if any(k in name for k in ("retention", "tutma", "watching", "izle")) and not any(
            k in name for k in ("relative", "göreli", "position", "konum")
        ):
            col = i
            break
    points = []
    for row in rows:
        if len(row) > col:
            x, y = number(row[0]), number(row[col])
            if x is not None and y is not None:
                points.append((x, y))
    if len(points) < 5:
        sys.exit(f"Could not read a retention curve from {path}. Header: {head!r}")
    points.sort()
    max_x, max_y = points[-1][0], max(y for _, y in points)
    scale_x = duration if max_x <= 1.001 else duration / 100 if max_x > duration + 2 else 1
    scale_y = 100 if max_y <= 3 else 1
    return [(x * scale_x, y * scale_y) for x, y in points], header[col] if header else f"column {col + 1}"


def at(points, t):
    if t <= points[0][0]:
        return points[0][1]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        if t <= x1:
            return y0 + (y1 - y0) * (t - x0) / ((x1 - x0) or 1)
    return points[-1][1]


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    voice = pathlib.Path(sys.argv[2]) / "assets" / "voice"
    if (voice / "timing.json").exists():
        data = json.loads((voice / "timing.json").read_text(encoding="utf-8"))
        words, duration = data["words"], data["duration"]
    else:
        words = json.loads((voice / "words.json").read_text(encoding="utf-8"))
        duration = words[-1]["end"] + 0.5
        print("note: no timing.json, using words.json (times may be ~0.1 s early)")
    points, column = load_csv(sys.argv[1], duration)

    rows = []
    for i in range(int(duration + 0.999)):
        a, b = i, min(i + 1, duration)
        said = " ".join(w["text"] for w in words if a <= w["start"] < b)
        rows.append((i, at(points, a), at(points, b), at(points, a) - at(points, b), said))

    print(f"retention column: {column}; video length {duration:.2f} s\n")
    print("| second | start % | end % | lost | spoken |")
    print("|---|---|---|---|---|")
    for i, y0, y1, lost, said in rows:
        print(f"| {i}-{i + 1} | {y0:.1f} | {y1:.1f} | {lost:.1f} | {said} |")
    for label, pool in (("Biggest drop", rows), ("Biggest drop after 3 s", rows[3:])):
        if pool:
            i, _, _, lost, said = max(pool, key=lambda r: r[3])
            before = rows[i - 1][4] if i else ""
            print(f"\n{label}: second {i}-{i + 1}, -{lost:.1f} points. Spoken: '{said}' (just before: '{before}')")


if __name__ == "__main__":
    main()
