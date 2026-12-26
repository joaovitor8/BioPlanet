"""O que as cenas do Blender dividem: placa de vídeo, materiais, malhas e galhos que crescem sozinhos."""
import sys
import bpy
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
rng = np.random.default_rng(7)
D, C = bpy.data, bpy.context


def lin(h):
    """Cor do site (#rrggbb) para a conta linear do Blender."""
    v = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)


def comeca(largura, altura, amostras, saida, transparente=True):
    for o in list(D.objects): D.objects.remove(o)
    p = C.preferences.addons['cycles'].preferences
    p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    s = C.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'GPU'; c.samples = amostras; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y = largura, altura
    s.render.film_transparent = transparente; s.render.filepath = saida
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparente else 'RGB'; s.render.image_settings.color_depth = '16'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    return s


def material(nome, cor, aspero=.8, **k):
    m = D.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*(lin(cor) if isinstance(cor, str) else cor), 1); b.inputs['Roughness'].default_value = aspero
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
    return m, m.node_tree, b


def no(t, tipo, **k):
    n = t.nodes.new(tipo)
    for a, v in k.items():
        if a in n.inputs: n.inputs[a].default_value = v
        else: setattr(n, a, v)
    return n


def varia(t, b, escuro, claro, escala=0.0, detalhe=6):
    """Cor que muda de um objeto para outro (escala 0) ou ao longo dele."""
    r = no(t, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*lin(escuro), 1); r.color_ramp.elements[1].color = (*lin(claro), 1)
    if escala:
        g = no(t, 'ShaderNodeNewGeometry'); n = no(t, 'ShaderNodeTexNoise', Scale=escala, Detail=detalhe); t.links.new(g.outputs['Position'], n.inputs['Vector']); t.links.new(n.outputs['Fac'], r.inputs[0])
        r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .64
    else: t.links.new(no(t, 'ShaderNodeObjectInfo').outputs['Random'], r.inputs[0])
    t.links.new(r.outputs[0], b.inputs['Base Color'])
    return r


def relevo(t, b, escala, forca, dist=.01, detalhe=8):
    g = no(t, 'ShaderNodeNewGeometry'); n = no(t, 'ShaderNodeTexNoise', Scale=escala, Detail=detalhe, Roughness=.62); u = no(t, 'ShaderNodeBump', Strength=forca, Distance=dist)
    t.links.new(g.outputs['Position'], n.inputs['Vector']); t.links.new(n.outputs['Fac'], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
    return u


def malha(nome, v, f, mat=None, liso=True):
    m = D.meshes.new(nome); v = np.asarray(v, np.float32); f = np.asarray(f, np.int32)
    m.vertices.add(len(v)); m.vertices.foreach_set('co', v.ravel())
    n = f.shape[1]; m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(0, f.size, n, dtype=np.int32))
    m.update(calc_edges=True); m.validate()
    if liso: m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    if mat: m.materials.append(mat)
    return m


def poe(dado, pos=(0, 0, 0), giro=(0, 0, 0), escala=1.0, nome='o'):
    o = D.objects.new(nome, dado); o.location = pos; o.rotation_euler = giro; o.scale = (escala,) * 3 if np.isscalar(escala) else escala
    C.scene.collection.objects.link(o)
    return o


def bola(fino=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=fino, radius=1); o = C.object; m = o.data; D.objects.remove(o)
    v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', v); f = np.empty(len(m.polygons) * 3, int); m.polygons.foreach_get('vertices', f)
    return v.reshape(-1, 3), f.reshape(-1, 3)


def ondas(v, n=5, semente=0, freq=1.6):
    """Ruído suave em qualquer ponto do espaço: soma de senos em direções sorteadas."""
    g = np.random.default_rng(semente); s = 0
    for i in range(n):
        for _ in range(3): s = s + np.sin(v @ (g.normal(size=3) * freq * 1.8 ** i) + g.uniform(0, 7)) / 1.8 ** i
    return s / 3


