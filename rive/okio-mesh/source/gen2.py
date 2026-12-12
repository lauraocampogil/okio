# One-off generator: Okio's six original poses, each one image on a skinned mesh (spine, head, tail bones),
# with its mouth as a separate overlay so he can talk in any mood. After this, edit okio.rml by hand.
import cv2, numpy as np, base64, itertools, math, json, re
from scipy.spatial import Delaunay
S=0.8; F=(266.0,496.0)   # artboard point where every pose's feet stand
MOUTH=json.load(open('mouths.json'))
POSES={  # feet, neck, head tip, tail points (or None), tail region (x<, y>)
 'bored':    dict(feet=(335,600),neck=(335,360),tip=(335,150),tail=[(240,578),(165,562),(95,545)],treg=(238,500)),
 'happy':    dict(feet=(300,590),neck=(320,330),tip=(320,100),tail=[(185,505),(125,497),(75,490)],treg=(190,465)),
 'sad':      dict(feet=(370,600),neck=(400,370),tip=(420,90), tail=[(200,560),(135,568),(85,575)],treg=(205,525)),
 'sarcastic':dict(feet=(330,600),neck=(360,345),tip=(360,80), tail=[(195,560),(145,550),(100,540)],treg=(200,515)),
 'wow':      dict(feet=(330,600),neck=(360,350),tip=(380,80), tail=[(190,560),(140,550),(95,545)],treg=(195,515)),
 'scared':   dict(feet=(320,600),neck=(320,380),tip=(320,140),tail=None,treg=None),
}
ids=itertools.count(10); nid=lambda: f"0:{next(ids)}"
assets={}
def asset(n):
    if n not in assets: assets[n]=nid()
    return assets[n]
def varuint(n):
    out=bytearray()
    while True:
        b=n&0x7f; n>>=7
        if n: out.append(b|0x80)
        else: out.append(b); return out
def sm(e0,e1,x):
    t=min(1,max(0,(x-e0)/(e1-e0))); return t*t*(3-2*t)
def ang(p,q): return math.atan2(q[1]-p[1],q[0]-p[0])
def build_mesh(A):
    H,W=A.shape
    mask=cv2.dilate((A>26).astype(np.uint8),np.ones((5,5),np.uint8))
    cnts,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cnts,key=cv2.contourArea)
    outline=cv2.approxPolyDP(c,2.2,True)[:,0,:].astype(float)
    inner=cv2.erode(mask,np.ones((17,17),np.uint8)); pts=[]; sp=40
    for j,y in enumerate(np.arange(20,H,sp*0.866)):
        for x in np.arange(20+(sp/2 if j%2 else 0),W,sp):
            if inner[int(y),int(x)]: pts.append((x,y))
    keep=[]
    for p in pts:
        if np.min(np.hypot(*(outline-p).T))<12: continue
        if keep and np.min(np.hypot(*(np.array(keep)-p).T))<14: continue
        keep.append(p)
    V=np.vstack([outline,np.array(keep)]); big=cv2.dilate(mask,np.ones((7,7),np.uint8))
    def inside(p): x,y=int(round(p[0])),int(round(p[1])); return 0<=x<W and 0<=y<H and big[y,x]>0
    good=[t for t in Delaunay(V).simplices if inside(V[t].mean(0)) and all(inside(V[t][i]*f+V[t][(i+1)%3]*(1-f)) for i in range(3) for f in (0.25,0.5,0.75))]
    return V,np.array(good),len(outline)
