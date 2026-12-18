import sys
from PIL import Image
pre,n=sys.argv[1],int(sys.argv[2]); ims=[Image.open(f'{pre}_{i}.png').resize((360,640)) for i in range(n)]
W=Image.new('RGB',(360*n,640)); [W.paste(im,(i*360,0)) for i,im in enumerate(ims)]; W.save(pre+'_sheet.png')
