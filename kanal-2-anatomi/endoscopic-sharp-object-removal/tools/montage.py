import sys, glob
from PIL import Image
pre, out, n = sys.argv[1], sys.argv[2], 6
fs = sorted(glob.glob(pre + "_*.png"), key=lambda f: float(f.rsplit("_", 1)[1][:-4]))
for j in range(0, len(fs), n):
    ims = [Image.open(f).resize((360, 640)) for f in fs[j:j+n]]
    m = Image.new("RGB", (360*3, 640*2))
    for i, im in enumerate(ims): m.paste(im, ((i % 3)*360, (i//3)*640))
    m.save(f"{out}_{j//n}.png")
print([f.rsplit('_',1)[1][:-4] for f in fs])