out_nodes=[]; meta={}
for pose,cfg in POSES.items():
    a=cv2.imread(f'okio/img/{pose}.png',-1); H,W=a.shape[:2]
    CX=F[0]-(cfg['feet'][0]-W/2)*S; CY=F[1]-(cfg['feet'][1]-H/2)*S
    Wd=lambda p: (CX+(p[0]-W/2)*S, CY+(p[1]-H/2)*S)
    V,tri,nout=build_mesh(a[:,:,3])
    tib=base64.b64encode(b''.join(varuint(int(i)) for i in tri.flatten())).decode()
    feet,neck,tip=cfg['feet'],cfg['neck'],cfg['tip']
    tail=cfg['tail'] or [(feet[0]-60,feet[1]-20),(feet[0]-100,feet[1]-25),(feet[0]-140,feet[1]-30)]
    A={'Spine':ang(feet,neck),'Head':ang(neck,tip),'Tail1':ang(tail[0],tail[1]),'Tail2':ang(tail[1],tail[2])}
    start={'Spine':feet,'Head':neck,'Tail1':tail[0],'Tail2':tail[1]}
    TEND=['Spine','Head','Tail1','Tail2']
    def bmat(n): th=A[n]; w=Wd(start[n]); return (math.cos(th),math.sin(th),-math.sin(th),math.cos(th),w[0],w[1])
    def tendons(names, bid):
        return ''.join(f'<Tendon boneId="{bid[n]}" xx="{bmat(n)[0]:.6f}" xy="{bmat(n)[1]:.6f}" yx="{bmat(n)[2]:.6f}" yy="{bmat(n)[3]:.6f}" tx="{bmat(n)[4]:.3f}" ty="{bmat(n)[5]:.3f}" name="{n}"/>' for n in names)
    nl=neck[1]
    def weights(p):
        x,y=p
        if cfg['treg'] and x<cfg['treg'][0] and y>cfg['treg'][1]:
            L=math.dist(tail[0],tail[2]); u=(math.dist(p,tail[0]) if x<tail[0][0] else 0)/L
            t2=sm(0.42,0.8,u); t1=sm(-0.05,0.3,u)*(1-t2); w={'Spine':1-t1-t2,'Tail1':t1,'Tail2':t2}
        else:
            h=1-sm(nl-60,nl+40,y); w={'Spine':1-h,'Head':h}
        items=[(k,v) for k,v in w.items() if v>0.01]; tot=sum(v for _,v in items)
        vals=[int(round(v/tot*255)) for _,v in items]; vals[0]+=255-sum(vals)
        idx=val=0
        for i,((k,_),v) in enumerate(zip(items,vals)): idx|=(TEND.index(k)+1)<<(8*i); val|=v<<(8*i)
        return idx,val
    bid={n:nid() for n in TEND}
    def mesh(): 
        o=f'<Mesh triangleIndexBytes="{tib}" name="Mesh" id="{nid()}">'
        for i,p in enumerate(V):
            tag='ContourMeshVertex' if i<nout else 'MeshVertex'; idx,val=weights(p)
            o+=f'<{tag} x="{p[0]-W/2:.2f}" y="{p[1]-H/2:.2f}" u="{p[0]/W:.5f}" v="{p[1]/H:.5f}"><Weight values="{val}" indices="{idx}"/></{tag}>'
        return o+f'<Skin xx="{S}" yy="{S}" tx="{CX:.3f}" ty="{CY:.3f}" name="Skin">'+tendons(TEND,bid)+'</Skin></Mesh>'
    objs={}
    def image(name,asset_name,cx,cy,sc,body,op=1):
        i=nid(); objs[name]=i; o='' if op==1 else f' opacity="{op}"'
        return f'<Image x="{cx-F[0]:.3f}" y="{cy-F[1]:.3f}" scaleX="{sc}" scaleY="{sc}" assetId="{asset(asset_name)}" name="{name}" id="{i}"{o}>{body}</Image>'
    parts=[]
    # mouth overlays: the pose's own mouth, and four talking shapes sized to it
    mx0,my0,mx1,my1=MOUTH[pose]['mouth']; mc=((mx0+mx1)/2,(my0+my1)/2); mw=mx1-mx0
    for n,src in [('Mouth',f'{pose}_mouth')]+[(f'Talk{i}',f'talk{i}') for i in range(4)]:
        m=cv2.imread(f'okio/img/{src}.png',-1); hh,ww=m.shape[:2]
        sc0=1.0 if n=='Mouth' else max(0.32,min(0.5,(mw*1.05)/ww)); sc=S*sc0; wc=Wd(mc)
        q=f'<Mesh triangleIndexBytes="{base64.b64encode(bytes([0,1,2,0,2,3])).decode()}" name="Mesh" id="{nid()}">'
        for (x,y) in [(0,0),(ww,0),(ww,hh),(0,hh)]:
            q+=f'<ContourMeshVertex x="{x-ww/2:.2f}" y="{y-hh/2:.2f}" u="{x/ww}" v="{y/hh}"><Weight values="255" indices="2"/></ContourMeshVertex>'
        q+=f'<Skin xx="{sc:.5f}" yy="{sc:.5f}" tx="{wc[0]:.3f}" ty="{wc[1]:.3f}" name="Skin">'+tendons(TEND,bid)+'</Skin></Mesh>'
        parts.append(image(f'{pose}{n}',src,wc[0],wc[1],sc,q,1 if n=='Mouth' else 0))
    if pose!='happy': parts.append(image(f'{pose}Blink',f'{pose}_blink',CX,CY,S,mesh(),0))
    parts.append(image(f'{pose}Base',pose,CX,CY,S,mesh()))
    def lp(p): w=Wd(p); return w[0]-F[0], w[1]-F[1]
    sx,sy=lp(feet); tx,ty=lp(tail[0])
    parts.append(f'<RootBone x="{sx:.3f}" y="{sy:.3f}" rotation="{A["Spine"]:.6f}" length="{math.dist(feet,neck)*S:.3f}" name="{pose}Spine" id="{bid["Spine"]}">'
                 f'<Bone rotation="{A["Head"]-A["Spine"]:.6f}" length="{math.dist(neck,tip)*S:.3f}" name="{pose}Head" id="{bid["Head"]}"/></RootBone>'
                 f'<RootBone x="{tx:.3f}" y="{ty:.3f}" rotation="{A["Tail1"]:.6f}" length="{math.dist(tail[0],tail[1])*S:.3f}" name="{pose}Tail1" id="{bid["Tail1"]}">'
                 f'<Bone rotation="{A["Tail2"]-A["Tail1"]:.6f}" length="{math.dist(tail[1],tail[2])*S:.3f}" name="{pose}Tail2" id="{bid["Tail2"]}"/></RootBone>')
    pid=nid(); objs[pose]=pid
    out_nodes.append(f'<Node name="{pose}" id="{pid}"{"" if pose=="bored" else " opacity=\"0\""}>'+''.join(parts)+'</Node>')
    meta[pose]={'objs':objs,'bones':bid,'rest':{'Spine':A['Spine'],'Head':A['Head']-A['Spine'],'Tail1':A['Tail1'],'Tail2':A['Tail2']-A['Tail1']},'hasTail':bool(cfg['tail'])}
    print(pose,'vertices',len(V),'triangles',len(tri))
root=nid()
tree=f'<Node x="{F[0]}" y="{F[1]}" name="Okio" id="{root}">'+''.join(out_nodes)+'</Node>'
json.dump({'poses':meta,'root':root,'next':next(ids),'F':F},open('rig2.json','w'))
open('tree2.rml','w').write(tree)
open('assets2.rml','w').write(''.join(f'<ImageAsset file="img/{n}.png" name="{n}" id="{i}"/>\n' for n,i in assets.items()))
