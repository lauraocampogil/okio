# Cuts each pose's mouth out (into its own image) and fills the face behind it, for the pose and its blink frame.
import cv2,numpy as np,json,os
from scipy import ndimage
P={'bored':(350,285,440,335),'happy':(312,232,424,310),'sad':(392,326,440,358),'sarcastic':(348,266,428,308),'wow':(362,262,452,348),'scared':(222,406,272,438)}
os.makedirs('okio/img',exist_ok=True)
info={}
for n,(x0,y0,x1,y1) in P.items():
    a=cv2.imread(f'/home/claude/okio-app/assets/okio/{n}.png',-1)
    sub=a[y0:y1,x0:x1].astype(int); b,g,r=sub[...,0],sub[...,1],sub[...,2]
    dark=r<150; red=(r>150)&(g<170)&(r-g>60); white=(b>244)&(g>244)&(r>244)
    m=(dark|red|white)&(sub[...,3]>200)
    m=ndimage.binary_fill_holes(ndimage.binary_closing(m,iterations=2))
    M=np.zeros(a.shape[:2],np.uint8); M[y0:y1,x0:x1]=m
    M=cv2.dilate(M,np.ones((5,5),np.uint8))
    c=a.copy(); c[:,:,3]=np.where(M>0,a[:,:,3],0)
    ys,xs=np.nonzero(c[:,:,3]); bb=[int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)]
    cv2.imwrite(f'okio/img/{n}_mouth.png',c[bb[1]:bb[3],bb[0]:bb[2]])
    info[n]={'mouth':bb}
    srcs=[(f'/home/claude/okio-app/assets/okio/{n}.png',f'okio/img/{n}.png')]
    if n!='happy': srcs.append((f'/home/claude/okio-rive2/{n}_closed.png',f'okio/img/{n}_blink.png'))
    for s,o in srcs:
        im=cv2.imread(s,-1); rgb=cv2.inpaint(im[:,:,:3],M,6,cv2.INPAINT_TELEA); im[:,:,:3]=rgb; cv2.imwrite(o,im)
json.dump(info,open('mouths.json','w')); print(info)
