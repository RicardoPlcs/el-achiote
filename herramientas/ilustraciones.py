"""Genera las ilustraciones SVG de los platillos (vista desde arriba)."""
import math, random, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'img'
f = lambda v: f'{v:.0f}'

class D:
    def __init__(s, w, h, seed): s.w, s.h, s.o = w, h, []; s.r = random.Random(seed)
    def add(s, x): s.o.append(x)
    def circ(s, x, y, r, c, extra=''): s.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{c}" {extra}/>')
    def sombra(s, x, y, r, ry=None, o=.28): s.add(f'<ellipse cx="{f(x+r*.05)}" cy="{f(y+r*.09)}" rx="{f(r)}" ry="{f(ry or r)}" fill="#25000f" opacity="{o}"/>')
    def blob(s, x, y, rx, ry, c, j=.04, n=14, rot=0, extra=''):
        p = []
        for i in range(n):
            a = i/n*math.tau; k = 1+s.r.uniform(-j, j)
            u, v = math.cos(a)*rx*k, math.sin(a)*ry*k
            p.append((x+u*math.cos(rot)-v*math.sin(rot), y+u*math.sin(rot)+v*math.cos(rot)))
        m = lambda a, b: ((a[0]+b[0])/2, (a[1]+b[1])/2)
        st = m(p[-1], p[0]); d = f'M{f(st[0])} {f(st[1])}'
        for i in range(n):
            e = m(p[i], p[(i+1) % n]); d += f'Q{f(p[i][0])} {f(p[i][1])} {f(e[0])} {f(e[1])}'
        s.add(f'<path d="{d}Z" fill="{c}" {extra}/>')
    def carne(s, x, y, rx, ry, n, g=1, rot=0):
        s.blob(x, y+6*g, rx*1.04, ry*1.04, '#3d0d05', .05, rot=rot, extra='opacity=".45"')
        s.blob(x, y, rx, ry, '#7c1f0a', .05, rot=rot)
        capas = [('#8f280c', 10), ('#a9350f', 10), ('#c24a14', 9), ('#d8601b', 8), ('#e97a27', 7), ('#f49a45', 4)]
        for k, (c, w) in enumerate(capas):
            esc = 1-k*.055; d = ''
            for _ in range(n//6):
                a = s.r.uniform(0, math.tau); q = math.sqrt(s.r.random())*.93*esc
                u, v = math.cos(a)*rx*q, math.sin(a)*ry*q
                cx, cy = x+u*math.cos(rot)-v*math.sin(rot), y+u*math.sin(rot)+v*math.cos(rot)
                t = math.sin(cx/(70*g))*1.3+math.cos(cy/(60*g))*1.2+s.r.uniform(-.7, .7)
                L = s.r.uniform(14, 34)*g; b = s.r.uniform(-9, 9)*g
                dx, dy = math.cos(t)*L, math.sin(t)*L
                d += f'M{f(cx-dx/2)} {f(cy-dy/2)}q{f(dx/2-dy/L*b)} {f(dy/2+dx/L*b)} {f(dx)} {f(dy)}'
            s.add(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w*g:.1f}" stroke-linecap="round"/>')
    def cebolla(s, x, y, rx, ry, n, g=1):
        for _ in range(n):
            a = s.r.uniform(0, math.tau); q = math.sqrt(s.r.random())
            cx, cy = x+math.cos(a)*rx*q, y+math.sin(a)*ry*q
            R = s.r.uniform(16, 34)*g; t = s.r.uniform(0, 360); ab = s.r.uniform(1.5, 3.6)
            ex, ey = R*math.cos(ab), R*.8*math.sin(ab); big = int(ab > math.pi)
            d = f'M{R:.1f} 0A{R:.1f} {R*.8:.1f} 0 {big} 1 {ex:.1f} {ey:.1f}'
            s.add(f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(t)})" fill="none" stroke-linecap="round"><path d="{d}" transform="translate(1 3)" stroke="#4a0a12" opacity=".4" stroke-width="{8*g:.1f}"/><path d="{d}" stroke="#c81f74" stroke-width="{8*g:.1f}"/><path d="{d}" stroke="#f79cc6" stroke-width="{3.4*g:.1f}"/></g>')
    def tortilla(s, x, y, r, sombra=True):
        if sombra: s.sombra(x, y, r)
        s.blob(x, y, r, r, '#d9a24f', .012, 20); s.blob(x, y, r*.965, r*.965, '#f3cf85', .012, 20)
        for _ in range(26):
            a = s.r.uniform(0, math.tau); q = math.sqrt(s.r.random())*r*.88
            z = s.r.uniform(.02, .07)*r
            s.blob(x+math.cos(a)*q, y+math.sin(a)*q, z*1.4, z, s.r.choice(['#c98a3a', '#b87431', '#e2b361']), .2, 8, s.r.uniform(0, 3), 'opacity=".6"')
    def limon(s, x, y, r, t=0):
        s.sombra(x, y, r); s.circ(x, y, r, '#4f8a1e'); s.circ(x, y, r*.9, '#eef5c4'); 
        for i in range(8):
            a = t+i/8*math.tau; b = a+math.tau/8*.86; R = r*.82
            s.add(f'<path d="M{x+math.cos((a+b)/2)*r*.09:.1f} {y+math.sin((a+b)/2)*r*.09:.1f}L{x+math.cos(a)*R:.1f} {y+math.sin(a)*R:.1f}A{R:.1f} {R:.1f} 0 0 1 {x+math.cos(b)*R:.1f} {y+math.sin(b)*R:.1f}Z" fill="#b5d548" stroke="#b5d548" stroke-width="{r*.05:.1f}" stroke-linejoin="round"/>')
    def habanero(s, x, y, g=1, t=0, c='#ff8a12'):
        s.add(f'<g transform="translate({f(x)} {f(y)}) rotate({t}) scale({g})"><path d="M-34 8C-40-24-18-36 0-34 20-36 40-22 35 8 30 34 14 40 3 56-8 40-28 36-34 8Z" fill="#25000f" opacity=".3" transform="translate(4 8)"/><path d="M-34 8C-40-24-18-36 0-34 20-36 40-22 35 8 30 34 14 40 3 56-8 40-28 36-34 8Z" fill="{c}"/><path d="M8-30C26-24 32-8 26 12 20 28 10 34 3 52 12 20 14-8 8-30Z" fill="#d95706" opacity=".7"/><path d="M-24-12C-22-22-14-26-8-26" stroke="#ffe0a8" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-14-33C-6-42 8-42 15-33 6-28-6-28-14-33Z" fill="#4c7d1f"/><path d="M0-37C0-48 6-54 12-58" stroke="#4c7d1f" stroke-width="6" stroke-linecap="round" fill="none"/></g>')
    def hoja(s, x, y, L, W, t):
        # hoja de plátano con nervadura y bordes rasgados
        def ancho(u): return W*math.sin(math.pi*min(1, max(0, u))**.8)**.55
        N = 30; a, b = [], []
        for i in range(N+1):
            u = i/N; h = ancho(u); X = (u-.5)*L
            a.append((X, -h*(1+s.r.uniform(-.03, .02)))); b.append((X, h*(1+s.r.uniform(-.03, .02))))
        def ras(p, sg):
            q = []
            for i, (X, Y) in enumerate(p):
                q.append((X, Y))
                if i in (6, 11, 17, 22) : q += [(X+L*.006-sg*0, Y*s.r.uniform(.6, .8)), (X+L*.02, Y*.99)]
            return q
        pts = ras(a, -1)+ras(b, 1)[::-1]
        d = 'M'+'L'.join(f'{f(X)} {f(Y)}' for X, Y in pts)+'Z'
        s.add(f'<g transform="translate({f(x)} {f(y)}) rotate({t})"><path d="{d}" fill="#25000f" opacity=".3" transform="translate(10 18)"/><path d="{d}" fill="#2f7d32" stroke="#2f7d32" stroke-width="6" stroke-linejoin="round"/>')
        o = cl = ''
        for i in range(2, 78):
            u = i/80; h = ancho(min(1, u+.04))*.95; X = (u-.5)*L
            for sg in (-1, 1):
                seg = f'M{f(X)} 0Q{f(X+h*.12)} {f(sg*h*.6)} {f(X+h*.26)} {f(sg*h*.93)}'
                if i % 2: o += seg
                else: cl += seg
        s.add(f'<path d="{o}" stroke="#1f6328" stroke-width="5" fill="none" opacity=".75"/><path d="{cl}" stroke="#57a544" stroke-width="3" fill="none" opacity=".7"/>')
        s.add(f'<path d="M{f(-L*.54)} 0L{f(L*.48)} 0" stroke="#1f6328" stroke-width="20" stroke-linecap="round"/><path d="M{f(-L*.54)} -2L{f(L*.48)} -2" stroke="#a9cf66" stroke-width="11" stroke-linecap="round"/></g>')
    def plato(s, x, y, r, c=('#7a3416', '#a24c20', '#8a3c19')):
        s.sombra(x, y, r, o=.38); s.circ(x, y, r, c[0]); s.circ(x, y, r*.975, c[1]); s.circ(x, y, r*.83, c[0]); s.circ(x, y, r*.815, c[2])
        n = 40
        for i in range(n):
            a = i/n*math.tau; s.circ(x+math.cos(a)*r*.9, y+math.sin(a)*r*.9, r*.018, '#f3cf85')
    def guarda(s, nombre, fondo=None):
        bg = f'<rect width="{s.w}" height="{s.h}" fill="{fondo}"/>' if fondo else ''
        (OUT/f'{nombre}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}">{bg}{"".join(s.o)}</svg>')

