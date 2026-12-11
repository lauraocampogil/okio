import math, json
def leaf(bx,by,ang,L,w,tipr=0.0):
    a=math.radians(ang); dx,dy=math.cos(a),math.sin(a); nx,ny=-dy,dx
    tx,ty=bx+L*dx,by+L*dy
    def p(x,y): return f"{x:.1f} {y:.1f}"
    c1=(bx+0.2*L*dx+w*nx, by+0.2*L*dy+w*ny); c2=(tx-0.12*L*dx+0.42*w*nx, ty-0.12*L*dy+0.42*w*ny)
    c3=(tx-0.12*L*dx-0.42*w*nx, ty-0.12*L*dy-0.42*w*ny); c4=(bx+0.2*L*dx-w*nx, by+0.2*L*dy-w*ny)
    return f"M{p(bx,by)} C{p(*c1)} {p(*c2)} {p(tx,ty)} C{p(*c3)} {p(*c4)} {p(bx,by)}Z"
def _old(bx,by,ang,L,w,tipr=0.0):
    a=math.radians(ang); dx,dy=math.cos(a),math.sin(a); nx,ny=-dy,dx
    tx,ty=bx+L*dx,by+L*dy
    def p(x,y): return f"{x:.1f} {y:.1f}"
    c1=(bx+0.30*L*dx+w*nx, by+0.30*L*dy+w*ny); c2=(tx-0.10*L*dx+0.55*w*nx, ty-0.10*L*dy+0.55*w*ny)
    c3=(tx-0.10*L*dx-0.55*w*nx, ty-0.10*L*dy-0.55*w*ny); c4=(bx+0.30*L*dx-w*nx, by+0.30*L*dy-w*ny)
    return f"M{p(bx,by)} C{p(*c1)} {p(*c2)} {p(tx,ty)} C{p(*c3)} {p(*c4)} {p(bx,by)}Z"
O='#FF7A3D'; S='#EC5F22'; SD='#D94E15'; C='#FFE9D6'; INK='#2A2140'; LID='#F2672A'
# back scales: (base x,y, angle, len, width), drawn bottom to top so upper overlap lower
back=[(82,170,135,36,15),(78,150,147,40,16),(76,128,160,42,17),(78,106,174,42,17),(86,86,190,42,17),(98,68,208,40,16)]
crest=[(112,62,200,42,16),(130,56,212,38,15),(146,60,228,30,12)]
body="M62 182 C42 150 40 100 62 70 C82 42 125 36 145 58 C155 70 158 86 160 94 C166 98 174 100 177 106 C181 114 175 121 166 121 C158 122 155 126 152 132 C162 150 162 175 150 186 C130 196 80 196 62 182Z"
mask="M92 112 C90 98 100 90 112 94 C126 100 142 102 156 101 C166 102 175 104 177 108 C180 116 174 121 166 121 C158 123 150 128 140 129 C116 133 94 128 92 112Z"
belly="M104 134 C94 152 94 178 114 187 C134 194 152 182 151 152 C150 142 148 136 146 132 C132 136 116 136 104 134Z"
tail="M72 174 C52 182 28 178 14 162 C10 184 40 200 76 190Z"
def svg(face='bored'):
    out=[]
    out.append(f'<ellipse cx="108" cy="194" rx="56" ry="5" fill="#2A2140" opacity="0.10"/>')
    out.append(f'<path d="{tail}" fill="{O}"/><path d="M16 170 C30 184 52 188 72 182" fill="none" stroke="{S}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="{body}" fill="{O}"/>')
    for b in back:
        bx,by,a,L,w=b
        out.append(f'<path d="{leaf(bx,by,a+9,L*1.02,w*0.85)}" fill="{SD}"/>')
        out.append(f'<path d="{leaf(*b)}" fill="{S}"/>')
    for b in crest:
        out.append(f'<path d="{leaf(*b)}" fill="{S}"/>')
    out.append(f'<path d="{belly}" fill="{C}"/><path d="{mask}" fill="{C}"/>')
    out.append(f'<ellipse cx="173" cy="107" rx="6" ry="4.6" fill="{S}"/>')
    # arms
    out.append(f'<path d="M92 134 C78 142 76 160 88 165 C95 167 99 158 97 149" fill="{O}" stroke="{S}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="M150 140 C161 150 165 167 157 173 C151 176 148 167 150 157" fill="{O}" stroke="{S}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')
    # feet
    out.append(f'<path d="M74 190 C74 180 104 178 106 190 C106 196 76 197 74 190Z" fill="{O}" stroke="{S}" stroke-width="3"/>')
    out.append(f'<path d="M124 190 C124 181 150 180 152 190 C152 196 126 197 124 190Z" fill="{S}"/>')
    # eyes
    for (cx,cy,r,pr) in [(112,90,11,5.6),(148,88,9,4.6)]:
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff"/><circle cx="{cx+1.5}" cy="{cy+3}" r="{pr}" fill="{INK}"/>')
        if face=='bored':
            out.append(f'<path d="M{cx-r-1} {cy+0.5} A{r+1} {r+1} 0 0 1 {cx+r+1} {cy+0.5}Z" fill="{LID}"/>')
    out.append(f'<path d="M99 72 Q111 63 124 69" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M140 73 Q150 70 159 72" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M125 110 Q126 113 129 113 Q138 119 148 113" fill="none" stroke="{INK}" stroke-width="3.6" stroke-linecap="round"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600"><rect width="200" height="200" fill="#fff"/>{"".join(out)}</svg>'
open('okio.svg','w').write(svg())
