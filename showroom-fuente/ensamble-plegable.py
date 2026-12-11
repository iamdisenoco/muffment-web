"""Extrae recursos del showroom y exporta las 20 ocurrencias del STEP 5408-6 v2.

Uso: python showroom-fuente/ensamble-plegable.py /ruta/a/STEP/conjunto.step
Requiere build123d para exportar las mallas.
"""
import base64
import re
import sys
from pathlib import Path

import build123d as bd

RAIZ = Path(__file__).resolve().parents[1]
SALIDA = RAIZ / "public/mundo/ensamble"
RENOMBRES = {
    # XCAF comparte el nombre de la definición entre ocurrencias repetidas.
    5: ("remachable_B", "remachable_A"),
    9: ("bisagra_tornillo_izq", "tornillo_B"),
    12: ("bisagra_plastica_2_izq", "bisagra_plastica_1_izq"),
}


def exportar_piezas(step):
    (SALIDA / "piezas").mkdir(parents=True, exist_ok=True)
    piezas = bd.import_step(step).children
    if len(piezas) != 20:
        raise ValueError(f"Se esperaban 20 piezas, llegaron {len(piezas)}")
    nombres = set()
    for indice, pieza in enumerate(piezas):
        anterior, nombre = RENOMBRES.get(indice, (pieza.label, pieza.label))
        if pieza.label not in (anterior, nombre) or nombre in nombres:
            raise ValueError(f"Ocurrencia {indice + 1} inesperada: {pieza.label}")
        pieza.label = nombre
        nombres.add(nombre)
        if not bd.export_gltf(bd.Compound(children=[pieza]), SALIDA / "piezas" / f"{nombre}.glb",
                              binary=True, linear_deflection=0.16, angular_deflection=0.25):
            raise RuntimeError(f"Falló la exportación de {nombre}")


def exportar_recursos():
    showroom = (RAIZ / "public/mundo/index.html").read_text()
    recursos = SALIDA / "recursos"
    recursos.mkdir(parents=True, exist_ok=True)
    licencias = re.search(r"<!--\s*(The MIT License.*?)-->", showroom, re.S)[1]
    (recursos / "LICENCIAS.txt").write_text(licencias.strip() + "\n")
    for nombre, patron in {
        "bagel.woff2": r'family:"Bagel Fat One";src:url\("data:font/woff2;base64,([^"]+)',
        "manrope.woff2": r'family:Manrope;src:url\("data:font/woff2;base64,([^"]+)',
        "muffment.svg": r'class="marca" alt="MUFFMENT" src="data:image/svg\+xml;base64,([^"]+)',
    }.items():
        (recursos / nombre).write_bytes(base64.b64decode(re.search(patron, showroom)[1]))
    scripts = re.findall(r'<script>(.*?)</script>', showroom, re.S)
    for nombre, firma in (
        ("three.min.js", "Three.js Authors"),
        ("GLTFLoader.js", "class GLTFLoader"),
        ("RGBELoader.js", "class RGBELoader"),
    ):
        (recursos / nombre).write_text(next(s.strip() for s in scripts if firma in s) + "\n")
    (recursos / "estudio.hdr").write_bytes((RAIZ / "showroom-fuente/estudio.hdr").read_bytes())


if __name__ == "__main__":
    exportar_piezas(sys.argv[1])
    exportar_recursos()
