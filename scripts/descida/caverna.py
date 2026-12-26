"""O fundo da descida: por dentro de uma ametista, com a boca de rocha na frente e os cristais apontando para o meio.
blender -b --factory-startup -P caverna.py -- saida.png largura amostras [camada]
Camadas: 0 a boca de rocha, 1 os cristais de perto, 2 o fundo. y é para dentro da caverna."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from comum import *

SAIDA, LARG, AMOSTRAS, CAMADA = ARGS[0], int(ARGS[1]), int(ARGS[2]), int(ARGS[3]) if len(ARGS) > 3 else -1
s = comeca(LARG, round(LARG * 10 / 16), AMOSTRAS, SAIDA, CAMADA >= 0); s.cycles.max_bounces = 14; s.cycles.transmission_bounces = 12; s.view_settings.exposure = float(os.environ.get('EXPO', '.4'))
aparece = lambda k: CAMADA < 0 or CAMADA == k
ondula = lambda a, y, f=1: .5 * np.sin(2 * a + y * .7 + .4) + .3 * np.sin(3 * a - y * 1.1 + 2) + .2 * np.sin(5 * a + y * 1.9 + 1)
liga = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
def raio(a, y): # o quanto a caverna abre em cada fundura; mais larga que alta, como a tela
    r = np.interp(y, [1.3, 1.9, 3.2, 5.5, 8, 10.5, 12], [1.12, 1.35, 2.1, 2.7, 2.5, 1.7, .02]) * (1 + .13 * ondula(a, y)); return r * 1.32, r * .84
def parede(a, y): rx, rz = raio(a, y); return np.stack([rx * np.cos(a), y, rz * np.sin(a)], -1)

# ---------- a rocha escura e a boca com faixas de ágata ----------
m, t, b = material('rocha', '#26272d', .9); v = no(t, 'ShaderNodeVertexColor', layer_name='cor'); t.links.new(v.outputs[0], b.inputs['Base Color']); relevo(t, b, 9, .9, .05, 14)
A, Rr = np.meshgrid(np.linspace(0, 2 * np.pi, 1400, endpoint=False), np.r_[np.linspace(0, .32, 120), np.linspace(.33, 3.4, 260)], indexing='ij'); rx, rz = raio(A, np.full(A.shape, 1.3)); f = Rr; k = np.stack([np.cos(A), np.sin(A)], -1)
P = np.stack([(rx + f * 1.1) * k[..., 0], 1.3 - .22 * (1 - np.exp(-f * 5)) - .1 * f, (rz + f) * k[..., 1]], -1); q = P.reshape(-1, 3); P[..., 1] += (.055 * ondas(q, 5, 3, 1.5) + .02 * ondas(q, 4, 8, 9)).reshape(A.shape) * liga(.1, .4, f)
cor = np.where((f > .3)[..., None], lin('#232329'), 0) + 0.; faixa = f + .02 * np.sin(A * 7) + .012 * np.sin(A * 17 + 1)
for a, b_, h in ((-1, .05, '#8f86a8'), (.05, .1, '#5b5570'), (.1, .125, '#a9a3b4'), (.125, .19, '#3b3848'), (.19, .21, '#8d8794'), (.21, .27, '#4a4550'), (.27, .285, '#7d7680'), (.285, .34, '#2c2a31')): cor = np.where(((faixa >= a) & (faixa < b_))[..., None], lin(h), cor)
cor = np.where((faixa >= .34)[..., None], lin('#232329'), cor) * (1 + .18 * ondas(q, 4, 12, 4)).reshape(A.shape)[..., None].clip(.4, 1.7); n, mm = A.shape; i = np.arange(n * mm).reshape(n, mm); j = np.roll(i, -1, 0)
o = malha('boca', P.reshape(-1, 3), np.c_[i[:, :-1].ravel(), i[:, 1:].ravel(), j[:, 1:].ravel(), j[:, :-1].ravel()], m); a = o.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([cor, np.ones((n, mm, 1))], -1).astype(np.float32).ravel()); poe(o).visible_camera = aparece(0)
A, Y = np.meshgrid(np.linspace(0, 2 * np.pi, 500, endpoint=False), np.linspace(1.3, 12, 260), indexing='ij'); P = parede(A, Y); n, mm = A.shape; i = np.arange(n * mm).reshape(n, mm); j = np.roll(i, -1, 0); casca, *_ = material('casca', '#1b1626', .8); F = np.c_[i[:, :-1].ravel(), i[:, 1:].ravel(), j[:, 1:].ravel(), j[:, :-1].ravel()]; meio = Y[:, :-1].ravel()
for c, d in ((1, meio < 3.6), (2, meio >= 2.6)): poe(malha('casca', P.reshape(-1, 3), F[d], casca)).visible_camera = aparece(c)

# ---------- cristais: seis lados e ponta, brancos no pé e roxos na ponta ----------
m, t, b = material('ametista', '#7a4fd0', .1, IOR=1.545, Transmission_Weight=.32, Coat_Weight=.6, Coat_Roughness=.04, Subsurface_Weight=.25); g = no(t, 'ShaderNodeTexCoord'); q = no(t, 'ShaderNodeSeparateXYZ'); r = no(t, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*lin('#d9cfee'), 1); r.color_ramp.elements[1].color = (*lin('#7430b4'), 1); r.color_ramp.elements[1].position = .55; relevo(t, b, 26, .12, .01, 3)
t.links.new(g.outputs['Object'], q.inputs[0]); t.links.new(q.outputs[2], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
def cristal(k):
    g = np.random.default_rng(k); a = np.arange(6) * np.pi / 3 + g.normal(0, .07, 6); e = g.uniform(.86, 1.1, 6); anel = lambda raio, z: np.c_[raio * e * np.cos(a), raio * e * np.sin(a), z]; topo = .62 + g.normal(0, .06, 6)
    v = np.vstack([anel(.15, np.full(6, -.15)), anel(.17, topo), [(g.normal(0, .04), g.normal(0, .04), 1)]]); c = D.meshes.new('cristal'); c.from_pydata(v.tolist(), [], [(k, (k + 1) % 6, 6 + (k + 1) % 6, 6 + k) for k in range(6)] + [(6 + k, 6 + (k + 1) % 6, 12) for k in range(6)]); c.materials.append(m); return c
modelos = [cristal(k) for k in range(8)]; N = 4200; y = 1.5 + 10.5 * rng.random(N) ** 1.25; a = rng.uniform(0, 2 * np.pi, N); grupo = .5 + .5 * np.sin(a * 5 + y * 2.3) * np.sin(a * 3 - y * 1.7 + 1)
tam = (.24 + .6 * rng.random(N) ** 2.6 + .3 * grupo * rng.random(N) ** 3) * np.interp(y, [1.5, 3, 7, 12], [.55, 1, 1.25, 1]); p = parede(a, y); alvo = np.stack([rng.normal(0, .3, N), y - .55 * rng.random(N) - .1, rng.normal(0, .25, N)], -1); alvo[y > 10.7, 1] -= 4; giro = np.array([(Vector(d).to_track_quat('Z', 'Y')).to_euler() for d in alvo - p + rng.normal(0, .35, (N, 3))])
for c, d in ((1, y < 3.6), (2, y >= 2.6)): espalha(modelos, p[d], giro[d], np.c_[tam, tam, tam * rng.uniform(.8, 1.35, N)][d], rng.integers(0, 8, N)[d], f'cristais{c}').visible_camera = aparece(c)

# ---------- luz: o azul da atmosfera vem do fundo, e a vida acende entre os cristais ----------
def ponto(x, y, z, w, cor, r=.3): l = D.lights.new('p', 'POINT'); l.energy = w; l.color = lin(cor); l.shadow_soft_size = r; poe(l, (x, y, z)).visible_camera = False
ponto(0, 9.4, 0, 260, '#7fa2ff', .5); ponto(-1.4, 6, .9, 170, '#8fb0ff'); ponto(1.5, 5, -.8, 150, '#b79cff'); ponto(-1.3, 2.6, .8, 60, '#ffc794', .3); ponto(1.5, 2.4, -.5, 40, '#8fb0ff', .3); ponto(-1.9, -.6, 1.6, 90, '#ffcfa0', .4); ponto(2.2, -.8, -.8, 34, '#7fa6e0', .5); ambiente('#1a2c55', .5)
n = 900; y = rng.uniform(1.9, 11, n); a = rng.uniform(0, 2 * np.pi, n); k = rng.uniform(.62, .95, n); p = parede(a, y) * np.c_[k, np.ones(n), k]
for c, d in ((1, y < 3.6), (2, y >= 3.6)): luzes(p[d], (rng.uniform(.004, .011, n) * (.6 + y * .12))[d], (np.sin(a * 2 + y) + rng.normal(0, .5, n) > 0)[d], 5, f'luz{c}').visible_camera = aparece(c)
s.camera = poe(D.cameras.new('c'), (0, -1.15, 0), (np.pi / 2, 0, 0)); s.camera.data.lens = 27; bpy.ops.render.render(write_still=True)
