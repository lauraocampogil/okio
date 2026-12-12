# One-off generator: builds Okio's skinned-mesh rig from the original bored pose. After this, edit okio.rml by hand.
import cv2, numpy as np, base64, itertools, math, json
from scipy.spatial import Delaunay
IMG='okio/img/bored.png'; a=cv2.imread(IMG,-1); H,W=a.shape[:2]; A=a[:,:,3]
S=0.8; CX,CY=260,262   # artboard position of the image centre
def Wd(p): return (CX+(p[0]-W/2)*S, CY+(p[1]-H/2)*S)
FEET=(335,600); NECK=(335,360); HEADTIP=(335,150); T0=(240,578); T1=(165,562); T2=(95,545)
F=Wd(FEET)
ids=itertools.count(10); nid=lambda: f"0:{next(ids)}"
# ---------- mesh ----------
mask=(A>26).astype(np.uint8); mask=cv2.dilate(mask,np.ones((5,5),np.uint8))
cnts,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cnts,key=cv2.contourArea)
outline=cv2.approxPolyDP(c,2.2,True)[:,0,:].astype(float)
inner=cv2.erode(mask,np.ones((17,17),np.uint8))
pts=[]
sp=40
for j,y in enumerate(np.arange(20,H,sp*0.866)):
    for x in np.arange(20+(sp/2 if j%2 else 0),W,sp):
        if inner[int(y),int(x)]: pts.append((x,y))
# rows at the neck and along the tail
for x in np.arange(150,560,26):
    for y in (330,360,390):
        if inner[y,int(x)]: pts.append((x+(7 if y==360 else 0),y))
for t in np.linspace(0,1,7):
    p=np.array(T0)*(1-t)+np.array(T1)*t if t<=0.5 else None
for p in [T0,T1,T2,((T0[0]+T1[0])/2,(T0[1]+T1[1])/2),((T1[0]+T2[0])/2,(T1[1]+T2[1])/2)]:
    if inner[int(p[1]),int(p[0])] or mask[int(p[1]),int(p[0])]: pts.append(p)
pts=np.array(pts)
# drop interior points too close to the outline or each other
keep=[]
for p in pts:
    if np.min(np.hypot(*(outline-p).T))<12: continue
    if keep and np.min(np.hypot(*(np.array(keep)-p).T))<14: continue
    keep.append(p)
V=np.vstack([outline,np.array(keep)])
tri=Delaunay(V).simplices
big=cv2.dilate(mask,np.ones((7,7),np.uint8))
def inside(p): x,y=int(round(p[0])),int(round(p[1])); return 0<=x<W and 0<=y<H and big[y,x]>0
good=[]
for t in tri:
    P=V[t]; cen=P.mean(0)
    if not inside(cen): continue
    if all(inside((P[i]+P[(i+1)%3])/2) and inside(P[i]*0.75+P[(i+1)%3]*0.25) and inside(P[i]*0.25+P[(i+1)%3]*0.75) for i in range(3)):
        # counter-clockwise not required; keep
        good.append(t)
good=np.array(good)
print('vertices',len(V),'outline',len(outline),'triangles',len(good))
def varuint(n):
    out=bytearray()
    while True:
        b=n&0x7f; n>>=7
        if n: out.append(b|0x80)
        else: out.append(b); return out
tib=base64.b64encode(b''.join(varuint(int(i)) for i in good.flatten())).decode()
# ---------- bones (world) ----------
def ang(p,q): return math.atan2(q[1]-p[1],q[0]-p[0])
def dist(p,q): return math.hypot(q[0]-p[0],q[1]-p[1])*S
spineA=ang(FEET,NECK); headA=ang(NECK,HEADTIP); t1A=ang(T0,T1); t2A=ang(T1,T2)
def mat(theta,p): return (math.cos(theta),math.sin(theta),-math.sin(theta),math.cos(theta),*Wd(p))
bones={'Spine':mat(spineA,FEET),'Head':mat(headA,NECK),'Tail1':mat(t1A,T0),'Tail2':mat(t2A,T1)}
TEND=['Spine','Head','Tail1','Tail2']
def sm(e0,e1,x):
    t=min(1,max(0,(x-e0)/(e1-e0))); return t*t*(3-2*t)
def weights(p):
    x,y=p
    w={'Spine':1.0}
    if x<238 and y>500:
        u=(242-x)/147
        t2=sm(0.42,0.8,u); t1=sm(-0.05,0.3,u)*(1-t2)
        w={'Spine':1-t1-t2,'Tail1':t1,'Tail2':t2}
    else:
        h=sm(400,300,y) if True else 0
        h=1-sm(300,400,y)
        w={'Spine':1-h,'Head':h}
    items=[(k,v) for k,v in w.items() if v>0.01]
    tot=sum(v for _,v in items); vals=[int(round(v/tot*255)) for _,v in items]; vals[0]+=255-sum(vals)
    idx=0; val=0
    for i,((k,_),v) in enumerate(zip(items,vals)):
        idx|=(TEND.index(k)+1)<<(8*i); val|=v<<(8*i)
    return idx,val
def tendons(names):
    return ''.join(f'<Tendon boneId="{{{n}}}" xx="{bones[n][0]:.6f}" xy="{bones[n][1]:.6f}" yx="{bones[n][2]:.6f}" yy="{bones[n][3]:.6f}" tx="{bones[n][4]:.3f}" ty="{bones[n][5]:.3f}" name="{n}"/>' for n in names)