def taco(d, x, y, r, n=150):
    d.tortilla(x, y, r); g = r/150
    d.carne(x, y, r*.66, r*.5, n, g*1.05, d.r.uniform(-.6, .6)); d.cebolla(x, y-r*.05, r*.36, r*.24, 7, g*1.1)

# Portada
d = D(1200, 1100, 7)
d.hoja(610, 300, 1250, 215, -24); d.hoja(640, 800, 1300, 220, 16)
d.plato(600, 540, 390)
d.carne(600, 530, 290, 262, 1500, 1.25); d.cebolla(590, 500, 150, 120, 34, 1.5)
taco(d, 1010, 850, 165); taco(d, 790, 925, 150)
d.limon(215, 800, 74, .3); d.limon(318, 905, 62, 1); d.habanero(250, 225, 1.35, -35); d.habanero(370, 150, 1.1, 30, '#f2650c'); d.habanero(985, 235, 1.2, 60)
d.guarda('portada')

F = '#f6d9b8'
d = D(400, 400, 3); taco(d, 200, 200, 158, 240); d.guarda('taco', F)
d = D(400, 400, 4); d.plato(200, 200, 180); [taco(d, x, y, 76, 100) for x, y in ((200, 120), (128, 238), (272, 238))]; d.guarda('orden', F)
d = D(400, 400, 5); d.sombra(200, 205, 165, 110); d.blob(200, 180, 168, 104, '#b5691f', .02, 18); d.blob(200, 172, 160, 96, '#dd9a45', .02, 18); d.blob(200, 222, 164, 92, '#f3d9a2', .02, 18); d.carne(200, 226, 148, 72, 420, 1); d.cebolla(200, 222, 96, 34, 13, 1); d.guarda('torta', F)
d = D(400, 400, 6)
for x, y in ((135, 150), (265, 255)):
    d.tortilla(x, y, 112); d.blob(x, y, 92, 90, '#3b1a14', .05); d.carne(x, y, 70, 64, 190, .8); d.cebolla(x, y, 42, 36, 8, .85)
