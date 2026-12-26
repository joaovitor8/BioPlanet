"""Aves feitas pena por pena: o grifo que plana no céu e a arara que cruza o vale batendo as asas.
blender -b --factory-startup -P aves.py -- pasta largura amostras grifo|arara [quadros...]
x aponta para a cabeça, y para a asa esquerda, z para cima."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from comum import *

PASTA, LARG, AMOSTRAS, QUAL, QUADROS = ARGS[0], int(ARGS[1]), int(ARGS[2]), ARGS[3], [int(q) for q in ARGS[4:]]
VOLTA = 8 # quantos quadros tem uma batida de asa
un = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)


class Penas:
    """Junta milhares de penas numa malha só. Cada pena é uma tira curva com a ponta redonda."""
    def __init__(self): self.v, self.f, self.c, self.n = [], [], [], 0

    def poe(self, base, rumo, cima, compr, larg, cor, ponta, curva=.06, fina=.5, borda=.0):
        """base, rumo e cima: (n, 3). `ponta` é a cor do fim da pena; `fina` é onde ela começa a afinar; `borda` clareia a beira."""
        n = len(base); rumo = un(rumo); lado = un(np.cross(cima, rumo)); cima = np.cross(rumo, lado)
        compr, larg, curva = (np.broadcast_to(np.asarray(q, float), n)[:, None] for q in (compr, larg, curva))
        cor, ponta = (np.broadcast_to(np.asarray(q, float), (n, 3)) for q in (cor, ponta))
        S = 9; v, c = [], []
        for i in range(S):
            k = i / (S - 1); meia = (np.sin(min(1, k / .22 + .3) * np.pi / 2)) * (1 if k < fina else np.sqrt(max(0, 1 - ((k - fina) / (1 - fina)) ** 2.4))) * .5 + .02
            eixo = base + rumo * compr * k - cima * curva * compr * k ** 2
            for l in (-1, 0, 1):
                v.append(eixo + lado * larg * meia * l + cima * larg * (.1 if l == 0 else 0)); m = np.clip((k - .55) / .45, 0, 1) ** 1.6; c.append(cor + (ponta - cor) * np.clip(m + borda * abs(l), 0, 1))
        v = np.stack(v, 1).reshape(-1, 3); c = np.stack(c, 1).reshape(-1, 3); q = np.array([(3 * i + j, 3 * i + j + 1, 3 * i + j + 4, 3 * i + j + 3) for i in range(S - 1) for j in (0, 1)])
        self.f.append((q[None] + (np.arange(n) * S * 3)[:, None, None]).reshape(-1, 4) + self.n); self.v.append(v); self.c.append(c); self.n += len(v)

    def malha(self, mat):
        m = malha('penas', np.vstack(self.v), np.vstack(self.f), mat); c = np.vstack(self.c); a = m.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype(np.float32).ravel()); return m


def mat_pena(brilho=.45):
    m, t, b = material('pena', '#ffffff', brilho); b.inputs['Sheen Weight'].default_value = .25; v = no(t, 'ShaderNodeVertexColor', layer_name='cor'); t.links.new(v.outputs[0], b.inputs['Base Color'])
    q = no(t, 'ShaderNodeBsdfTranslucent'); x = no(t, 'ShaderNodeMixShader'); x.inputs[0].default_value = .22; t.links.new(v.outputs[0], q.inputs[0]); t.links.new(b.outputs[0], x.inputs[1]); t.links.new(q.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], t.nodes['Material Output'].inputs[0]); return m


def corpo(P, eixo, raio, n, cor, compr, larg, ponta=None, abre=.16, borda=0):
    """Cobre de penas um corpo roliço: `eixo` e `raio` dizem onde ele passa e quanto engorda, da cauda para a cabeça."""
    k = np.sort(rng.random(n)) ** .9; a = rng.uniform(0, 2 * np.pi, n); t = np.linspace(0, 1, len(eixo)); q = lambda u, m: np.stack([np.interp(u, t, m[:, i]) for i in range(m.shape[1])], -1)
    c, r = q(k, eixo), q(k, raio); tg = un(q(np.clip(k + .02, 0, 1), eixo) - q(np.clip(k - .02, 0, 1), eixo)); y = np.array([0, 1, 0.]); z = un(np.cross(tg, np.broadcast_to(y, tg.shape))); fora = y * np.sin(a)[:, None] * r[:, :1] + z * np.cos(a)[:, None] * r[:, 1:2]; nor = un(y * np.sin(a)[:, None] / r[:, :1] + z * np.cos(a)[:, None] / r[:, 1:2])
    cs = cor(k, np.cos(a) * np.sign(z[:, 2])) if callable(cor) else cor; P.poe(c + fora * .96, -tg + nor * abre + rng.normal(0, .05, (n, 3)), nor, compr * rng.uniform(.8, 1.2, n), larg * rng.uniform(.8, 1.2, n), cs * rng.uniform(.82, 1.14, (n, 1)), (cs * .9 if ponta is None else ponta), .12, .45, borda)


def asa(P, l, juntas, giro, fileiras, vira=0.0):
    """Uma asa. `juntas`: ombro, cotovelo, punho e ponta. `fileiras`: camadas de penas, das compridas às curtas; cada uma sabe comprimento, largura e cor ao longo da asa."""
    J = np.array(juntas, float) * (1, l, 1); d = np.r_[0, np.linalg.norm(np.diff(J, axis=0), axis=1).cumsum()]; d /= d[-1]; na = lambda u: np.stack([np.interp(u, d, J[:, i]) for i in range(3)], -1)
    for f in fileiras:
        n = f['n']; u = np.linspace(*f.get('de', (.03, 1)), n); p = na(u); tg = un(na(np.clip(u + .03, 0, 1)) - na(np.clip(u - .03, 0, 1))); tras = np.array([-1., 0, 0]); cima = un(np.cross(tg, tras) * l) * (1 if f.get('topo', 1) else -1); cima = np.where(cima[:, 2:] * (1 if f.get('topo', 1) else -1) < -.2, -cima, cima)
        a = f['rumo'](u)[:, None]; r = tras * np.cos(a) + tg * np.sin(a); r = r - un(np.cross(tg, tras) * l) * vira
        P.poe(p + tras * f.get('recuo', 0) + cima * f.get('alto', 0), r + rng.normal(0, f.get('solto', .008), (n, 3)), cima, f['compr'](u), f['larg'](u), f['cor'](u) * rng.uniform(.9, 1.08, (n, 1)), f['ponta'](u), f.get('curva', .05) * (1 if f.get('topo', 1) else -1), f.get('fina', .55), f.get('borda', 0))
    return J


def bico(mat, pontos, raios): poe(tubo('bico', [(np.array(pontos, float), raios)], mat, 6))
B, F = bola(4)
esfera = lambda mat, pos, raios, giro=(0, 0, 0): poe(malha('e', B * raios, F, mat), pos, giro)
liga = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
mistura = lambda a, b, k: lin(a) + (lin(b) - lin(a)) * np.asarray(k, float)[..., None]
fixa = lambda h: (lambda u: np.broadcast_to(lin(h), (len(u), 3)))


def grifo():
    """Grifo-de-rüppell planando: pardo, com a beira das penas clara, gola branca e os dedos da asa abertos."""
    P = Penas(); m = mat_pena(.6)
    eixo = np.array([(-.42, 0, 0), (-.25, 0, .005), (-.05, 0, 0), (.15, 0, .0), (.3, 0, .015), (.4, 0, .03)]); raio = np.array([(.05, .04), (.1, .085), (.135, .12), (.13, .12), (.095, .09), (.06, .06)])
    esfera(m0 := material('miolo', '#4a3a2c', 1)[0], (-.03, 0, 0), (.34, .1, .09))
    corpo(P, eixo, raio, 2600, lambda k, c: mistura('#5b4634', '#8d7457', np.clip(.5 - c * .5, 0, 1)), .1, .045, lin('#c9b48f'), .14, .45)
    for l in (-1, 1):
        rumo = lambda u: .02 + .12 * u + 1.12 * liga(.52, 1, u) ** 1.25; alto = lambda u: .0 * u
        dedos = lambda u: .4 + .16 * liga(.45, .72, u) - .1 * liga(.9, 1, u)
        fil = [dict(n=17, de=(.05, .6), rumo=rumo, compr=lambda u: .4 + .05 * np.sin(u * 5), larg=lambda u: .078 + 0 * u, cor=fixa('#2c2119'), ponta=fixa('#3d2f24'), curva=.1, fina=.7, borda=.1),
               dict(n=10, de=(.62, 1), rumo=rumo, compr=lambda u: dedos(u) * 1.22, larg=lambda u: .07 - .012 * liga(.7, 1, u), cor=fixa('#241b15'), ponta=fixa('#15100d'), curva=-.16, fina=.5),
               dict(n=30, de=(.03, .97), rumo=rumo, compr=lambda u: .25 - .06 * u, larg=lambda u: .06 + 0 * u, cor=fixa('#4d3b2c'), ponta=fixa('#bda27c'), alto=.012, borda=.35),
               dict(n=40, de=(.02, .97), rumo=rumo, compr=lambda u: .17 - .05 * u, larg=lambda u: .05 + 0 * u, cor=fixa('#5a4635'), ponta=fixa('#cdb58f'), alto=.022, borda=.4),
               dict(n=52, de=(.0, .97), rumo=rumo, compr=lambda u: .11 - .03 * u, larg=lambda u: .042 + 0 * u, cor=fixa('#66503d'), ponta=fixa('#c9b08a'), alto=.03, recuo=-.015, borda=.4),
               dict(n=60, de=(.0, .97), rumo=rumo, compr=lambda u: .075 - .02 * u, larg=lambda u: .036 + 0 * u, cor=fixa('#6b5541'), ponta=fixa('#b89f7a'), alto=.03, recuo=-.045, borda=.3),
               dict(n=34, de=(.03, .97), rumo=rumo, compr=lambda u: .2 - .05 * u, larg=lambda u: .06 + 0 * u, cor=fixa('#7b654e'), ponta=fixa('#d9c6a4'), alto=.01, topo=0, borda=.3),
               dict(n=46, de=(.02, .97), rumo=rumo, compr=lambda u: .12 - .03 * u, larg=lambda u: .045 + 0 * u, cor=fixa('#866f56'), ponta=fixa('#e3d3b4'), alto=.02, topo=0, borda=.3)]
        J = asa(P, l, [(.12, .08, .04), (.03, .4, .13), (.2, .78, .16), (.07, 1.18, .13)], 0, fil)
        poe(tubo('osso', [(J, [.05, .045, .034, .014])], m0, 5))
    n = 12; a = np.linspace(-.62, .62, n); P.poe(np.c_[np.full(n, -.36), a * .05, np.full(n, .0)], np.c_[-np.cos(a), np.sin(a), 0 * a], np.tile([0, 0, 1.], (n, 1)), .27, .075, lin('#271d16'), lin('#3a2c21'), .08, .72)
    n = 26; a = rng.uniform(-.6, .6, n); P.poe(np.c_[np.full(n, -.3), a * .1, np.full(n, .035)], np.c_[-np.cos(a), np.sin(a), 0 * a], np.tile([0, 0, 1.], (n, 1)), .14, .05, lin('#54412f'), lin('#c2a981'), .1, .5, .3)
    corpo(P, np.array([(.3, 0, .02), (.37, 0, .035), (.42, 0, .045)]), np.array([(.075, .075), (.085, .085), (.05, .05)]), 700, lin('#efe6d6'), .07, .018, lin('#fffaf0'), .5)
    pele, *_ = material('pescoco', '#b9ab9c', .7); corpo(P, np.array([(.4, 0, .04), (.5, 0, .05), (.58, 0, .062)]), np.array([(.036, .036), (.032, .032), (.036, .038)]), 1500, lin('#d8cfc2'), .022, .007, lin('#efe8dc'), .2)
    poe(tubo('pescoco', [(np.array([(.38, 0, .04), (.48, 0, .046), (.57, 0, .06)]), [.04, .031, .034])], pele, 6)); esfera(pele, (.6, 0, .063), (.055, .036, .037))
    b = material('bico', '#3a332d', .35)[0]; bico(b, [(.63, 0, .062), (.67, 0, .062), (.7, 0, .05), (.703, 0, .025)], [.024, .021, .013, .002]); [esfera(material('olho', '#120c08', .1)[0], (.618, l * .031, .072), (.008, .006, .008)) for l in (-1, 1)]
    poe(P.malha(m))


def arara(q):
    """Arara-canindé: azul em cima, amarela embaixo, cauda comprida. `q` é o quadro da batida de asa."""
    P = Penas(); m = mat_pena(.38); az, azul2, ama, verde = '#0f62b8', '#1f86d6', '#ffb400', '#3f9a3a'; f = 2 * np.pi * q / VOLTA
    eixo = np.array([(-.3, 0, -.01), (-.18, 0, 0), (-.02, 0, 0), (.1, 0, .012), (.19, 0, .03), (.25, 0, .042), (.3, 0, .046)]); raio = np.array([(.02, .02), (.05, .048), (.077, .075), (.074, .072), (.054, .056), (.053, .056), (.03, .036)])
    esfera(m0 := material('miolo', '#6b5a20', 1)[0], (-.02, 0, 0), (.24, .062, .06))
    testa = lambda k: mistura(az, verde, liga(.86, .97, k)); corpo(P, eixo, raio, 3400, lambda k, c: np.where((c > np.interp(k, [0, .6, .8, 1], [-.1, -.05, .1, .2]))[:, None], testa(k), lin(ama)), .046, .02, None, .12)
    bate = np.sin(f); cai = np.cos(f) # bate: altura da asa; cai > 0 quando ela sobe
    a1, a2 = np.radians(6 + 34 * bate), np.radians(2 + 34 * np.sin(f - 1.05)); dobra = .3 * max(0, cai)
    for l in (-1, 1):
        o = np.array([.09, .05, .03]); c = o + .15 * np.array([-.32 - dobra * .3, np.cos(a1), np.sin(a1)]); p = c + .17 * np.array([.42 - dobra * .2, np.cos(a1 * .8 + a2 * .2) * (1 - dobra * .5), np.sin(a1 * .8 + a2 * .2)]); t = p + .2 * np.array([-.28 - dobra, np.cos(a2) * (1 - dobra * .4), np.sin(a2)])
        rumo = lambda u: .02 + .1 * u + (1.02 - dobra) * liga(.5, 1, u) ** 1.2; tr = .1 * cai
        fil = [dict(n=13, de=(.05, .58), rumo=rumo, compr=lambda u: .18 + 0 * u, larg=lambda u: .044 + 0 * u, cor=fixa(az), ponta=fixa('#0b4a93'), curva=.1, fina=.65),
               dict(n=10, de=(.6, 1), rumo=rumo, compr=lambda u: .24 + .07 * liga(.6, .85, u) - .05 * liga(.9, 1, u), larg=lambda u: .036 - .004 * u, cor=fixa('#0d56a8'), ponta=fixa('#0a2f66'), curva=.02 + .1 * -cai, fina=.45),
               dict(n=22, de=(.03, .97), rumo=rumo, compr=lambda u: .115 - .02 * u, larg=lambda u: .034 + 0 * u, cor=fixa(azul2), ponta=fixa(az), alto=.007),
               dict(n=30, de=(.02, .97), rumo=rumo, compr=lambda u: .075 - .015 * u, larg=lambda u: .028 + 0 * u, cor=fixa(azul2), ponta=fixa(az), alto=.013),
               dict(n=40, de=(.0, .97), rumo=rumo, compr=lambda u: .048 - .01 * u, larg=lambda u: .022 + 0 * u, cor=fixa('#2f95dc'), ponta=fixa(az), alto=.017, recuo=-.012),
               dict(n=13, de=(.05, .58), rumo=rumo, compr=lambda u: .172 + 0 * u, larg=lambda u: .044 + 0 * u, cor=fixa('#e2a100'), ponta=fixa('#c98a00'), alto=.006, topo=0, curva=.1),
               dict(n=10, de=(.6, 1), rumo=rumo, compr=lambda u: .23 + .07 * liga(.6, .85, u) - .05 * liga(.9, 1, u), larg=lambda u: .034 + 0 * u, cor=fixa('#d79a08'), ponta=fixa('#8a6a10'), alto=.005, topo=0, curva=-.02 + .1 * cai, fina=.45),
               dict(n=30, de=(.03, .97), rumo=rumo, compr=lambda u: .09 - .02 * u, larg=lambda u: .034 + 0 * u, cor=fixa(ama), ponta=fixa('#ffc933'), alto=.014, topo=0), dict(n=36, de=(.02, .97), rumo=rumo, compr=lambda u: .055 - .012 * u, larg=lambda u: .026 + 0 * u, cor=fixa('#ffc21f'), ponta=fixa('#ffd34d'), alto=.018, topo=0, recuo=-.01)]
        J = asa(P, l, [o, c, p, t], 0, fil, tr); poe(tubo('osso', [(J, [.022, .019, .015, .006])], m0, 5))
    n = 12; a = np.linspace(-1, 1, n); c = .52 - .3 * np.abs(a) ** .8; s = -.03 * bate; base = np.c_[np.full(n, -.24), a * .018, -.004 + .012 * (1 - np.abs(a))]
    for z, cor, p in ((1, az, '#0d56a8'), (-1, '#e0a010', '#c08008')): P.poe(base + (0, 0, .003 * z), np.c_[-np.ones(n), a * .13, np.full(n, s)], np.tile([0, 0, float(z)], (n, 1)), c * (1 if z > 0 else .97), .03, lin(cor), lin(p), .05 * z, .3)
    branca = material('face', '#f3ece2', .6)[0]; preto = material('bico', '#17140f', .25, Coat_Weight=.5)[0]
    for l in (-1, 1):
        esfera(branca, (.268, l * .034, .04), (.034, .02, .027), (0, 0, l * .25)); esfera(material('iris', '#f2e27a', .2)[0], (.268, l * .0535, .049), (.0068, .003, .0068)); esfera(preto, (.268, l * .056, .049), (.0036, .002, .0036))
        for z in (.043, .036, .029): poe(tubo('risco', [(np.array([(.25, l * .0535, z), (.268, l * .0555, z - .002), (.288, l * .05, z - .003)]), [.0011, .0013, .001])], preto, 2))
    esfera(preto, (.262, 0, .008), (.028, .024, .012)); bico(preto, [(.292, 0, .05), (.325, 0, .05), (.35, 0, .034), (.354, 0, .008), (.345, 0, -.012)], [.031, .029, .02, .009, .001]); bico(preto, [(.29, 0, .012), (.315, 0, .008), (.326, 0, .012)], [.02, .016, .006])
    poe(P.malha(m))


def foto(nome, prop, olho, alvo, vao, fazer):
    s = comeca(LARG, round(LARG * prop), AMOSTRAS, os.path.join(PASTA, nome)); fazer()
    # o mesmo sol da cena: encostado no horizonte, à esquerda e na frente de quem olha; a sombra recebe só o azul do céu
    sol(SOL, 7, '#ffb98a', 1); sol(REBATE, .5, '#7fa6e0', 30); ambiente('#4f82c8', .5); s.view_settings.exposure = .5
    cam = D.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = vao; e = Vector(olho); s.camera = poe(cam, e + Vector(alvo), (-e).to_track_quat('-Z', 'Y').to_euler()); bpy.ops.render.render(write_still=True)


if QUAL == 'grifo':
    SOL, REBATE = (.62, -.62, -.3), (.2, .6, .7) # olhando de cima e de trás: a ave plana para a direita
    foto('grifo.png', .56, (-3.2, -6.5, 4.2), (.05, 0, .05), 2.75, grifo)
else:
    SOL, REBATE = (.8, -.1, -.35), (-.3, .6, .7)
    for q in QUADROS or range(VOLTA): rng = np.random.default_rng(7); foto(f'arara-{q}.png', .9, (-1.6, -7, 2.3), (-.1, 0, .02), 1.2, lambda: arara(q))