def mesh_xml(Vs,tris_b64,wfun,names,nout,w,h):
    out=f'<Mesh triangleIndexBytes="{tris_b64}" name="Mesh" id="{nid()}">'
    for i,p in enumerate(Vs):
        tag='ContourMeshVertex' if i<nout else 'MeshVertex'
        idx,val=wfun(p)
        out+=f'<{tag} x="{p[0]-w/2:.2f}" y="{p[1]-h/2:.2f}" u="{p[0]/w:.5f}" v="{p[1]/h:.5f}"><Weight values="{val}" indices="{idx}"/></{tag}>'
    return out
def image(name,asset,cx,cy,sc,body,op=1):
    i=nid(); o='' if op==1 else f' opacity="{op}"'
    return i, f'<Image x="{cx-F[0]:.3f}" y="{cy-F[1]:.3f}" scaleX="{sc}" scaleY="{sc}" assetId="{asset}" name="{name}" id="{i}"{o}>{body}</Image>'
assets={}
def asset(n):
    if n not in assets: assets[n]=nid()
    return assets[n]
skin_main=f'<Skin xx="{S}" yy="{S}" tx="{CX}" ty="{CY}" name="Skin">'+tendons(TEND)+'</Skin>'
body_mesh=mesh_xml(V,tib,weights,TEND,len(outline),W,H)+skin_main+'</Mesh>'
objs={}
objs['Base'],base_xml=image('Base',asset('bored'),CX,CY,S,body_mesh)
objs['Blink'],blink_xml=image('Blink',asset('bored_blink'),CX,CY,S,body_mesh.replace('id="0:','id="0:B'),0)
# mouth overlays: a quad weighted fully to the head
MC=(396,311)
def head_w(p): return (2,255)
mouths=[]
for n,sc0 in [('mouthSmirk',1.0),('talk0',0.42),('talk1',0.42),('talk2',0.42),('talk3',0.42)]:
    m=cv2.imread(f'okio/img/{n}.png',-1); mh,mw=m.shape[:2]
    quad=[(0,0),(mw,0),(mw,mh),(0,mh)]
    sc=S*sc0; wc=Wd(MC)
    skin=f'<Skin xx="{sc}" yy="{sc}" tx="{wc[0]:.3f}" ty="{wc[1]:.3f}" name="Skin">'+tendons(['Spine','Head'])+'</Skin>'
    q=f'<Mesh triangleIndexBytes="{base64.b64encode(bytes([0,1,2,0,2,3])).decode()}" name="Mesh" id="{nid()}">'
    for (x,y) in quad: q+=f'<ContourMeshVertex x="{x-mw/2:.2f}" y="{y-mh/2:.2f}" u="{x/mw}" v="{y/mh}"><Weight values="255" indices="2"/></ContourMeshVertex>'
    q+=skin+'</Mesh>'
    i,x=image(n,asset(n),wc[0],wc[1],sc,q,1 if n=='mouthSmirk' else 0); objs[n]=i; mouths.append(x)
# bones xml (local to the Okio node; node sits at the feet, unrotated)
bid={n:nid() for n in TEND}
def lp(p): w=Wd(p); return w[0]-F[0], w[1]-F[1]
sx,sy=lp(FEET); tx,ty=lp(T0)
bones_xml=(f'<RootBone x="{sx:.3f}" y="{sy:.3f}" rotation="{spineA:.6f}" length="{dist(FEET,NECK):.3f}" name="Spine" id="{bid["Spine"]}">'
 f'<Bone rotation="{headA-spineA:.6f}" length="{dist(NECK,HEADTIP):.3f}" name="Head" id="{bid["Head"]}"/></RootBone>'
 f'<RootBone x="{tx:.3f}" y="{ty:.3f}" rotation="{t1A:.6f}" length="{dist(T0,T1):.3f}" name="Tail1" id="{bid["Tail1"]}">'
 f'<Bone rotation="{t2A-t1A:.6f}" length="{dist(T1,T2):.3f}" name="Tail2" id="{bid["Tail2"]}"/></RootBone>')
root=nid()
tree=f'<Node x="{F[0]:.3f}" y="{F[1]:.3f}" name="Okio" id="{root}">'+''.join(mouths)+blink_xml+base_xml+bones_xml+'</Node>'
for n in TEND: tree=tree.replace('{'+n+'}',bid[n])
# Blink mesh ids: give the copied mesh a fresh id
import re
tree=re.sub(r'id="0:B(\d+)"',lambda m: f'id="{nid()}"',tree)
json.dump({'objs':objs,'bones':bid,'root':root,'next':next(ids),'assets':assets,'F':F,'bonesRest':{'Spine':spineA,'Head':headA-spineA,'Tail1':t1A,'Tail2':t2A-t1A}},open('rig.json','w'))
open('tree.rml','w').write(tree)
open('assets.rml','w').write(''.join(f'<ImageAsset file="img/{n}.png" name="{n}" id="{i}"/>\n' for n,i in assets.items()))
# debug: draw mesh
dbg=cv2.cvtColor(a[:,:,:3],cv2.COLOR_BGR2BGRA); dbg=cv2.cvtColor(dbg,cv2.COLOR_BGRA2BGR)
for t in good: cv2.polylines(dbg,[V[t].astype(np.int32)],True,(0,120,0),1)
cv2.imwrite('/tmp/mesh.png',dbg)
