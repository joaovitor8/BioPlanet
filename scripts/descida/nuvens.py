"""Nuvens de vapor de verdade, com a luz do fim do dia: ela entra, espalha e sai, como nas nuvens do globo.
blender -b --factory-startup -P nuvens.py -- pasta largura amostras quais...
quais: mar (o tapete até o horizonte), cima0... (vistas do espaço), lado0... (as que passam na descida). 1 unidade = 1 km.
O céu, o sol e as estrelas entram em monta.py."""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from comum import *

PASTA, LARG, AMOSTRAS, QUAIS = ARGS[0], int(ARGS[1]), int(ARGS[2]), ARGS[3:]
for qual in QUAIS:
    tipo, k = qual.rstrip('0123456789'), int(qual[-1]) if qual[-1].isdigit() else 0; prop = {'mar': .75, 'cima': .68, 'lado': .5}[tipo]
    s = comeca(LARG, round(LARG * prop), AMOSTRAS, os.path.join(PASTA, qual + '.png'), True); c = s.cycles; c.volume_bounces = 10; c.max_bounces = 14; c.sample_clamp_indirect = 0; s.view_settings.exposure = .6
    m = D.materials.new('vapor'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); l = t.links
    def conta(op, *v):
        n = no(t, 'ShaderNodeMath', operation=op)
        for i, a in enumerate(v):
            if isinstance(a, (int, float)): n.inputs[i].default_value = a
            else: l.new(a, n.inputs[i])
        return n.outputs[0]
    g = no(t, 'ShaderNodeNewGeometry').outputs['Position']; q = no(t, 'ShaderNodeSeparateXYZ'); l.new(g, q.inputs[0]); X, Y, Z = q.outputs
    def ruido(escala, detalhe, aspero, plano): # fatia de um ruído infinito: cada nuvem olha para um lugar diferente dele
        q = no(t, 'ShaderNodeVectorMath', operation='MULTIPLY_ADD'); q.inputs[1].default_value = (1, 1, plano); q.inputs[2].default_value = (k * 31.7, k * 17.3, 0); l.new(g, q.inputs[0]); n = no(t, 'ShaderNodeTexNoise', Scale=escala, Detail=detalhe, Roughness=aspero); l.new(q.outputs[0], n.inputs['Vector']); return conta('SUBTRACT', n.outputs['Fac'], .5)
    montes = conta('MULTIPLY', ruido(.95 if tipo == 'lado' else .75, 9, .6, .8), 2.6 if tipo == 'lado' else 2.3) # o relevo, em todas as escalas
    if tipo == 'mar': x0, x1, y0, y1, z0, z1 = -60, 60, 1, 110, -.9, 2.1; dentro = conta('SUBTRACT', conta('ADD', conta('MULTIPLY_ADD', ruido(.16, 3, .5, 0), 2.6, .62), montes), Z)
    elif tipo == 'cima': x0, x1, y0, y1, z0, z1 = -5.6, 5.6, -3.8, 3.8, -.5, 2.4; r = conta('SQRT', conta('ADD', conta('POWER', conta('DIVIDE', X, 4.6), 2.), conta('POWER', conta('DIVIDE', Y, 3), 2.))); dentro = conta('SUBTRACT', conta('ADD', conta('MULTIPLY_ADD', ruido(.42, 4, .55, 0), 5.2, .62), montes), conta('ADD', conta('MULTIPLY', Z, .9), conta('MULTIPLY', conta('POWER', r, 3.), 1.7)))
    else: x0, x1, y0, y1, z0, z1 = -4.6, 4.6, -2.6, 2.6, -.6, 3.6; r = conta('SQRT', conta('ADD', conta('ADD', conta('POWER', conta('DIVIDE', X, 3.1), 2.), conta('POWER', conta('DIVIDE', Y, 1.5), 2.)), conta('POWER', conta('DIVIDE', conta('MAXIMUM', Z, 0), 1.7), 2.))); dentro = conta('SUBTRACT', conta('ADD', conta('ADD', conta('MULTIPLY', ruido(.45, 3, .5, .6), 2.6), montes), 1.3), conta('MULTIPLY', r, 1.5))
    d = conta('MULTIPLY', conta('MINIMUM', conta('MAXIMUM', conta('MULTIPLY', dentro, 4 if tipo == 'cima' else 11), 0), 1), {'mar': 9, 'cima': 7, 'lado': 16}[tipo])
    if tipo == 'lado': d = conta('MULTIPLY', d, conta('MINIMUM', conta('MAXIMUM', conta('ADD', conta('MULTIPLY_ADD', Z, 2.6, .5), conta('MULTIPLY', montes, 1.2)), 0), 1)) # a base das nuvens é quase reta
    v = no(t, 'ShaderNodeVolumeScatter', Anisotropy=.55); v.inputs['Color'].default_value = (.995, .997, 1, 1); l.new(d, v.inputs['Density']); l.new(v.outputs[0], no(t, 'ShaderNodeOutputMaterial').inputs['Volume'])
    poe(malha('caixa', [(a, b, c) for a in (x0, x1) for b in (y0, y1) for c in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False)); cam = D.cameras.new('c'); cam.clip_end = 500
    if tipo == 'mar':
        fundo, *_ = material('fundo', '#8fa6c8', 1); poe(malha('fundo', [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], [(0, 1, 2, 3)], fundo))
        alto, lado, forca, ceu = 4, -34, 9, .8; cam.lens = 25; s.camera = poe(cam, (0, 0, 3.1), (np.radians(90 - 8.2), 0, 0))
    elif tipo == 'cima': alto, lado, forca, ceu = 24, -70, 7, .8; cam.type = 'ORTHO'; cam.ortho_scale = 11.2; s.camera = poe(cam, (0, 0, 20), (0, 0, 0))
    else: alto, lado, forca, ceu = 7, -58, 11, .8; cam.type = 'ORTHO'; cam.ortho_scale = 9.2; s.camera = poe(cam, (0, -20, 1.55), (np.pi / 2, 0, 0))
    e, r = np.radians(alto), np.radians(lado); sol((-np.cos(e) * np.sin(r), -np.cos(e) * np.cos(r), -np.sin(e)), forca, '#ffb98a' if tipo != 'cima' else '#ffe2c4', .6); ambiente('#3c6fb8', ceu); bpy.ops.render.render(write_still=True)
