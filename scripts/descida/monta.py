"""Junta o que o Blender renderizou, dá a tudo a luz do globo e grava em public/descida, em dois tamanhos.
python monta.py pasta-dos-renders [nuvens] [mar] [vale] [chao] [caverna] [aves]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None

PARTES = sys.argv[2:] or ['nuvens', 'mar', 'vale', 'chao', 'caverna', 'aves']; R, SAIDA = Path(sys.argv[1]), Path(__file__).parents[2] / 'public' / 'descida'; SAIDA.mkdir(exist_ok=True)
le = lambda nome: np.asarray(Image.open(R / f'{nome}.png').convert('RGBA')).astype(np.float32) / 255
liga = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
def imagem(a): return Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8))
def grava(a, nome, larguras, q=82):
    im = imagem(a) if isinstance(a, np.ndarray) else a
    for l in larguras: im.resize((l, round(im.height * l / im.width)), Image.LANCZOS).save(SAIDA / f'{nome}-{l}.webp', quality=q, method=6, alpha_quality=85, exact=False)
def borra(c, r):
    """Borra um canal: encolhe e estica de volta. Para brilho é igual a um desfoque caro."""
    im = Image.fromarray(c.astype(np.float32), 'F'); p = (max(2, round(im.width / r)), max(2, round(im.height / r))); return np.asarray(im.resize(p, Image.BOX).resize(im.size, Image.BICUBIC))

def brilha(a, forca=1., corte=.1, minimo=.45):
    """O brilho em volta de cada ponto de luz, dourado ou verde, como em globo/sombra.ts. Só pega o que é menor que uns 13 pixels e mais claro que o que está em volta: pedra no sol não conta."""
    lum = a[..., :3].max(-1) * a[..., 3]; im = imagem(lum); aberta = np.asarray(im.filter(ImageFilter.MinFilter(13)).filter(ImageFilter.MaxFilter(13))) / 255.; ponto = np.clip(lum - aberta - corte, 0, 1) * liga(minimo, minimo + .18, lum) * liga(.5, .3, aberta) * liga(.5, .38, 1 - a[..., :3].min(-1) / (a[..., :3].max(-1) + 1e-3)); tom = a[..., :3] / (lum[..., None] + 1e-3); tom = np.clip(1 - (1 - tom) * 3.2, 0, 1)
    k = a.shape[1] / 2880
    for i in range(3): a[..., i] += forca * sum(borra(ponto * tom[..., i], r * k) * f for r, f in ((5, .9), (15, 1.1), (44, 1.5)))
    p = liga(0, .12, ponto)[..., None]; a[..., :3] *= 1 - p * (1 - (.35 + .65 * tom)); return a

def ceu(L, A, hor, sol=None, alto=1., estrelas=0):
    """O mesmo ar do globo: faixa clara no horizonte, laranja perto do sol, azul longe dele, e o escuro do espaço em cima."""
    g = np.random.default_rng(5); y, x = np.mgrid[0:A, 0:L].astype(np.float32); alt = np.clip(hor - y, 0, None)[..., None] / A / alto; perto = liga(.0, .75, np.abs(x - (sol[0] if sol else -L * .25)) / L)[..., None]
    tom = np.array([1., .54, .28]) * (1 - perto) + np.array([.30, .58, 1.]) * perto; c = np.array([.010, .024, .048]) + np.exp(-alt / .030) * (tom * .62 + .38) * .62 + np.exp(-alt / .11) * tom * .36 + np.exp(-alt / .40) * np.array([.10, .25, .58]) * .78
    for _ in range(estrelas):
        a, b, f, r = g.uniform(0, A), g.uniform(0, L), g.random() ** 3, g.uniform(.8, 1.6) * L / 2880; b0, a0 = int(b), int(a); q = c[max(0, a0 - 5):a0 + 6, max(0, b0 - 5):b0 + 6]; yy, xx = np.mgrid[max(0, a0 - 5):max(0, a0 - 5) + q.shape[0], max(0, b0 - 5):max(0, b0 - 5) + q.shape[1]]
        q += (np.exp(-((yy - a) ** 2 + (xx - b) ** 2) / r ** 2) * f * max(0, 1 - a / hor * 1.25))[..., None] * np.array([.85, .92, 1.])
    return c + g.normal(0, .004, c.shape) # um grão leve: sem ele o degradê vira faixas
def clarao(c, sol, forca=1.):
    """O sol da capa."""
    A, L = c.shape[:2]; y, x = np.mgrid[0:A, 0:L]; q = (np.hypot(x - sol[0], (y - sol[1]) * 1.15) / A)[..., None]
    return c + forca * (np.exp(-q / .011) * np.array([1.9, 1.7, 1.45]) + np.exp(-q / .05) * np.array([1., .70, .42]) * .55 + np.exp(-q / .26) * np.array([.62, .42, .30]) * .30)

if 'nuvens' in PARTES:
    for nome in ('cima0', 'cima1', 'cima2', 'cima3', 'lado0', 'lado1', 'lado2', 'lado3'): # corta a sobra vazia e tira o grão da transparência
        a = le(nome); a[..., 3] = borra(a[..., 3], 2.2); lum = a[..., :3].mean(-1, keepdims=True); a[..., :3] = (lum + (a[..., :3] - lum) * (.42 if nome[0] == 'c' else 1)) ** (1.25 if nome[0] == 'c' else 1.08) * ((.74, .77, .86) if nome[0] == 'c' else (.82, .85, .95)); # as do espaço ficam cinzentas como as do globo
        im = imagem(a); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 6)).getbbox()); grava(im, nome, (640, 1280), 80); print(nome, im.size)

if 'mar' in PARTES:
    n = le('mar'); L, A = 2880, 2160; n = np.asarray(imagem(n).resize((L, A), Image.LANCZOS)).astype(np.float32) / 255; hor = int(np.argmax(n[..., 3].mean(1) > .5)); sol = (L * .17, hor - A * .006); c = ceu(L, A, hor, sol, estrelas=900)
    longe = np.exp(-np.clip(np.arange(A) - hor, 0, None) / (A * .055))[:, None, None]; ar = c[hor - 6][None] * .82; agua = n[..., :3] * np.array([.80, .84, .94]); agua = agua * (1 - longe * .8) + ar * longe * .8
    c = c * (1 - n[..., 3:]) + agua * n[..., 3:]; grava(clarao(c, sol), 'mar', (1440, 2880), 84)

if 'vale' in PARTES:
    for k in range(3):
        a = le(f'vale-{k}')
        if k == 0: # o rio desta camada acaba numa linha reta: a água some aos poucos em cima da água da camada de trás
            agua = (a[..., 3] > .8) & (a[..., 2] > a[..., 0] * 1.5) & (a[..., 2] > .06) & (a[..., 2] > a[..., 1] * 1.15); borda = int(np.argmax(agua.sum(1) > 60)); some = np.clip((np.arange(len(a)) - borda) / (len(a) * .035), 0, 1)[:, None]; a[..., 3] *= 1 - np.clip(borra(agua.astype(np.float32), 5) * 1.6, 0, 1) * (1 - some); print('borda do rio', borda)
        if k < 2: a[..., :3] = a[..., :3] ** .84 * 1.12 # a mata na sombra, no ponto em que ainda se vê a folha
        else: a[..., :3] = a[..., :3] ** 1.12 * (.74, .80, .92) # a serra de longe, na cor do ar do fim do dia
        a = brilha(a, 1.2, .14, .74 if k < 2 else .6)
        if k == 2: h, L = a.shape[:2]; cores = np.array([[int(q[i:i + 2], 16) / 255 for i in (1, 3, 5)] for q in ('#122f63', '#2f5d9e', '#7d9fcb', '#cdbcbd', '#efc6a0')]); y = np.arange(h) / h; c = np.stack([np.interp(y, (0, .14, .27, .37, .43), cores[:, i]) for i in range(3)], -1)[:, None].repeat(L, 1); c = clarao(c, (-L * .06, h * .4), .75); a = c * (1 - a[..., 3:]) + a[..., :3] * a[..., 3:]
        grava(a, f'vale-{k}', (1440, 2880), 82)

if 'chao' in PARTES: # quanto mais fundo, mais escuro, até a cor do fundo do site; quatro pedaços carregam aos poucos
    a = le('chao-final'); a = a[:len(a) * 16 // 18]; h = len(a); f = np.arange(h) / h # a imagem vai até 13,4 m; dos 11,4 para baixo é só rocha preta
    escuro = np.interp(f, [.28, .56, .9], [1, .92, .8])[:, None, None]; a[..., :3] *= escuro; a = brilha(a, 1.15, .2, .66) # antes de clarear a terra: raiz e pedra não acendem
    r, g, b = (a[..., c] for c in range(3)); flor = (liga(.35, .6, 1 - b / (r + 1e-3)) * liga(.12, .3, r) * (f < .264)[:, None])[..., None]; a[..., :3] += (np.stack([r * 1.2, r * .85, b * .55], -1) - a[..., :3]) * flor * .75 # a flor do ipê é amarela, e o sol baixo deixou laranja
    solo = liga(.28, .30, f)[:, None, None]; lum = a[..., :3].mean(-1, keepdims=True); a[..., :3] += ((lum + (a[..., :3] - lum) * .86).clip(0, 1) ** .84 * 1.06 - a[..., :3]) * solo
    k = liga(.86, .995, f)[:, None, None]; a[..., :3] += (np.array([4, 10, 16]) / 255 - a[..., :3]) * k
    for k in range(4): p = a[k * h // 4:(k + 1) * h // 4]; grava(p if k < 2 else p[..., :3], f'chao-{k}', (1280, 2560), 82)

if 'caverna' in PARTES:
    for k in range(3): a = brilha(le(f'caverna-{k}'), .8, .16); grava(a if k < 2 else a[..., :3] * a[..., 3:] + (1 - a[..., 3:]) * (.022, .02, .05), f'caverna-{k}', (1440, 2880), 82)

if 'aves' in PARTES:
    im = imagem(le('grifo')); im = im.crop(im.getchannel('A').getbbox()); grava(im, 'grifo', (480, 960), 84); print('grifo', im.size)
    qs = [imagem(le(f'arara-{k}')) for k in range(8)]; cx = [q.getchannel('A').getbbox() for q in qs]; x0, y0, x1, y1 = min(c[0] for c in cx), min(c[1] for c in cx), max(c[2] for c in cx), max(c[3] for c in cx); w, h = x1 - x0, y1 - y0; tira = Image.new('RGBA', (w * 8, h)) # os oito quadros da batida de asa, um do lado do outro
    for k, q in enumerate(qs): tira.paste(q.crop((x0, y0, x1, y1)), (k * w, 0))
    grava(tira, 'arara', (1760,), 84); print('arara', w, h)
print(sum(f.stat().st_size for f in SAIDA.glob('*')) // 1024, 'KB', *sorted(f'{f.name} {f.stat().st_size // 1024}' for f in SAIDA.glob('*')), sep='\n')
