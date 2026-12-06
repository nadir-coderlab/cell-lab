"""Upscale a picture 2x with EDSR (OpenCV dnn_superres), in tiles so memory stays small. upscale.py in.png out.png model.pb"""
import sys, cv2, numpy as np
src, dst, model = sys.argv[1:4]
sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(model); sr.setModel('edsr', 2)
img = cv2.imread(src); H, W = img.shape[:2]; T, P = 256, 16
out = np.zeros((H*2, W*2, 3), np.uint8)
for y in range(0, H, T):
    for x in range(0, W, T):
        y0, x0 = max(0, y-P), max(0, x-P); y1, x1 = min(H, y+T+P), min(W, x+T+P)
        up = sr.upsample(img[y0:y1, x0:x1])
        oy, ox = (y-y0)*2, (x-x0)*2; h, w = (min(H, y+T)-y)*2, (min(W, x+T)-x)*2
        out[y*2:y*2+h, x*2:x*2+w] = up[oy:oy+h, ox:ox+w]
cv2.imwrite(dst, out); print(dst, out.shape)