def tubo(nome, linhas, mat, lados=3):
    """Uma curva grossa com raio por ponto. `linhas` é uma lista de (pontos, raios)."""
    c = D.curves.new(nome, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = lados; c.use_fill_caps = True; c.materials.append(mat)
    for p, r in linhas:
        if len(p) < 2: continue
        s = c.splines.new('NURBS'); s.points.add(len(p) - 1); s.order_u = min(4, len(p)); s.use_endpoint_u = True; s.resolution_u = 3
        s.points.foreach_set('co', np.c_[p, np.ones(len(p))].astype(np.float32).ravel()); s.points.foreach_set('radius', np.asarray(r, np.float32))
    return c


def coloniza(alvos, sementes, passo, alcance, morte, voltas=300, puxa=(0, 0, 0), torto=.25):
    """Cada galho cresce na direção dos alvos livres mais perto dele, como raiz atrás de água. Devolve pontos e pais."""
    pos = [np.array(p, float) for p in sementes]; pai = [i - 1 for i in range(len(pos))]; filhos = [1] * len(pos)
    A = np.array(alvos, float); dono = np.zeros(len(A), int); dist = np.full(len(A), 1e9); novos = np.arange(len(pos))
    for _ in range(voltas):
        N = np.array([pos[i] for i in novos]); d = np.linalg.norm(A[:, None] - N[None], axis=2); j = d.argmin(1); dm = d[np.arange(len(A)), j]; m = dm < dist
        dist[m] = dm[m]; dono[m] = novos[j[m]]; vivo = dist > morte; A, dono, dist = A[vivo], dono[vivo], dist[vivo]
        perto = dist < alcance; novos = []
        if not perto.any(): break
        for i in np.unique(dono[perto]):
            if filhos[i] > 3: continue
            v = A[perto & (dono == i)] - pos[i]; v = (v / np.linalg.norm(v, axis=1)[:, None]).mean(0) + rng.normal(0, torto, 3) + puxa
            pos.append(pos[i] + v / (np.linalg.norm(v) + 1e-9) * passo); pai.append(i); filhos.append(0); filhos[i] += 1; novos.append(len(pos) - 1)
        if not novos: break
        novos = np.array(novos)
    return np.array(pos), np.array(pai)


def engrossa(pai, ponta, e=2.4, teto=9.0):
    """Lei de Da Vinci: a grossura de um galho é a soma das grossuras do que sai dele."""
    r = np.zeros(len(pai))
    for i in range(len(pai) - 1, -1, -1):
        r[i] = max(r[i], ponta ** e)
        if pai[i] >= 0: r[pai[i]] += r[i]
    return np.minimum(r ** (1 / e), teto)


def trancas(pos, pai, r):
    """Separa a árvore em linhas contínuas: o filho mais grosso continua, os outros começam uma linha nova."""
    f = [[] for _ in pai]
    for i, p in enumerate(pai):
        if p >= 0: f[p].append(i)
    saida, pilha = [], [(-1, 0)]
    while pilha:
        de, i = pilha.pop(); l = [de] if de >= 0 else []
        while True:
            l.append(i)
            if not f[i]: break
            k = max(f[i], key=lambda a: r[a]); pilha += [(i, a) for a in f[i] if a != k]; i = k
        p = pos[l].copy(); q = r[l].copy()
        if de >= 0: q[0] = q[1]
        for _ in range(2): p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
        saida.append((p, q))
    return saida


def sol(direcao, forca, cor, angulo):
    l = D.lights.new('sol', 'SUN'); l.energy = forca; l.color = lin(cor); l.angle = np.radians(angulo)
    o = poe(l); o.rotation_euler = Vector(direcao).to_track_quat('-Z', 'Y').to_euler()
    return o


def ambiente(cor, forca):
    w = D.worlds.new('w'); C.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*lin(cor), 1); b.inputs[1].default_value = forca
    return w


# as duas luzes do globo: a dourada é um registro de animal, a verde é um registro de planta (as mesmas cores de globo/sombra.ts)
FAUNA, FLORA = (1., .56, .17), (.30, .92, .58)


def espalha(modelos, pos, giro, tam, qual, nome='espalha'):
    """Centenas de milhares de cópias de poucos modelos, uma em cada ponto, sem criar um objeto por cópia."""
    if not len(pos): return None
    col = D.collections.new(nome); pos = np.asarray(pos, np.float32); n = len(pos)
    for i, m in enumerate(modelos): col.objects.link(D.objects.new(f'{nome}{i:02d}', m))
    m = D.meshes.new(nome); m.vertices.add(n); m.vertices.foreach_set('co', pos.ravel())
    for chave, tipo, campo, v in (('giro', 'FLOAT_VECTOR', 'vector', giro), ('tam', 'FLOAT_VECTOR', 'vector', np.asarray(tam) if np.ndim(tam) > 1 else np.repeat(np.asarray(tam)[:, None], 3, 1)), ('qual', 'INT', 'value', qual)):
        a = m.attributes.new(chave, tipo, 'POINT'); a.data.foreach_set(campo, np.asarray(v, np.int32 if tipo == 'INT' else np.float32).ravel())
    g = D.node_groups.new(nome, 'GeometryNodeTree'); g.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); e, s = no(g, 'NodeGroupInput'), no(g, 'NodeGroupOutput')
    c = no(g, 'GeometryNodeCollectionInfo'); c.inputs['Collection'].default_value = col; c.inputs['Separate Children'].default_value = True; c.inputs['Reset Children'].default_value = True
    i = no(g, 'GeometryNodeInstanceOnPoints'); i.inputs['Pick Instance'].default_value = True; l = g.links; l.new(e.outputs[0], i.inputs['Points']); l.new(c.outputs[0], i.inputs['Instance'])
    for chave, tipo, porta in (('qual', 'INT', 'Instance Index'), ('giro', 'FLOAT_VECTOR', 'Rotation'), ('tam', 'FLOAT_VECTOR', 'Scale')):
        a = no(g, 'GeometryNodeInputNamedAttribute'); a.data_type = tipo; a.inputs['Name'].default_value = chave; l.new(next(o for o in a.outputs if o.enabled and o.name == 'Attribute'), i.inputs[porta])
    l.new(i.outputs[0], s.inputs[0]); o = poe(m, nome=nome); o.modifiers.new('g', 'NODES').node_group = g
    return o


def luzes(pos, raio, planta, forca=40., nome='luz'):
    """Os pontos de luz do globo, agora vistos de perto: cada um é uma bolinha que ilumina o que está em volta."""
    v = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]; f = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]; ms = []
    for i, cor in enumerate((FAUNA, FLORA)):
        m = D.materials.new(f'{nome}{i}'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = no(t, 'ShaderNodeEmission', Strength=forca); e.inputs[0].default_value = (*cor, 1); t.links.new(e.outputs[0], no(t, 'ShaderNodeOutputMaterial').inputs[0]); ms.append(malha(f'{nome}{i}', v, f, m, False))
    n = len(pos); return espalha(ms, pos, np.zeros((n, 3)), raio, np.asarray(planta, int), nome)
