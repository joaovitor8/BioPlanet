"""O vale que aparece quando as nuvens abrem: chapadas em camadas, mata, campo e um rio, na hora em que o dia vira noite.
blender -b --factory-startup -P vale.py -- saida.png largura amostras [camada]
Camadas para o efeito de profundidade: 0 perto, 1 meio, 2 longe; sem camada, tudo junto. O céu entra em monta.py."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from comum import *

SAIDA, LARG, AMOSTRAS, CAMADA = ARGS[0], int(ARGS[1]), int(ARGS[2]), int(ARGS[3]) if len(ARGS) > 3 else -1
FAIXAS = [(-100, 118), (45, 400), (190, 9999)] # as faixas se sobrepõem: nada abre buraco quando uma camada anda
dentro = lambda y: CAMADA < 0 or FAIXAS[CAMADA][0] <= y < FAIXAS[CAMADA][1]
s = comeca(LARG, round(LARG * 10 / 16), AMOSTRAS, SAIDA, CAMADA >= 0)
liga = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))

# ---------- céu e luz: o sol acaba de encostar no horizonte, no vão entre as chapadas, como na capa do site ----------
ALTO, LADO, FORCA, CEU, EXPO = (float(v) for v in os.environ.get('LUZ', '10.5 -62 6.5 2 .85').split()) # graus acima do horizonte, graus para o lado, força do sol, força do céu, exposição
w = ambiente('#ffffff', 1); t = w.node_tree; c = no(t, 'ShaderNodeTexCoord'); q = no(t, 'ShaderNodeSeparateXYZ'); r = no(t, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*lin('#c98a5e'), 1); r.color_ramp.elements[1].color = (*lin('#0d2a55'), 1); r.color_ramp.elements[1].position = .75
for a, h in ((.06, '#a98f86'), (.18, '#4d78ad'), (.4, '#1f4a86')): x = r.color_ramp.elements.new(a); x.color = (*lin(h), 1)
t.links.new(c.outputs['Generated'], q.inputs[0]); t.links.new(q.outputs[2], r.inputs[0]); t.links.new(r.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = CEU
e, r = np.radians(ALTO), np.radians(LADO); sol((-np.cos(e) * np.sin(r), -np.cos(e) * np.cos(r), -np.sin(e)), FORCA, '#ffc794', 1.2)

# ---------- relevo: morros e chapadas de topo reto, com o rio cavado ----------
def ruido(x, y, semente):
    """Ruído de Perlin 2D."""
    g = np.random.default_rng(semente).uniform(0, 2 * np.pi, (256, 256)); xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - xi, y - yi; f = lambda q: q ** 3 * (q * (q * 6 - 15) + 10)
    def canto(i, j): a = g[(xi + i) & 255, (yi + j) & 255]; return np.cos(a) * (u - i) + np.sin(a) * (v - j)
    a = canto(0, 0) + f(u) * (canto(1, 0) - canto(0, 0)); b = canto(0, 1) + f(u) * (canto(1, 1) - canto(0, 1)); return a + f(v) * (b - a)
def soma(x, y, oitavas, semente, cai=.5): return sum(ruido(x * 2.03 ** i, y * 2.03 ** i, semente + i) * cai ** i for i in range(oitavas))
def sulcos(x, y, semente): return sum((1 - np.abs(ruido(x * 2 ** i, y * 2 ** i, semente + i)) * 2) * .5 ** i for i in range(4))
def chapada(q, corte, alto, x, y, s_):
    """Topo reto, paredão em degraus e um pé de encosta: q é o quanto o ponto está para dentro do planalto."""
    q = q + .055 * sulcos(x * .035, y * .035, s_) + .016 * sulcos(x * .13, y * .13, s_ + 5) - .05 + .012 * soma(x * .16, y * .16, 3, s_ + 9); pe = liga(corte - .24, corte, q) * .36; muro = sum(liga(corte + a, corte + a + .014, q) * p for a, p in ((0, .3), (.03, .2), (.055, .14)))
    return alto * (pe + muro) + liga(corte, corte + .3, q) * alto * .05
rio = lambda y: 6 + 34 * np.sin(y * .0165 + 2.5) * liga(10, 160, y) + 16 * np.sin(y * .041 + .6) * liga(10, 90, y)
def altura(x, y):
    d = np.abs(x - rio(y)); fora = liga(45, 300, d + ruido(x * .012, y * .012, 21) * 60)
    h = (soma(x * .011, y * .011, 6, 3) * 30 + 15) * liga(8, 120, d) + soma(x * .06, y * .06, 5, 31) * 5 * liga(5, 30, d)
    q = soma(x * .0052 + 2.1, y * .0052 + .4, 4, 50) + fora * .62 - .34; h = h + chapada(q, .16, 56, x, y, 60)
    longe_ = liga(520, 820, y); q = soma(x * .0031 + 7.7, y * .0031 + 3, 5, 80) + .62 * liga(130, 640, d) - .22; h = h + longe_ * chapada(q, .1, 150, x, y, 90)
    largo = 5.5 + .012 * y; return h * liga(largo * .9, largo * 3.2, d) + 1.1 - 3.2 * (1 - liga(largo * .55, largo * 1.5, d))
n = 2000 if LARG > 1600 else 1100
yy = -30 + 1500 * np.linspace(0, 1, n) ** 1.9; X = np.linspace(-1, 1, n)[None] * (90 + yy * .92)[:, None]; Y = np.repeat(yy[:, None], n, 1); Z = altura(X, Y); i = np.arange(n * n).reshape(n, n)
faces = np.c_[i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()]; meio = Y[:-1, :-1].ravel(); vista = np.array([dentro(v) for v in yy[:-1]]).repeat(n - 1); pontos = np.c_[X.ravel(), Y.ravel(), Z.ravel()]
def terreno(quais, mat, visivel):
    if quais.any(): o = poe(malha('chao', pontos, faces[quais], mat)); o.visible_camera = visivel

def neblina(mat, t, saida):
    """O ar entre o olho e a serra: quanto mais longe, mais azul e claro."""
    c = no(t, 'ShaderNodeCameraData'); m = no(t, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); m.inputs[1].default_value = 90; m.inputs[2].default_value = 1500; m.inputs[3].default_value = 0; m.inputs[4].default_value = .84
    p = no(t, 'ShaderNodeMath', operation='POWER'); p.inputs[1].default_value = .72; cor = no(t, 'ShaderNodeValToRGB'); cor.color_ramp.elements[0].color = (*lin('#0e2340'), 1); cor.color_ramp.elements[1].color = (*lin('#a99c9e'), 1); x = cor.color_ramp.elements.new(.45); x.color = (*lin('#35608f'), 1)
    e = no(t, 'ShaderNodeEmission', Strength=.92); x = no(t, 'ShaderNodeMixShader'); l = t.links
    l.new(c.outputs['View Z Depth'], m.inputs[0]); l.new(m.outputs[0], p.inputs[0]); l.new(p.outputs[0], x.inputs[0]); l.new(m.outputs[0], cor.inputs[0]); l.new(cor.outputs[0], e.inputs[0]); l.new(saida, x.inputs[1]); l.new(e.outputs[0], x.inputs[2]); l.new(x.outputs[0], t.nodes['Material Output'].inputs[0])

m, t, b = material('campo', '#7f8a3a', 1); g = no(t, 'ShaderNodeNewGeometry'); sep = no(t, 'ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Normal'], sep.inputs[0])
r1 = varia(t, b, '#2c3a1c', '#6d6238', .045, 9); pedra = no(t, 'ShaderNodeValToRGB'); pedra.color_ramp.elements[0].position = .62; pedra.color_ramp.elements[1].position = .8; t.links.new(sep.outputs[2], pedra.inputs[0])
r2 = no(t, 'ShaderNodeValToRGB'); r2.color_ramp.elements[0].color = (*lin('#4a3529'), 1); r2.color_ramp.elements[1].color = (*lin('#a98a68'), 1); q = no(t, 'ShaderNodeTexNoise', Scale=.11, Detail=12, Roughness=.68); ac = no(t, 'ShaderNodeVectorMath', operation='MULTIPLY'); ac.inputs[1].default_value = (.3, .3, 6); t.links.new(g.outputs['Position'], ac.inputs[0]); t.links.new(ac.outputs[0], q.inputs['Vector']); t.links.new(q.outputs['Fac'], r2.inputs[0])
x = no(t, 'ShaderNodeMix', data_type='RGBA'); t.links.new(pedra.outputs[0], x.inputs[0]); t.links.new(r2.outputs[0], x.inputs[6]); t.links.new(r1.outputs[0], x.inputs[7]); t.links.new(x.outputs[2], b.inputs['Base Color']); relevo(t, b, .32, 1, 3.2, 12); neblina(m, t, b.outputs[0]); terreno(vista, m, True); terreno(~vista, m, False)
m, t, b = material('agua', '#0c2434', .05, IOR=1.33); g = no(t, 'ShaderNodeNewGeometry'); q = no(t, 'ShaderNodeTexNoise', Scale=.35, Detail=5); u = no(t, 'ShaderNodeBump', Strength=.25, Distance=.25); t.links.new(g.outputs['Position'], q.inputs['Vector']); t.links.new(q.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal']); neblina(m, t, b.outputs[0])
a, z = FAIXAS[CAMADA] if CAMADA >= 0 else (-100, 1600); poe(malha('agua', [(-2000, a, 0), (2000, a, 0), (2000, min(z, 1600), 0), (-2000, min(z, 1600), 0)], [(0, 1, 2, 3)], m))

# ---------- mata: poucas copas modeladas, milhares de cópias, mais densa nas dobras do terreno ----------
def copa(k, n=3200):
    """Uma copa: alguns tufos redondos cobertos de folhas, com o tronco embaixo."""
    g = np.random.default_rng(k); tufos = [(0, 0, 1.3, .52)] + [(np.cos(a) * d, np.sin(a) * d, .95 + (1 - d) * .55 + g.uniform(-.1, .12), g.uniform(.27, .44)) for a, d in zip(np.linspace(0, 6.3, 9) + g.uniform(-.3, .3, 9), g.uniform(.38, .82, 9))]
    q = np.array(tufos)[g.integers(len(tufos), size=n)]; u = g.normal(size=(n, 3)); u /= np.linalg.norm(u, axis=1)[:, None]; c = q[:, :3] + u * q[:, 3:] * (1, 1, .74) * g.uniform(.72, 1.06, n)[:, None]
    a = np.cross(u, g.normal(size=(n, 3))); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(u, a); inc = g.uniform(-.7, .7, n)[:, None]; b = b * np.cos(inc) + u * np.sin(inc); l = g.uniform(.03, .062, n)[:, None]
    v = np.stack([c - a * l, c - b * l * .8, c + a * l, c + b * l * .8], 1).reshape(-1, 3); f = np.arange(n * 4).reshape(n, 4); a = np.linspace(0, 6.28, 7)[:-1]
    tr = np.vstack([np.c_[np.cos(a) * .06, np.sin(a) * .06, np.full(6, -.2)], np.c_[np.cos(a) * .04, np.sin(a) * .04, np.full(6, 1.1)]]); return np.vstack([v, tr]), np.vstack([f, np.array([(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)]) + n * 4])
def folha(nome, escuro, claro):
    m, t, b = material(nome, claro, .7); r = varia(t, b, escuro, claro); q = no(t, 'ShaderNodeBsdfTranslucent'); x = no(t, 'ShaderNodeMixShader'); x.inputs[0].default_value = .4; t.links.new(r.outputs[0], q.inputs[0]); t.links.new(b.outputs[0], x.inputs[1]); t.links.new(q.outputs[0], x.inputs[2]); neblina(m, t, x.outputs[0]); return m
verdes = [folha('v1', '#2b4420', '#66783a'), folha('v2', '#3a5226', '#8a8a4a')]; ipes = [folha('i1', '#9a7414', '#d9a92c'), folha('i2', '#5f2c4c', '#a8688c')] # os verdes do globo, escuros e quase oliva
arvores = [malha('arvore', *copa(k), verdes[k % 2], False) for k in range(8)] + [malha('ipe', *copa(20 + k), ipes[k], False) for k in range(2)]
N = 520000 if LARG > 1600 else 300000
y = -20 + 1000 * rng.random(N * 2) ** 1.9; x = rng.uniform(-1, 1, N * 2) * (75 + y * .86); z = altura(x, y); inclina = np.hypot(altura(x + 2, y) - z, altura(x, y + 2) - z) / 2; d = np.abs(x - rio(y))
mata = ruido(x * .021, y * .021, 77) + .5 * ruido(x * .06, y * .06, 78) + .12 * liga(.3, .9, inclina) + .34 * np.exp(-((d - 24) / 16) ** 2) + .06; p = np.flatnonzero((rng.random(N * 2) < liga(-.12, .16, mata) + .03) & (inclina < 1.15) & (z > .9) & (d > 6 + .013 * y) & ~((y < 30) & (np.abs(x) < 30)))[:N]; print('ARVORES', len(p))
tam = rng.uniform(.7, 1.6, len(p)) * (1 + .5 * liga(150, 700, y[p])); q = rng.random(len(p)); qual = np.where(q < .008, 8, np.where(q < .011, 9, rng.integers(0, 8, len(p)))); na_faixa = np.array([bool(dentro(v)) for v in y[p]])
for sim in (True, False):
    k = na_faixa == sim; o = espalha(arvores, np.c_[x[p], y[p], z[p] - .15][k], np.c_[np.zeros((len(p), 2)), rng.uniform(0, 6.3, len(p))][k], np.c_[tam, tam, tam * rng.uniform(.85, 1.5, len(p))][k], qual[k], f'mata{sim}')
    if o: o.visible_camera = sim

# ---------- as luzes do globo: juntas perto do rio e em grupos, como as cidades vistas de cima ----------
M = 520000; y = -10 + 1100 * rng.random(M) ** 2.3; x = rng.uniform(-1, 1, M) * (60 + y * .8); z = altura(x, y); d = np.abs(x - rio(y)); inclina = np.hypot(altura(x + 2, y) - z, altura(x, y + 2) - z) / 2
veia = np.maximum(1 - np.abs(ruido(x * .013, y * .013, 201)) * 9, 1 - np.abs(ruido(x * .034, y * .034, 202)) * 7); grupo = ruido(x * .024, y * .024, 203) * 1.5 + ruido(x * .11, y * .11, 204) * .8
chance = np.clip(liga(.2, 1, veia) * liga(-.25, .5, grupo) + .5 * np.exp(-((d - 10 - .02 * y) / 5) ** 2) * liga(-.3, .4, grupo), 0, 1) ** 1.2 * (1 - .93 * liga(.7, 1.2, inclina)) * (.35 + .65 * liga(20, 130, y))
k = np.flatnonzero((rng.random(M) < chance * 1.4) & (z > .8)); planta = ruido(x[k] * .02 + 9, y[k] * .02, 205) + rng.normal(0, .12, len(k)) > .02; print('LUZES', len(k))
r = (.03 + .0005 * y[k]) * rng.uniform(.5, 1.5, len(k)); na_faixa = np.array([bool(dentro(v)) for v in y[k]]); alto = rng.uniform(.6, 2.6, len(k))
for sim in (True, False):
    q = na_faixa == sim; o = luzes(np.c_[x[k], y[k], z[k] + alto][q], r[q], planta[q], 2.8, f'luz{sim}')
    if o: o.visible_camera = sim

cam = D.cameras.new('c'); cam.lens = 27; cam.clip_end = 5000; s.camera = poe(cam, (8, -14, 47), (np.radians(82.5), 0, np.radians(1.5)))
s.view_settings.exposure = EXPO; print('OBJETOS', len(D.objects)); bpy.ops.render.render(write_still=True)
