"""Empaca modelos, datos, scripts y fuentes en un HTML que se puede abrir sin conexión.
Uso: python3 armar.py <carpeta-de-glb> <salida.html> <clon-muffment-web> <carpeta-node_modules>
"""
import base64
import json
from pathlib import Path
import re
import sys
from statistics import median
import zlib

from PIL import Image


LIMITE_HTML = 6_000_000
LIMITE_HDR = 1_500_000
aqui = Path(__file__).resolve().parent
if len(sys.argv) != 5:
    raise SystemExit(__doc__)
glb, salida, web, dependencias = map(Path, sys.argv[1:])


def en_base64(archivo):
    return base64.b64encode(archivo.read_bytes()).decode('ascii')


def ruta_modelo(nombre):
    local = aqui / 'glb' / (nombre + '.glb')
    return local if local.is_file() else glb / local.name


def tono_muestra(archivo):
    with Image.open(archivo) as imagen:
        muestra = imagen.convert('RGBA')
    x, y = muestra.width // 2, muestra.height // 2
    r = min(muestra.size) // 8
    recorte = muestra.crop((x - r, y - r, x + r, y + r))
    colores = [p[:3] for p in recorte.getdata() if p[3] >= 240]
    return '#' + ''.join(f'{int(median(canal)):02x}' for canal in zip(*colores)) if colores else None


def leer_paleta():
    carta = (web / 'src/data/colors.ts').read_text(encoding='utf-8')
    lisos = {'brillante', 'semi-brillante', 'mate', 'semi-mate'}
    patron = (r'id: "([^"]+)",\s*name: "([^"]+)",\s*family: "[^"]+",'
              r'\s*hex: "(#[0-9a-fA-F]{6})",\s*finishes: (\[[^\]]+\])')
    colores = []
    for id_color, nombre, hex_color, acabados in re.findall(patron, carta):
        acabados = json.loads(acabados)
        if not acabados or not set(acabados) <= lisos:
            continue
        archivo = web / 'public/colors' / (id_color + '.png')
        colores.append(dict(id=id_color, nombre=nombre, hex=tono_muestra(archivo) or hex_color,
                            acabado=acabados[0]))
    if not colores:
        raise SystemExit('No se encontraron colores lisos de exterior en la carta MUFFMENT.')
    return colores


html = (aqui / 'index.src.html').read_text(encoding='utf-8')
prod = json.loads((aqui / 'productos.json').read_text(encoding='utf-8'))
modelos = dict.fromkeys(n for producto in prod.values() for n in producto['modelos'])
modelos.update(dict.fromkeys(p['decoracion'] for p in prod.values() if 'decoracion' in p))
archivos_modelo = {nombre: ruta_modelo(nombre) for nombre in modelos}
for nombre in modelos:
    lod = aqui / 'glb' / 'lod' / (nombre + '.glb')
    if lod.is_file():
        archivos_modelo['lod-' + nombre] = lod

# Cada bloque conserva el GLB íntegro y se descomprime solo al solicitarlo.
modelos_html = '\n'.join(
    f'<script type="application/octet-stream" id="modelo-{n}">'
    + base64.b64encode(zlib.compress(modelo.read_bytes(), level=9)).decode('ascii')
    + '</script>'
    for n, modelo in archivos_modelo.items()
)
paleta = leer_paleta()
exteriores = {color['id'] for color in paleta}
for producto in prod.values():
    if producto['color'] not in exteriores:
        raise SystemExit(f"El color inicial de {producto['nombre']} debe ser liso de exterior.")
three = dependencias / 'three'
bagel = dependencias / '@fontsource/bagel-fat-one'
manrope = dependencias / '@fontsource-variable/manrope'
meshopt = dependencias / 'meshoptimizer'
pako = dependencias / 'pako'
scripts = [three / 'build/three.min.js', three / 'examples/js/loaders/GLTFLoader.js',
           three / 'examples/js/utils/BufferGeometryUtils.js',
           three / 'examples/js/loaders/RGBELoader.js',
           three / 'examples/js/loaders/SVGLoader.js', meshopt / 'meshopt_decoder.js',
           pako / 'dist/pako_inflate.min.js']
