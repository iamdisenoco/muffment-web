"""Genera el GLB del 5411 a partir del STEP del 5411-5 (Carta).

Uso: python hablador-glb.py 5411-5.STEP glb/5411.glb
"""
import sys
from collections import defaultdict
from pathlib import Path

import build123d as bd
import numpy as np
from trimesh import Scene, Trimesh
from trimesh.exchange.gltf import export_glb
from trimesh.util import concatenate
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals

origen, salida = map(Path, sys.argv[1:])
carta = bd.import_step(origen)
tablero, = (pieza for pieza in carta.children if pieza.label == "49240")
base = [pieza for pieza in carta.children if pieza.label == "15681"]
refuerzo, = (pieza for pieza in carta.children if pieza.label == "49220")
assert len(base) == 2

# El STEP tiene Y arriba y la cara del tablero es perpendicular a X.
# La altura se escala alrededor del borde inferior, donde asienta en la base.
limites = tablero.bounding_box()
escala_alto = 180 / limites.size.Y
lamina = tablero.transform_geometry(
    bd.Matrix([
        [1, 0, 0, 0],
        [0, escala_alto, 0, limites.min.Y * (1 - escala_alto)],
        [0, 0, 120 / limites.size.Z, 0],
    ])
)
assert lamina.is_valid and len(lamina.solids()) == 1
assert abs(lamina.bounding_box().size.Y - 180) < 0.001
assert abs(lamina.bounding_box().size.Z - 120) < 0.001

# Cuatro imanes embutidos en cada mitad de roble. La medida de los imanes es visual.
imanes = [
    bd.Pos(x, 3, z) * bd.Rot(0, 90, 0) * bd.Cylinder(4, 2)
    for x in (limites.min.X - 1, limites.max.X + 1)
    for z in (-27, -9, 9, 27)
]
piezas = {
    "pintura": [lamina],
    "madera_roble": base,
    "refuerzo_inox": [refuerzo],
    "imanes_neodimio_inox": imanes,
}
materiales = {
    "pintura": [0.34, 0.51, 0.57, 1.0],
    "madera_roble": [0.64, 0.44, 0.25, 1.0],
    "refuerzo_inox": [0.74, 0.78, 0.83, 1.0],
    "imanes_neodimio_inox": [0.68, 0.70, 0.72, 1.0],
}
mallas = defaultdict(list)
for material, componentes in piezas.items():
    for pieza in componentes:
        puntos, caras = pieza.tessellate(0.12, 0.25)
        vertices = np.asarray([(-p.Z, p.Y, p.X) for p in puntos]) / 1000
        malla = Trimesh(vertices=vertices, faces=caras, process=False)
        malla.update_faces(malla.nondegenerate_faces(height=1e-10))
        malla.remove_unreferenced_vertices()
        mallas[material].append(malla)

escena = Scene()
for material, componentes in mallas.items():
    malla = concatenate(componentes)
    malla.visual = TextureVisuals(material=PBRMaterial(name=material, baseColorFactor=materiales[material]))
    escena.add_geometry(malla, geom_name=material, node_name=material)
centro = escena.bounds.mean(axis=0)
for malla in escena.geometry.values():
    malla.apply_translation(-centro)
salida.write_bytes(export_glb(escena, include_normals=True, unitize_normals=True))
print(escena.extents)
