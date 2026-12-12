import cv2,numpy as np,json,os
from scipy import ndimage
im=cv2.imread('/mnt/user-data/uploads/e262f67f-image.jpg')
os.makedirs('parts',exist_ok=True)
PARTS={ # name: list of boxes (x,y,w,h) merged
 'ref':[(101,88,588,734)],'body':[(768,205,436,591)],'head':[(1232,93,495,399)],'crest':[(1797,88,481,624)],
 'tail':[(2070,300,341,195)],'armL':[(1297,584,168,240)],'armR':[(1558,591,142,226)],'footL':[(2018,600,170,227)],'footR':[(2272,590,172,229)],
 'eyeOpenL':[(106,950,129,133)],'eyeOpenR':[(285,950,130,133)],'eyeBoredL':[(519,953,128,130)],'eyeBoredR':[(697,953,128,130)],
 'eyeClosedL':[(944,1006,107,48)],'eyeClosedR':[(1116,1006,106,48)],'eyeHappyL':[(1355,986,102,62)],'eyeHappyR':[(1527,986,101,62)],
 'eyeLeftL':[(1750,950,129,133)],'eyeLeftR':[(1929,950,129,133)],'eyeRightL':[(2161,950,130,133)],'eyeRightR':[(2340,950,130,133)],
 'browL':[(536,1170,95,40)],'browR':[(717,1170,96,40)],'browUpL':[(945,1154,92,55)],'browUpR':[(1130,1154,93,55)],
 'browSadL':[(1360,1166,84,47)],'browSadR':[(1517,1161,106,52)],'browSarcL':[(1758,1162,101,46)],'browSarcR':[(1925,1180,116,45)],
 'mouthSmirk':[(175,1302,117,54)],'mouthSmile':[(470,1289,151,79)],'mouthSad':[(771,1305,143,47)],'mouthO':[(1103,1286,73,85)],
 'talk0':[(1369,1315,134,37)],'talk1':[(1655,1300,156,57)],'talk2':[(1954,1291,154,75)],'talk3':[(2247,1279,161,98)],
}
meta={}
for n,boxes in PARTS.items():
    x0=min(b[0] for b in boxes)-8; y0=min(b[1] for b in boxes)-8
    x1=max(b[0]+b[2] for b in boxes)+8; y1=max(b[1]+b[3] for b in boxes)+8
    c=im[y0:y1,x0:x1].astype(np.float32)
    dark=255-c.min(axis=2)
    soft=np.clip((dark-6)/50,0,1)
    hard=(dark>28)
    # keep only components overlapping the boxes (avoid neighbours)
    lab,k=ndimage.label(hard)
    keep=np.zeros_like(hard)
    for bx,by,bw,bh in boxes:
        ids=np.unique(lab[by-y0:by-y0+bh, bx-x0:bx-x0+bw]); 
        for i in ids:
            if i and (lab==i).sum()>30: keep|=(lab==i)
    if n in ('crest','body','head','tail','ref'):
        lab2,k2=ndimage.label(keep); sizes=ndimage.sum(keep,lab2,range(1,k2+1)); keep=lab2==(1+int(np.argmax(sizes)))
    filled=ndimage.binary_fill_holes(keep)
    region=ndimage.binary_dilation(filled,iterations=3)
    inner=ndimage.binary_erosion(filled,iterations=2)
    a=np.where(inner,1.0,soft)*region
    rgb=np.where(a[...,None]>0.02,(c-(1-a[...,None])*255)/np.maximum(a[...,None],0.02),c)
    rgb=np.where(inner[...,None],c,rgb)
    out=np.dstack([np.clip(rgb,0,255),a*255]).astype(np.uint8)
    cv2.imwrite(f'parts/{n}.png',out)
    meta[n]=[int(x0),int(y0),int(x1-x0),int(y1-y0)]
json.dump(meta,open('meta.json','w'))
print(len(meta))