scripts_html = '\n'.join(
    '<script>\n' + re.sub(r'(?m)^[ \t]* +\t[ \t]*', lambda m: m[0].expandtabs(4),
                         script.read_text(encoding='utf-8')) + '\n</script>'
    for script in scripts
)
licencias = '\n'.join((paquete / 'LICENSE').read_text(encoding='utf-8')
                      for paquete in (three, bagel, manrope, pako))
licencias += '\n' + (meshopt / 'LICENSE.md').read_text(encoding='utf-8')
estudio = aqui / 'estudio.hdr'
if estudio.stat().st_size > LIMITE_HDR:
    raise SystemExit(f'El HDRI de estudio supera {LIMITE_HDR:,} bytes.')
def plantilla_manual(codigo, manual):
    pagina = (web / 'public' / manual['modulo'].lstrip('/')).with_suffix('.html')
    html_manual = pagina.read_text(encoding='utf-8')
    guia, = re.findall(r'(<div class="guia">.*?</section>\s*</div>)\s*<noscript>', html_manual, re.S)
    guia = re.sub(r'^ *<canvas id="modelo"[^>]*></canvas>\n', '', guia, flags=re.M)
    return f'<template id="manual-{codigo}">\n{guia}\n</template>'


incrustaciones = {
    '<!-- GUIAS_ENSAMBLE -->': '\n'.join(
        plantilla_manual(codigo, producto['manual'])
        for codigo, producto in prod.items() if 'manual' in producto
    ),
    '/*ESTUDIO_HDR*/': en_base64(estudio),
    '<!-- MODELOS -->': modelos_html,
    '/*PRODUCTOS*/{}': json.dumps(prod, ensure_ascii=False),
    '/*MINIATURAS*/{}': json.dumps({
        id_aviso: en_base64(aqui / 'miniaturas' / (id_aviso + '.webp'))
        for id_aviso in prod
    }),
    '/*PALETA*/[]': json.dumps(paleta, ensure_ascii=False),
    '<!-- SCRIPTS -->': scripts_html,
    '<!-- LICENCIAS -->': '<!--\n' + licencias + '\n-->',
    '/*MARCA_MUFFMENT*/': base64.b64encode(
        (web / 'public/logos/muffment-text.svg').read_bytes().replace(
            b'viewBox="0 0 1348.1 766"', b'viewBox="169 144 924 472"'
        )
    ).decode('ascii'),
    '/*ROTULO_MUFFMENT*/': en_base64(aqui / 'rotulo-muffment.svg'),
    '/*MASCOTA_MUFFMENT*/': en_base64(web / 'public/logos/muffment-icon.svg'),
    '/*BAGEL_WOFF2*/': en_base64(bagel / 'files/bagel-fat-one-latin-400-normal.woff2'),
    '/*MANROPE_WOFF2*/': en_base64(manrope / 'files/manrope-latin-wght-normal.woff2'),
}
for marca, contenido in incrustaciones.items():
    if html.count(marca) != 1:
        raise SystemExit(f'index.src.html debe contener exactamente una marca {marca}.')
    html = html.replace(marca, contenido, 1)
salida_bytes = html.encode('utf-8')
if len(salida_bytes) > LIMITE_HTML:
    raise SystemExit(f'El HTML pesa {len(salida_bytes):,} bytes. El límite es {LIMITE_HTML:,}.')
salida.parent.mkdir(parents=True, exist_ok=True)
salida.write_bytes(salida_bytes)
print(f'{salida} {len(salida_bytes) / 1e6:.2f} MB ({len(salida_bytes)} bytes)')
