"""Sort every pixel of the cell photo to the nearest organelle colour (sampled off this image), clean it up,
and write a colour-coded map plus each organelle's share of the visible cell. Usage: orgmap.py in.png out.png out.json"""
import sys, json, numpy as np, cv2
src, out_png, out_json = sys.argv[1:4]
cfg = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else None
img = cv2.imread(src); H, W = img.shape[:2]
S = 1600; img = cv2.resize(img, (S, int(S*H/W)), interpolation=cv2.INTER_AREA); H, W = img.shape[:2]
lab = cv2.cvtColor(cv2.GaussianBlur(img, (7,7), 0), cv2.COLOR_BGR2LAB).astype(np.float32)
lab[:,:,0] *= 0.45  # lighting changes brightness more than hue: weigh the colour, not the light
P = lambda x, y: (int(W*x/100), int(H*y/100))
samples = {k: [tuple(p) for p in v] for k, v in cfg['samples'].items()}
E = cfg['ellipse']  # cx, cy, rx, ry in percent; in_cut, out_cut, mito_out
names = list(samples); refs = []
for k in names:
    v = np.array([lab[P(x,y)[1], P(x,y)[0]] for x, y in samples[k]]); refs.append(v)
# distance to the nearest sample of each class
d = np.stack([np.min(np.linalg.norm(lab[:,:,None,:]-r[None,None,:,:], axis=3), axis=2) for r in refs], axis=2)
# where the cut surface is: an ellipse inside the rim (fitted by eye on this image). Outside it the bowl is all membrane;
# well inside it nothing is membrane (salmon edges of the nucleus cut read as membrane otherwise).
yy, xx = np.mgrid[0:H, 0:W]
e = ((xx/W*100-E['cx'])/E['rx'])**2 + ((yy/H*100-E['cy'])/E['ry'])**2
mi = names.index('membrane'); d[e < E['in_cut'], mi] = 1e9
cls = np.argmin(d, axis=2).astype(np.uint8)
cls[(e > E['out_cut']) & (cls != names.index('bg'))] = mi
cls[(e > E['mito_out']) & (cls == names.index('mito'))] = mi
# majority filter to drop speckle
bg = names.index('bg')
v = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)[:,:,2]
mask = (cv2.GaussianBlur(v,(15,15),0) > 38).astype(np.uint8)
n, lbl, st, _ = cv2.connectedComponentsWithStats(mask)
big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); mask = (lbl == big)
mask = cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25,25),np.uint8)).astype(bool)
cls[~mask] = bg; cls[mask & (cls == bg)] = names.index('cytoplasm')
cls = cv2.medianBlur(cls, 9)
COL = {'bg':(6,6,8),'membrane':(255,140,110),'cytoplasm':(24,52,60),'nucleus':(176,96,236),'nucleolus':(255,60,170),
       'rough_er':(46,110,255),'smooth_er':(80,230,255),'golgi':(255,206,48),'mito':(255,72,52),'lysosome':(70,226,110),'centriole':(236,214,170)}
colors = {k: v[::-1] for k, v in COL.items()}  # RGB -> BGR for OpenCV
out = np.zeros_like(img)
for i, k in enumerate(names): out[cls == i] = colors[k]
cv2.imwrite(out_png, out)
cell = cls != names.index('bg'); tot = cell.sum()
share = {k: round(100*float((cls == i).sum())/tot, 1) for i, k in enumerate(names) if k != 'bg'}
json.dump({'share_pct_of_visible_cell': share, 'size': [W, H]}, open(out_json,'w'), indent=1, ensure_ascii=False)
print(share)