d.guarda('panucho', F)
d = D(400, 400, 8); d.hoja(200, 200, 430, 150, -28); d.carne(200, 200, 128, 104, 520, 1.05); d.cebolla(290, 285, 30, 22, 6, .9); d.habanero(95, 300, .75, 25); d.guarda('kilo', F)
d = D(400, 400, 9); d.plato(200, 200, 165); d.circ(200, 200, 134, '#a8185c'); d.cebolla(200, 200, 112, 112, 75, 1.05); d.guarda('cebolla', F)
d = D(400, 400, 10); d.plato(200, 200, 165); d.circ(200, 200, 134, '#d9480b'); d.blob(195, 195, 112, 108, '#ee6a12', .06)
for _ in range(70):
    a = d.r.uniform(0, 6.28); q = math.sqrt(d.r.random())*118; d.blob(200+math.cos(a)*q, 200+math.sin(a)*q, 8, 4, d.r.choice(['#ffd27a', '#ffb13d', '#b93306', '#4c7d1f']), .2, 7, d.r.uniform(0, 3))
d.habanero(205, 190, 1.05, 20); d.guarda('salsa', F)
d = D(400, 400, 12); d.sombra(200, 200, 160); d.blob(200, 200, 160, 160, '#b8681c', .02, 22); d.blob(200, 200, 150, 150, '#e59a35', .02, 22)
for _ in range(34):
    a = d.r.uniform(0, 6.28); q = math.sqrt(d.r.random())*140; d.circ(200+math.cos(a)*q, 200+math.sin(a)*q, d.r.uniform(4, 11), '#f4b95a')
