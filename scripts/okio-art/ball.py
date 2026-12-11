import math, json
O='#FF7A3D'; S='#EC5F22'; SD='#D94E15'; C='#FFE9D6'
cx,cy,R=100,130,54
out=[]
out.append(('M70 178 C52 190 32 186 24 172 C26 194 56 202 80 190Z',O,None))
# scalloped edge: bumps around the circle
n=12
for i in range(n):
    th=math.radians(i*360/n-90)
    x,y=cx+(R-2)*math.cos(th),cy+(R-2)*math.sin(th)
    out.append((f"M{x-11:.1f} {y:.1f} a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0Z",S,None))
out.append((f"M{cx-R} {cy} A{R} {R} 0 1 1 {cx+R} {cy} A{R} {R} 0 1 1 {cx-R} {cy}Z",O,None))
# spiral of scale rows
pts=[]
for k in range(0,300):
    t=math.radians(k*2.6)
    r=6+k*0.13
    pts.append((cx+r*math.cos(t+1.0), cy+r*math.sin(t+1.0)))
d="M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in pts)
out.append((d,'none',(S,8)))
out.append(('M146 164 C156 158 170 160 174 168 C176 176 166 180 156 178 C148 176 142 170 146 164Z',C,None))
out.append(('M168 166 C172 164 177 166 177 170 C177 173 172 174 169 172Z',S,None))
open('ball.json','w').write(json.dumps(out))
def el(d,f,st):
    if st: return f'<path d="{d}" fill="none" stroke="{st[0]}" stroke-width="{st[1]}" stroke-linecap="round" stroke-linejoin="round"/>'
    return f'<path d="{d}" fill="{f}"/>'
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><rect width="200" height="200" fill="#fff"/><ellipse cx="100" cy="194" rx="56" ry="5" fill="#2A2140" opacity="0.10"/>'+''.join(el(*o) for o in out)+'</svg>'
open('ball.svg','w').write(svg)
