"""Exporta el STEP del Plegable con nombres de pieza para distinguir los herrajes."""
from argparse import ArgumentParser

import build123d as bd


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('step', help='STEP/conjunto.step del Plegable 5408 v2')
    parser.add_argument('glb', help='ruta de salida plegable.glb')
    args = parser.parse_args()
    importado = bd.import_step(args.step)
    if not importado.children:
        raise SystemExit('El STEP no contiene las piezas separadas del conjunto.')
    conjunto = bd.Compound(children=importado.children, label='Plegable Grande')
    if not bd.export_gltf(conjunto, args.glb, binary=True,
                          linear_deflection=0.08, angular_deflection=0.16):
        raise SystemExit('No se pudo exportar el conjunto.')