d.blob(200, 200, 118, 114, '#3b1a14', .05); d.carne(200, 198, 98, 92, 360, 1); d.cebolla(200, 195, 58, 50, 12, 1.05); d.guarda('tostada', F)
d = D(400, 400, 13); d.hoja(200, 200, 440, 150, -20)
d.add('<g transform="rotate(-20 200 200)"><rect x="78" y="136" width="252" height="140" rx="34" fill="#25000f" opacity=".3"/><rect x="74" y="126" width="252" height="140" rx="34" fill="#c98a35"/><rect x="74" y="126" width="252" height="130" rx="34" fill="#f0c877"/><path d="M96 150C150 138 250 138 304 150" stroke="#fbe3ac" stroke-width="8" stroke-linecap="round" fill="none"/></g>')
d.carne(200, 196, 84, 34, 230, .85, -.35); d.cebolla(200, 190, 54, 18, 7, .85); d.guarda('tamal', F)
d = D(400, 400, 14); d.plato(200, 200, 180)
for y, s in ((150, 1), (252, -1)):
    d.add(f'<g transform="rotate(-14 200 {y})"><rect x="76" y="{y-34}" width="228" height="84" rx="38" fill="#25000f" opacity=".35"/><rect x="72" y="{y-42}" width="228" height="84" rx="38" fill="#d9aa62"/><rect x="72" y="{y-42}" width="228" height="74" rx="36" fill="#f5dca6"/><path d="M96 {y+6}C150 {y-14} 210 {y+16} 262 {y-8}" stroke="#d9aa62" stroke-width="5" fill="none"/></g>')
    for _ in range(13): d.blob(200+d.r.uniform(-90, 50), y+d.r.uniform(-18, 18), d.r.uniform(5, 11), 5, '#b87431', .2, 8, 0, 'opacity=".65"')
    d.carne(296, y-24, 24, 34, 70, .75, -.25)
d.guarda('burrito', F)
def vaso(nom, c1, c2, semilla):
    d = D(400, 400, semilla); d.sombra(200, 200, 138); d.circ(200, 200, 138, '#fff', 'opacity=".9"'); d.circ(200, 200, 128, c1); d.blob(196, 194, 108, 104, c2, .05)
    for x, y, t in ((150, 160, 12), (235, 150, 40), (190, 245, 70), (262, 232, 20)):
        d.add(f'<rect x="{x-30}" y="{y-30}" width="60" height="60" rx="10" fill="#fff" opacity=".34" stroke="#fff" stroke-width="4" transform="rotate({t} {x} {y})"/>')
    return d
d = vaso('j', '#6d0526', '#99103c', 1); d.guarda('jamaica', F)
d = vaso('h', '#e3cda6', '#f6ead0', 2)
for _ in range(60):
    a = d.r.uniform(0, 6.28); q = math.sqrt(d.r.random())*110; d.circ(200+math.cos(a)*q, 200+math.sin(a)*q, 2.5, '#9a5a24')
d.guarda('horchata', F)
