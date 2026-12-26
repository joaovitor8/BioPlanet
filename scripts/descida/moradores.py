"""Quem vive ou ficou debaixo da terra. Roda dentro de chao.py e usa a parede que ele cavou. Os tamanhos são de ilustração, não de escala."""

def junta(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    C.view_layer.objects.active = objs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = C.object; o.data.transform(o.matrix_world); m = o.data; D.objects.remove(o)
    return m
B3, F3 = bola(3)
esfera = lambda mat, pos, raios, giro=(0, 0, 0): poe(malha('e', B3 * raios, F3, mat), pos, giro)
fio = lambda mat, pts, r: poe(tubo('f', [(np.array(pts, float), np.interp(np.linspace(0, 1, len(pts)), np.linspace(0, 1, len(r)), r))], mat, 2))
luz = lambda x, y, z, w, cor, raio=.12: (lambda l: (setattr(l, 'energy', w), setattr(l, 'color', lin(cor)), setattr(l, 'shadow_soft_size', raio), poe(l, (x, y, z))))(D.lights.new('p', 'POINT'))
deitado = lambda dx, dz: (np.pi / 2, -np.arctan2(dz, dx), 0) # de costas para quem olha, virado para onde anda

# ---------- saúvas e o fungo que elas plantam ----------
m, t, b = material('formiga', '#8a3216', .32, Coat_Weight=.4)
varia(t, b, '#6d220e', '#b04a20')
def formiga(passo_da_perna):
    p = [esfera(m, (-.36, 0, .2), (.22, .17, .16)), esfera(m, (-.1, 0, .17), (.055, .045, .06)), esfera(m, (.1, 0, .2), (.16, .09, .1)), esfera(m, (.36, 0, .2), (.14, .17, .12))]
    for l in (-1, 1):
        for i, (x, a) in enumerate(((.0, -.75), (.1, .05), (.2, .8))):
            a += passo_da_perna * (.22 if (i + (l > 0)) % 2 else -.22); d = np.array([np.sin(a), l * np.cos(a)])
            p.append(fio(m, [(x, l * .07, .17), (*(np.array([x, 0]) + d * .26), .3), (*(np.array([x, 0]) + d * .5), .02)], [.022, .017, .009]))
        p += [fio(m, [(.46, l * .08, .23), (.6, l * .2, .32), (.82, l * .17, .2)], [.012, .01, .008]), fio(m, [(.46, l * .06, .16), (.58, l * .07, .14), (.6, l * .01, .13)], [.03, .024, .008])]
    return junta(p)
BICHOS = [] # onde acendem as luzes douradas
FORMIGAS = [formiga(1), formiga(-1), formiga(.2)]
mf, t, b = material('fungo', '#a3967a', 1); varia(t, b, '#4a4335', '#8d8370', 22); relevo(t, b, 48, 1, .05, 3)
cacho = [malha('fungo', B3 * (1 + .2 * ondas(B3, 4, k, 3) + .1 * ondas(B3, 3, k + 9, 9))[:, None], F3, mf) for k in range(4)]
pedaco = [malha('pedaco', [(np.cos(a) * r, np.sin(a) * r, .12 * np.cos(2 * a)) for a, r in zip(np.linspace(0, 6.28, 12, endpoint=False), np.random.default_rng(k).uniform(.7, 1.1, 12))] + [(0, 0, .1)], [(i, (i + 1) % 12, 12) for i in range(12)], folha) for k in range(3)]
for n, (cx, cz, rx, rz) in enumerate(CAMARAS):
    for k in range(5): a = k * 2.4 + n; poe(cacho[(k + n) % 4], (cx + rx * .36 * np.cos(a), .3 - .05 * k, cz - rz * .2 + rz * .3 * np.sin(a)), rng.uniform(0, 6, 3), rz * rng.uniform(.42, .62))
    luz(cx, -.12, cz + rz * .2, 2.6, '#ffb45c'); BICHOS += [(cx + rx * .72 * np.cos(a), -.02, cz + rz * .72 * np.sin(a)) for a in rng.uniform(0, 6.3, 9)]
    for _ in range(4): a = rng.uniform(0, 6.3); poe(FORMIGAS[rng.integers(3)], (cx + rx * .5 * np.cos(a), .06, cz + rz * .45 * np.sin(a)), deitado(np.cos(a + 1.4), np.sin(a + 1.4)), .1)
for g in GALERIAS:
    trecho = np.linalg.norm(np.diff(g, axis=0), axis=1); s_ = np.r_[0, trecho.cumsum()]
    for d in np.arange(.14, s_[-1] - .1, .2):
        d += rng.uniform(-.05, .05); x, z = np.interp(d, s_, g[:, 0]), np.interp(d, s_, g[:, 1]); q = np.array([np.interp(d + .04, s_, g[:, 0]), np.interp(d + .04, s_, g[:, 1])]) - (x, z); desce = rng.random() < .72; q = q if desce else -q; q /= np.linalg.norm(q)
        x += -q[1] * .035; z += q[0] * .035; y = na_parede(x, z) - .035; poe(FORMIGAS[rng.integers(3)], (x, y, z), deitado(*q), rng.uniform(.095, .12)); BICHOS.append((x, y - .06, z + .012))
        if desce and rng.random() < .75: poe(pedaco[rng.integers(3)], (x + q[0] * .035, y - .05, z + q[1] * .035), (np.pi / 2 + rng.uniform(-.5, .5), rng.uniform(0, 6), 0), rng.uniform(.045, .06))

# ---------- minhocuçu ----------
m, t, b = material('minhoca', '#b3685a', .3, Coat_Weight=.7, Subsurface_Weight=.25); b.inputs['Subsurface Radius'].default_value = (.03, .012, .008); varia(t, b, '#5e322c', '#96604f', 6)
for g in MINHOCAS:
    p = np.array([[np.interp(k, np.linspace(0, 1, len(g)), g[:, c]) for c in (0, 1)] for k in np.linspace(0, 1, 260)]); k = np.linspace(0, 1, 260)
    r = .038 * np.minimum(1, np.minimum(k, 1 - k) * 9 + .25) * (1 + .09 * np.sin(np.arange(260) * np.pi / 2)) * (1 + .22 * np.exp(-((k - .2) / .035) ** 2)); BICHOS += [(p[i, 0], na_parede(*p[i]) - .075, p[i, 1]) for i in range(12, 260, 26)]; poe(tubo('minhoca', [(np.c_[p[:, 0], [na_parede(*q) - .02 for q in p], p[:, 1]], r)], m, 5))

# ---------- tatu dormindo ----------
m, t, b = material('casco', '#7d6a58', .6); r = varia(t, b, '#463a30', '#8d7862', 8); g = no(t, 'ShaderNodeNewGeometry'); v = no(t, 'ShaderNodeTexVoronoi', Scale=42); u = no(t, 'ShaderNodeBump', Strength=.7, Distance=.012); t.links.new(g.outputs['Position'], v.inputs['Vector']); t.links.new(v.outputs['Distance'], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
pele, *_ = material('pele', '#8f6c58', .7); V5, F5 = bola(6); x = V5[:, 0]; dobra = np.where(np.abs(x + .02) < .42, np.abs(np.sin((x + .02) * 23)) ** .5, 1) * .07 + .93
dorso = V5 * dobra[:, None] * (.4, .27, .27); dorso[:, 2] = np.where(dorso[:, 2] < 0, dorso[:, 2] * .55, dorso[:, 2])
tx, tz = TOCA[0] + .02, TOCA[1] - .17
tatu = [poe(malha('dorso', dorso, F5, m), (0, 0, 0)), esfera(m, (-.45, -.13, -.03), (.17, .1, .09), (0, -.35, 0)), esfera(pele, (-.6, -.15, -.09), (.11, .045, .04), (0, -.35, 0)), esfera(material('focinho', '#4a332a', .4)[0], (-.7, -.155, -.125), (.018, .02, .018))]
tatu += [esfera(pele, (-.39 + .05 * k, -.13 - .07 * k, .09), (.036, .016, .085), (0, .3 + .25 * k, 0)) for k in (0, 1)] + [esfera(pele, (a, -.2, -.12), (.09, .045, .04), (0, .1, 0)) for a in (-.26, .2)]
k = np.linspace(0, 1, 70); tatu.append(poe(tubo('rabo', [(np.c_[.36 + .3 * np.sin(k * 2.6), -.08 - .14 * k, -.08 - .07 * np.sin(k * 3) + .02 * k], (.052 - .042 * k) * (1 + .1 * np.sin(np.arange(70) * 1.57)))], m, 5)))
tatu.append(esfera(material('olho', '#1a120d', .2)[0], (-.5, -.225, -.03), (.014, .008, .005))); poe(junta(tatu), (tx + .1, .16, tz), (0, 0, .1), .98)
luz(TOCA[0] - .35, -.55, TOCA[1] + .25, 9, '#ffb868', .25); BICHOS += [(TOCA[0] + .1 + .62 * np.cos(a), -.1, TOCA[1] - .08 + .3 * np.sin(a)) for a in rng.uniform(0, 6.3, 16)]
palhinha = [(np.array([(cx_ + dx * a, .1 + rng.uniform(-.12, .15), TOCA[1] - .33 + .08 * ((cx_ - TOCA[0]) / .6) ** 2 + dz * a) for a in (-1, 0, 1)]), [.005, .005, .003]) for cx_, dx, dz in zip(rng.uniform(TOCA[0] - .58, TOCA[0] + .58, 420), rng.uniform(.04, .13, 420), rng.normal(0, .03, 420))]
poe(tubo('ninho', palhinha, palha, 1))

# ---------- dinossauro, na pose em que quase todos são achados: o pescoço puxado para trás ----------
osseo, t, b = material('osso', '#e6d3ad', .65); varia(t, b, '#7d6c54', '#c9bda4', 5); relevo(t, b, 30, .7, .015)
def poe_osso(p, r, fundo_=.35): p = np.array(p, float); poe(tubo('osso', [(np.c_[p[:, 0], [na_frente(*q) - max(r) * fundo_ for q in p], p[:, 1]], r)], osseo, 5))
def longo(a, b_, r): a, b_ = np.array(a), np.array(b_); k = np.linspace(0, 1, 13); n = np.array([-(b_ - a)[1], (b_ - a)[0]]) * .035; poe_osso([a + (b_ - a) * q + n * np.sin(q * np.pi) for q in k], r * np.array([.55, 1.45, 1.6, 1.15, .85, .75, .72, .75, .85, 1.1, 1.5, 1.3, .5]))
corda = np.r_[0, np.linalg.norm(np.diff(ESPINHA, axis=0), axis=1).cumsum()]; total = corda[-1]; na = lambda d: np.array([np.interp(d, corda, ESPINHA[:, c]) for c in (0, 1)])
vert = [malha('vertebra', np.vstack([B3 * (.5, .42, .42) * (1 - .25 * np.exp(-(B3[:, :1] / .35) ** 2)), B3 * (.26, .12, alto) + (.08, 0, .55 * alto + .25)]), np.vstack([F3, F3 + len(B3)]), osseo) for alto in (.55, .85)]
d, quadril = .0, 2.55
while d < total:
    k = np.exp(-((d - quadril) / 1.15) ** 2); tam = .045 + .085 * k + .03 * (d > quadril) * (d < total - .3); p, q = na(d), na(d + .03) - na(d - .03); q /= np.linalg.norm(q) + 1e-9
    poe(vert[int(k > .4)], (p[0], na_frente(*p) - tam * .15, p[1]), (0, -np.arctan2(-q[1], -q[0]), 0), tam); d += tam * .98
ombro = corda[np.argmin(np.linalg.norm(ESPINHA - (OMBRO + (0, .1)), axis=1))]
for i, d in enumerate(np.linspace(quadril + .42, ombro - .02, 12)):
    p, q = na(d), na(d + .03) - na(d - .03); q /= np.linalg.norm(q); n = np.array([-q[1], q[0]]) * np.sign(q[0]) * 1; n = n if n[1] < 0 else -n; c = .3 + .42 * np.sin((i + 1.5) / 14 * np.pi)
    poe_osso([p + n * c * a - q * c * b_ for a, b_ in ((.02, 0), (.25, .13), (.55, .27), (.82, .3), (1, .22))], np.array([.024, .025, .023, .019, .01]), .6)
for (a, b_), r in zip(MEMBROS, (.062, .05, .036, .06, .046, .034, .032, .024, .034, .03)): longo(a, b_, r)
for pe, giro in ((MEMBROS[2][1], -2.5), (MEMBROS[5][1], -2.75), (MEMBROS[7][1], 3.5)):
    e = .55 if pe is MEMBROS[7][1] else 1
    for k, a in enumerate((-.42, -.05, .32)):
        u_ = np.array([np.cos(giro + a), np.sin(giro + a)]); q = np.array(pe) + u_ * .03
        for l, r in ((.15, .02), (.12, .017), (.1, .015)): poe_osso([q, q + u_ * l * e * .5, q + u_ * l * e * .92], np.array([1.25, .8, 1.2]) * r * e); q = q + u_ * l * e
        poe_osso([q, q + u_ * .05 * e, q + u_ * .11 * e + (0, -.02)], np.array([1.4, 1, .15]) * .015 * e)
def chapa(linhas, pos, giro, tam=1.0, grosso_=.03):
    c = D.curves.new('chapa', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = grosso_; c.bevel_depth = .014; c.bevel_resolution = 3; c.materials.append(osseo)
    for l in linhas: s_ = c.splines.new('NURBS'); s_.points.add(len(l) - 1); s_.points.foreach_set('co', np.c_[np.array(l, float) * tam, np.zeros(len(l)), np.ones(len(l))].astype(np.float32).ravel()); s_.use_cyclic_u = True; s_.order_u = 3; s_.resolution_u = 8
    poe(c, pos, (np.pi / 2, giro, 0))
oval = lambda x, z, a, b_, g=0: [(x + a * np.cos(k) * np.cos(g) - b_ * np.sin(k) * np.sin(g), z + a * np.cos(k) * np.sin(g) + b_ * np.sin(k) * np.cos(g)) for k in np.linspace(0, 6.283, 8, endpoint=False)]
cranio = [(0, .02), (-.01, .15), (-.08, .23), (-.2, .25), (-.34, .215), (-.5, .165), (-.66, .12), (-.76, .05), (-.74, -.01), (-.5, -.015), (-.3, -.02), (-.15, -.045), (-.05, -.09), (0, -.05)]
hx, hz = NUCA + (.02, .06); hy = min(na_frente(hx + q, hz + .1) for q in (0, .3, .6)) - .03; virada = np.radians(158)
chapa([cranio, oval(-.21, .14, .058, .058), oval(-.38, .085, .075, .045, -.2), oval(-.63, .065, .035, .022, -.4), oval(-.075, .075, .032, .065, .15)], (hx, hy, hz), virada, 1.12)
queixo = [(0, -.12), (-.1, -.09), (-.3, -.075), (-.55, -.06), (-.72, -.045), (-.73, -.08), (-.55, -.115), (-.3, -.15), (-.12, -.19), (-.01, -.18)]; chapa([queixo, oval(-.2, -.125, .05, .018, -.12)], (hx, hy + .01, hz), virada - .24, 1.12, .022)
gira_ = lambda x, z, a: (hx + 1.12 * (x * np.cos(a) + z * np.sin(a)), hz + 1.12 * (-x * np.sin(a) + z * np.cos(a)))
for k in np.linspace(0, 1, 15):
    for x, z, dz, a in ((-.73 + .44 * k, -.008, -.07 + .03 * k, virada), (-.71 + .4 * k, -.05 - .025 * k, .06 - .025 * k, virada - .24)): p = [gira_(x, z, a), gira_(x + .004, z + dz * .5, a), gira_(x + .012, z + dz, a)]; poe(tubo('dente', [(np.array([(q[0], hy - .02, q[1]) for q in p]), [.014, .01, .001])], osseo, 2))
chapa([[(-.3, .02), (-.2, .15), (0, .19), (.22, .16), (.34, .05), (.2, -.03), (.06, -.05), (-.08, -.04), (-.2, -.03)]], (COXA[0], na_frente(*COXA) - .03, COXA[1] + .02), .06, .95, .02)
longo(OMBRO + (.34, .1), OMBRO + (-.06, -.06), .032)

# ---------- amonites ----------
m, t, b = material('amonite', '#b88a58', .45, Coat_Weight=.3); varia(t, b, '#4a3a2c', '#9c8564', 6); relevo(t, b, 45, .5, .01)
a, c = np.meshgrid(np.linspace(0, 6.283 * 3.4, 900), np.linspace(0, 6.283, 28, endpoint=False), indexing='ij'); R0 = np.exp(.148 * (a - a.max())); g = .235 * R0 * (1 + .12 * np.abs(np.sin(a * 9)) ** .7)
v = np.stack([(R0 * .77 + g * np.cos(c)) * np.cos(a), -g * 1.1 * np.sin(c), (R0 * .77 + g * np.cos(c)) * np.sin(a)], -1).reshape(-1, 3); i = np.arange(900 * 28).reshape(900, 28); n = np.roll(i, -1, 1)
caracol = malha('amonite', v, np.c_[i[:-1].ravel(), i[1:].ravel(), n[1:].ravel(), n[:-1].ravel()], m)
for x, z, r, k in ((-3.0, -10.55, .46, .4), (-3.45, -9.75, .2, 2), (3.35, -11.1, .3, 3.6), (-1.55, -11.2, .24, 5), (3.1, -7.7, .24, 1), (-2.7, -7.75, .17, 4)): poe(caracol, (x, na_frente(x, z) - r * .12, z), (0, k, 0), r)
