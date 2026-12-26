"""O corte da terra: um ipê, o capim e tudo o que existe embaixo, numa imagem só de 8 m de largura por 18 m de altura.
blender -b --factory-startup -P chao.py -- saida.png largura amostras [topo base]"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from comum import *

SAIDA, LARG, AMOSTRAS = ARGS[0], int(ARGS[1]), int(ARGS[2])
TOPO, BASE = (float(ARGS[3]), float(ARGS[4])) if len(ARGS) > 4 else (4.6, -13.4)
s = comeca(LARG, round(LARG * (TOPO - BASE) / 8), AMOSTRAS, SAIDA)
cam = D.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(8, TOPO - BASE); s.camera = poe(cam, (0, -20, (TOPO + BASE) / 2), (np.pi / 2, 0, 0))
# a mesma luz do vale: sol baixo, da esquerda, raspando na parede como nas fotos de satélite, e o azul do céu nas sombras
SOL, CEU, EXPO = (float(v) for v in os.environ.get('LUZ', '3.2 .32 .5').split()); sol((.86, .38, -.34), SOL, '#ffcfa0', 1.2); sol((-.35, 1, -.12), .22, '#7fa6e0', 20); ambiente('#4f82c8', CEU); s.view_settings.exposure = EXPO
IPE = 1.35

# ---------- por onde passam as galerias, as tocas e os ossos: tudo isto é cavado na parede ----------
def suave(p, n=24):
    """Curva que passa por todos os pontos."""
    p = np.array(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); t = np.linspace(0, 1, n, endpoint=False)[:, None]; r = []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]): r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(r + [p[-1:]])

GALERIAS = [suave(p) for p in [
    [(-2.35, .05), (-2.3, -.5), (-2.05, -1.0), (-2.2, -1.6), (-1.9, -2.3), (-2.15, -3.0), (-1.95, -3.7), (-2.2, -4.3)],
    [(-2.07, -1.0), (-2.6, -1.15), (-3.15, -1.05)], [(-2.2, -1.6), (-1.6, -1.7), (-1.05, -1.62)], [(-1.95, -2.35), (-2.7, -2.5), (-3.25, -2.35)],
    [(-2.12, -2.95), (-1.5, -3.05), (-.95, -2.9)], [(-1.95, -3.75), (-2.6, -3.85), (-3.1, -3.7)], [(-3.0, .02), (-3.2, -.45), (-3.15, -1.0)]]]
CAMARAS = [(-3.15, -1.12, .36, .24), (-.98, -1.66, .38, .26), (-3.2, -2.42, .4, .27), (-.85, -2.98, .36, .25), (-3.1, -3.78, .38, .26), (-2.2, -4.45, .46, .3)]
TOCA = (2.55, -2.95, .72, .42); ENTRADA = suave([(3.75, .05), (3.7, -.7), (3.45, -1.5), (3.2, -2.3), (2.9, -2.8)])
MINHOCAS = [suave(p) for p in [[(.1, -.62), (.35, -.8), (.62, -.72), (.88, -.9), (1.2, -.98)], [(.2, -3.7), (.5, -3.55), (.75, -3.75), (1.05, -3.85), (1.35, -3.7), (1.6, -3.8)], [(-3.6, -5.05), (-3.3, -5.2), (-3.0, -5.08), (-2.7, -5.2)]]]

F0 = np.array([.45, -9.05]); osso = lambda *p: [tuple(F0 + np.array(q)) for q in p]
ESPINHA = suave(osso((3.0, 1.0), (2.75, .5), (2.2, .08), (1.55, -.16), (.95, -.16), (.5, -.02), (0, .1), (-.5, .1), (-.92, -.02), (-1.35, .12), (-1.62, .5), (-1.5, .95), (-1.1, 1.22)), 30)
COXA, OMBRO, NUCA = F0 + (.62, -.12), F0 + (-.86, -.12), F0 + (-1.1, 1.22)
MEMBROS = [osso((.62, -.12), (.12, -.72)), osso((.12, -.74), (.74, -1.16)), osso((.74, -1.18), (.38, -1.52)), osso((.62, -.12), (.92, -.8)), osso((.92, -.82), (1.5, -1.05)), osso((1.5, -1.07), (1.2, -1.5)),
           osso((-.86, -.12), (-.62, -.46)), osso((-.62, -.47), (-.95, -.68)), osso((.6, -.14), (.3, -.6)), osso((.66, -.14), (1.12, -.52))]

# ---------- a parede ----------
passo = .0075 if LARG > 1500 else .014
xs, zs = np.arange(-4.3, 4.3, passo), np.arange(.0, -15.9, -passo); X, Z = np.meshgrid(xs, zs); M = np.c_[X.ravel(), Z.ravel()]

def espectro(beta, semente, esticado=1.0):
    g = np.random.default_rng(semente); h, w = X.shape; f = np.hypot(np.fft.fftfreq(w)[None] * esticado, np.fft.fftfreq(h)[:, None]); f[0, 0] = 1
    n = np.fft.ifft2(np.fft.fft2(g.normal(size=(h, w))) * f ** -beta).real
    return (n - n.mean()) / n.std()

def longe(linha, passo_de=1):
    """Distância de cada ponto da parede até uma linha, só onde ela está perto."""
    p = np.asarray(linha)[::passo_de]; d = np.full(X.shape, 9.0); lx, lz = p.min(0) - 1; hx, hz = p.max(0) + 1
    i0, i1 = np.searchsorted(-zs, [-hz, -lz]); j0, j1 = np.searchsorted(xs, [lx, hx]); q = np.stack([X[i0:i1, j0:j1], Z[i0:i1, j0:j1]], -1); m = np.full(q.shape[:2], 9.0)
    for a, b in zip(p, p[1:]):
        v = b - a; t = np.clip(((q - a) @ v) / (v @ v + 1e-9), 0, 1); m = np.minimum(m, np.linalg.norm(q - a - t[..., None] * v, axis=-1))
    d[i0:i1, j0:j1] = m
    return d

liga = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
grosso, medio, fino, faixa = espectro(1.9, 1), espectro(1.35, 2), espectro(.75, 3), espectro(1.7, 4, 9)
fundo = -Z + grosso * .16
rocha, basalto = liga(6.3, 7.1, fundo), liga(11.7, 12.0, fundo + faixa * .06)
cama = fundo * 3.1 + faixa * .5 + grosso * .35; degrau = np.floor(cama) + liga(.72, 1, cama % 1)
R = -.045 * grosso - .022 * medio - .006 * fino * (1 - .5 * rocha) - rocha * (1 - basalto) * (.07 * np.sin(degrau * 2.4) + .02 * faixa) - basalto * .03 * np.abs(medio)
cavado = np.zeros(X.shape)
def cava(d, raio, fundura): # meia-cana: o mais fundo no meio, a boca arredondada
    global R, cavado
    k = np.sqrt(np.clip(1 - (d / raio) ** 2, 0, 1)); R = R * (1 - liga(0, .4, k) * .7) + k * fundura; cavado = np.maximum(cavado, k)
torto = medio * .02
for g in GALERIAS: cava(longe(g, 2) + torto, .1, .16)
cava(longe(ENTRADA, 2) + torto, .2, .3)
for g in MINHOCAS: cava(longe(g, 2) + torto, .065, .07)
elipse = lambda e: np.hypot((X - e[0]) / e[2], (Z - e[1]) / e[3])
for c in [*CAMARAS, TOCA]: cava(elipse(c) + torto * 2.2, 1, .5)
ossada = np.minimum.reduce([longe(ESPINHA, 6), *[longe(m) for m in MEMBROS], longe([NUCA, NUCA + (.75, .12)]) - .1, longe(suave(osso((-.7, -.1), (-.2, -.4), (.3, -.3)))) - .25])
R += (1 - liga(.02, .34, ossada + torto * 1.5)) * .11

# a cor de cada camada
def cor(*paradas):
    p = np.array([a for a, _ in paradas]); c = np.array([lin(h) for _, h in paradas]); f = np.clip(fundo + medio * .05, p[0], p[-1]); return np.stack([np.interp(f, p, c[:, i]) for i in range(3)], -1)
K = cor((0, '#2c2119'), (.24, '#38291d'), (.55, '#493425'), (1.5, '#573e2c'), (3.4, '#5f4734'), (4.9, '#69523f'), (6.2, '#7d6951'), (6.9, '#6d5f4c'), (16, '#6d5f4c')) # os marrons do globo
lascas = np.array([lin(h) for h in ('#7f7360', '#5f5145', '#8c7f69', '#6b5d4f', '#52473f', '#857763', '#726556')]); estrato = lascas[np.floor(cama).astype(int) % 7]
K = K * (1 - rocha[..., None]) + estrato * rocha[..., None]; K = K * (1 - basalto[..., None]) + lin('#26272d') * basalto[..., None]
K *= (1 + .13 * medio + .07 * fino)[..., None].clip(.45, 1.6)
manchas = liga(1.1, 2.0, medio + grosso * .4) * liga(3.8, 5.6, fundo) * (1 - rocha); K = K * (1 - .55 * manchas[..., None]) + lin('#a89a80') * .55 * manchas[..., None]
K *= (1 - .35 * cavado)[..., None]
R += .16 * (1 - liga(0, .11, -Z)) # a borda de cima arredonda para trás
frente = R.copy()
for e in (0, 1):
    for k in range(1, round(.05 / passo)): frente = np.minimum(frente, np.minimum(np.roll(R, k, e), np.roll(R, -k, e)))

ondula = lambda x: .05 * np.sin(x * 1.3 + .6) + .025 * np.sin(x * 3.1) + .012 * np.sin(x * 7.3)
subida = ondula(X) * np.clip(1 + Z / .5, 0, 1); h, w = X.shape; i = np.arange(h * w).reshape(h, w)
parede = malha('parede', np.c_[X.ravel(), R.ravel(), (Z + subida).ravel()], np.c_[i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel()])
a = parede.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([K, np.ones((h, w, 1))], -1).astype(np.float32).ravel())
m, t, b = material('terra', '#8d4120', .95); b.inputs['Specular IOR Level'].default_value = .2
v = no(t, 'ShaderNodeVertexColor', layer_name='cor'); g = no(t, 'ShaderNodeNewGeometry'); n = no(t, 'ShaderNodeTexNoise', Scale=46, Detail=9, Roughness=.7); t.links.new(g.outputs['Position'], n.inputs['Vector'])
x = no(t, 'ShaderNodeMix', data_type='RGBA', blend_type='OVERLAY'); x.inputs[0].default_value = .55; t.links.new(v.outputs[0], x.inputs[6]); t.links.new(n.outputs['Color'], x.inputs[7]); hs = no(t, 'ShaderNodeRGBToBW'); t.links.new(n.outputs['Color'], hs.inputs[0]); t.links.new(hs.outputs[0], x.inputs[7]); t.links.new(x.outputs[2], b.inputs['Base Color'])
relevo(t, b, 38, .75, .02, 14); parede.materials.append(m); poe(parede, nome='parede')
onde = lambda x, z: (np.clip(np.searchsorted(-zs, -z), 0, h - 1), np.clip(np.searchsorted(xs, x), 0, w - 1))
na_parede = lambda x, z: R[onde(x, z)]
na_frente = lambda x, z: frente[onde(x, z)] # o ponto mais saliente em volta: o que se apoia aqui não afunda
solto = lambda x, z: cavado[onde(x, z)] < .05

# ---------- pedras ----------
V, F = bola(4); pedras = []
for k in range(9):
    v = V * rng.uniform(.74, 1.12, 3); v = v * (1 + .2 * ondas(V, 5, k, 1.3) + .07 * ondas(V, 4, k + 40, 5))[:, None]; pedras.append(malha('pedra', v, F))
for nome, escuro, claro in (('p1', '#4d4238', '#85786a'), ('p2', '#352c27', '#64594f')):
    m, t, b = material(nome, '#8a7a6a', .8); varia(t, b, escuro, claro); relevo(t, b, 26, .6, .02)
    for p in pedras[::2] if nome == 'p1' else pedras[1::2]: p.materials.append(m)
postas = []
for _ in range(16000):
    x, z = rng.uniform(-4.2, 4.2), -rng.uniform(.12, 7.2) ** 1.0; chance = .05 + .95 * liga(1.2, 6.2, -z); r = min(.26, .016 * rng.pareto(1.45) + .011) * (.55 + .75 * liga(1, 6, -z))
    if rng.random() > chance or not all(solto(x + r * q * np.cos(a), z + r * q * np.sin(a)) for q in (0, .7, 1.4) for a in np.arange(8) * .785) or any((x - q[0]) ** 2 + (z - q[1]) ** 2 < (r + q[2]) ** 2 * .8 for q in postas[-900:] if r > .05 or q[2] > .05): continue
    postas.append((x, z, r)); poe(pedras[rng.integers(9)], (x, na_parede(x, z) + r * rng.uniform(.1, .7), z), rng.uniform(0, 6.3, 3), r)
print('PEDRAS', len(postas))

# ---------- ipê ----------
m, t, casca = material('casca', '#6b5444', .9); varia(t, casca, '#2a201a', '#6b5a4b', 9); relevo(t, casca, 34, 1, .02)
tronco = [(IPE + .10 * np.sin(z * 2.1) * z, .55 + .05 * z, z) for z in np.linspace(-.05, 1.25, 14)]
u = rng.normal(size=(9000, 3)); u /= np.linalg.norm(u, axis=1)[:, None]; u *= rng.uniform(.25, 1, 9000)[:, None] ** .45
tufos = np.array([(-1.25, .5, 2.25, .72), (-.55, .8, 3.0, .8), (.25, .5, 3.45, .78), (.95, .7, 2.9, .8), (1.55, .5, 2.2, .66), (.2, .3, 2.35, .7), (-.15, 1.1, 2.6, .8), (1.95, .8, 2.75, .45), (-1.75, .8, 2.7, .42)]); q = tufos[rng.integers(9, size=len(u))]
copa = u * q[:, 3:] * (1.15, .9, .72) + q[:, :3] + (IPE - .1, 0, 0); copa = copa[ondas(copa, 3, 5, 2.2) > -.5]
pos, pai = coloniza(copa, tronco, .065, .8, .115, 200, (0, 0, .05), .26); r = engrossa(pai, .0055, 2.2, .17)
r[:14] = np.maximum(r[:14], np.linspace(.25, .14, 14) + .08 * np.exp(-np.arange(14) / 1.6)); poe(tubo('galhos', trancas(pos, pai, r), m, 4)); pontas = pos[np.setdiff1d(np.arange(len(pos)), pai)]
print('GALHOS', len(pos), 'PONTAS', len(pontas))
def buque(n, raio, tam, mat, largo=.8):
    """Pétalas ou folhas curvas em volta de um ponto."""
    v, f = [], []
    for _ in range(n):
        d = rng.normal(size=3); d /= np.linalg.norm(d); c = d * raio * rng.uniform(.35, 1); a = np.cross(d, rng.normal(size=3)); a /= np.linalg.norm(a); e = np.cross(d, a); k = tam * rng.uniform(.7, 1.25); j = len(v)
        for x, y, z in ((0, 0, 0), (-.3, .35, .12), (.3, .35, .12), (-.48, .75, .42), (.48, .75, .42), (0, .7, .22), (-.22, 1.05, .72), (.25, 1.02, .7)): v.append(c + (a * x * largo + e * y + d * z) * k)
        f += [(j + q[0], j + q[1], j + q[2]) for q in ((0, 5, 1), (0, 2, 5), (1, 5, 3), (2, 4, 5), (3, 5, 6), (4, 7, 5), (5, 7, 6))]
    return malha('buque', v, f, mat)
def folhagem(nome, escuro, claro, passa=.5):
    m, t, b = material(nome, claro, .55); r = varia(t, b, escuro, claro); q = no(t, 'ShaderNodeBsdfTranslucent'); x = no(t, 'ShaderNodeMixShader'); x.inputs[0].default_value = passa
    t.links.new(r.outputs[0], q.inputs[0]); t.links.new(b.outputs[0], x.inputs[1]); t.links.new(q.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], t.nodes['Material Output'].inputs[0]); return m
flor, folha = folhagem('flor', '#c98a10', '#f4c22e'), folhagem('folha', '#2b3f18', '#5f7a30')
flores = [buque(64, .075, .036, flor) for _ in range(5)]; folhas = [buque(12, .09, .09, folha, .5) for _ in range(3)]
for p in pontas:
    for _ in range(rng.integers(1, 4)): poe(flores[rng.integers(5)], p + rng.normal(0, .055, 3), rng.uniform(0, 6.3, 3), rng.uniform(.7, 1.35))
    if rng.random() < .1: poe(folhas[rng.integers(3)], p + rng.normal(0, .06, 3), rng.uniform(0, 6.3, 3), rng.uniform(.6, 1))

# ---------- raízes ----------
m, t, b = material('raiz', '#b08a62', .8); varia(t, b, '#4c3829', '#a08466', 7); relevo(t, b, 40, .8, .012)
alvo = np.c_[rng.normal(IPE, 1.75, 5200), rng.uniform(-.1, .2, 5200), -rng.gamma(2.0, .95, 5200) - .12]; alvo = alvo[(np.abs(alvo[:, 0]) < 4.2) & (alvo[:, 2] > -6.4) & (np.abs(alvo[:, 0] - IPE) < 3.3 - alvo[:, 2] * -.22)]
alvo = alvo[[solto(x, z) for x, _, z in alvo]]
pos, pai = coloniza(alvo, [(IPE, .42, .02), (IPE + .02, .28, -.08), (IPE, .14, -.18)], .06, .62, .1, 260, (0, 0, -.05), .3); r = engrossa(pai, .0046, 2.12, .19)
pos[3:, 1] = [na_parede(x, z) - g * .35 for (x, _, z), g in zip(pos[3:], r[3:])]
poe(tubo('raizes', trancas(pos, pai, r), m, 3)); print('RAIZES', len(pos))
fios = [] # raízes finas do capim, rente à superfície
for x in rng.uniform(-4.2, 4.2, 1500):
    n = rng.integers(4, 9); q = np.c_[x + np.cumsum(rng.normal(0, .018, n)), np.zeros(n), np.linspace(.02, -rng.gamma(3, .07), n)]; q[:, 1] = [na_parede(a, c) - .006 for a, _, c in q]; fios.append((q, np.linspace(.0045, .0012, n)))
poe(tubo('fios', fios, m, 1))

# ---------- capim ----------
def moita(n, alto, mat):
    v, f = [], []
    for _ in range(n):
        c, g, h, l, e = rng.normal(0, .035, 2), rng.uniform(0, 6.3), alto * rng.uniform(.45, 1.1), rng.uniform(.005, .009), rng.uniform(.1, .6); d = np.array([np.cos(g), np.sin(g)]); p = np.array([-d[1], d[0]]); j = len(v)
        for k in range(5): q = k / 4; b = c + d * h * e * q ** 2; w = l * (1 - q ** 1.6) + .0006; z = h * q * (1 - .28 * e * q); v += [(*(b - p * w), z), (*(b + p * w), z)]
        f += [(j + 2 * k, j + 2 * k + 1, j + 2 * k + 3, j + 2 * k + 2) for k in range(4)]
    return malha('moita', v, f, mat)
verde, palha = folhagem('verde', '#2e4218', '#6d7c36', .45), folhagem('palha', '#6e6236', '#a8995f', .4)
moitas = [moita(26, .3, verde) for _ in range(6)] + [moita(12, .46, palha) for _ in range(3)]
for _ in range(5200): x, y = rng.uniform(-4.4, 4.4), rng.beta(1, 2.2) * 2.6 + .04; poe(moitas[rng.choice(9, p=[.13] * 6 + [.22 / 3] * 3)], (x, y, ondula(x) - .02), (0, 0, rng.uniform(0, 6.3)), rng.uniform(.55, 1.25))
chao = [(x, y, ondula(x) - .015) for x in np.linspace(-4.4, 4.4, 60) for y in (.13, 3)]; m, *_ = material('gramado', '#2b2a16', 1); poe(malha('gramado', chao, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(59)], m))
petala = [buque(3, .03, .055, flor) for _ in range(3)]
for _ in range(500): x = rng.normal(IPE, 1.3); poe(petala[rng.integers(3)], (x, rng.uniform(.0, 1), ondula(x) + rng.uniform(0, .14)), rng.uniform(0, 6.3, 3), rng.uniform(.7, 1.2))

exec(open(os.path.join(os.path.dirname(__file__), 'moradores.py'), encoding='utf8').read()) if os.path.exists(os.path.join(os.path.dirname(__file__), 'moradores.py')) else None

# ---------- as luzes do globo: verdes onde a planta cresce, douradas onde há bicho ----------
pl = [(q + rng.normal(0, .07, 3)) for q in pontas[rng.random(len(pontas)) < .16]]; pr = pos[np.setdiff1d(np.arange(len(pos)), pai)]; pr = pr[rng.random(len(pr)) < .5]; verdes = np.vstack([pl, pr - (0, .03, 0)])
capim = np.array([(x, rng.uniform(0, 1.6), ondula(x) + rng.uniform(.1, .34)) for x in rng.uniform(-4.2, 4.2, 150)]); verdes = np.vstack([verdes, capim])
ouro = np.array(BICHOS); luzes(np.vstack([verdes, ouro]), np.r_[rng.uniform(.005, .013, len(verdes)), rng.uniform(.006, .013, len(ouro))], np.r_[np.ones(len(verdes)), np.zeros(len(ouro))], 3.4); print('LUZES', len(verdes), len(ouro))
print('OBJETOS', len(D.objects)); bpy.ops.render.render(write_still=True)
