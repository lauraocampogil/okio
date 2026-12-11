import math, json
exec(open('gen.py').read().split("O='#FF7A3D'")[0])
O='#FF7A3D'; S='#EC5F22'; SD='#D94E15'; C='#FFE9D6'; INK='#2A2140'
cx,cy,R=100,128,58
out=[]
out.append(('M60 170 C44 182 28 180 20 168 C22 188 48 196 70 186Z',O,None))
out.append((f"M{cx-R} {cy} A{R} {R} 0 1 1 {cx+R} {cy} A{R} {R} 0 1 1 {cx-R} {cy}Z",O,None))
# face opening (lower right)
out.append(('M104 150 C102 128 120 116 140 118 C158 120 166 136 160 152 C154 168 134 176 118 170 C108 166 104 158 104 150Z',C,None))
# shingle rows wrapping around from the back over the top, pointing clockwise
rows=[(46,105,340,8,32,20),(25,135,315,5,28,18)]
for rr,a0,a1,n,L,w in rows:
    for i in range(n):
        th=math.radians(a0+(a1-a0)*i/(n-1))
        bx,by=cx+rr*math.cos(th),cy+rr*math.sin(th)
        a=math.degrees(th)+90-35
        out.append((leaf(bx,by,a+8,L*1.02,w*0.85),SD,None))
        out.append((leaf(bx,by,a,L,w),S,None))
# scared face peeking
for ex,ey,r,p in [(122,140,9,4),(146,137,7.5,3.4)]:
    out.append((f"M{ex-r} {ey} a{r} {r} 0 1 0 {2*r} 0 a{r} {r} 0 1 0 {-2*r} 0Z",'#FFFFFF',None))
    out.append((f"M{ex-p+1} {ey+1} a{p} {p} 0 1 0 {2*p} 0 a{p} {p} 0 1 0 {-2*p} 0Z",INK,None))
out.append(('M113 126 Q120 122 128 126',None,(INK,3.6)))
out.append(('M140 124 Q146 121 152 124',None,(INK,3.6)))
out.append(('M128 160 q3 -3 6 0 q3 3 6 0 q3 -3 6 0',None,(INK,3)))
out.append(('M158 146 C166 144 172 148 171 154 C170 159 163 160 158 157Z',S,None))
# paw covering the side of the face
out.append(('M100 158 C98 146 110 142 116 150 C120 156 116 166 108 166 C103 166 100 162 100 158Z',O,(S,3)))
open('ball.json','w').write(json.dumps([[d,f if f else 'none',st] for d,f,st in out]))
def el(d,f,st):
    if st and not f: return f'<path d="{d}" fill="none" stroke="{st[0]}" stroke-width="{st[1]}" stroke-linecap="round" stroke-linejoin="round"/>'
    if st: return f'<path d="{d}" fill="{f}" stroke="{st[0]}" stroke-width="{st[1]}"/>'
    return f'<path d="{d}" fill="{f}"/>'
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><rect width="200" height="200" fill="#fff"/><ellipse cx="100" cy="190" rx="56" ry="5" fill="#2A2140" opacity="0.10"/>'+''.join(el(*o) for o in out)+'</svg>'
open('ball.svg','w').write(svg)
