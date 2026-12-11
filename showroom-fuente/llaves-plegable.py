"""Exporta las herramientas en su sistema local de enganche para el visor."""
from math import sqrt
from cadgen import build123d as bd, glb

SALIDA = "../public/mundo/ensamble/piezas"


@glb(out=f"{SALIDA}/llave_allen.glb")
def allen():
    # Bondhus 12209. El extremo corto parte del origen y sale por +X.
    hexagono = 25.4 * 5 / 32
    radio = hexagono / sqrt(3)
    brazo = bd.extrude(
        bd.Plane.YZ * bd.RegularPolygon(radio, 6), amount=21.336 - radio
    )
    mango = bd.extrude(
        bd.Pos(21.336 - radio, 0, 0)
        * bd.Plane.XY * bd.RegularPolygon(radio, 6, rotation=30),
        amount=-(63.5 - hexagono / 2),
    )
    return brazo.fuse(mango)


@glb(out=f"{SALIDA}/llave_fija.glb")
def fija():
    # Proto J3116, ASME B107.100. La boca se mide entre caras planas.
    espesor = 25.4 / 4
    radio = 25.4 / 2
    boca = 12.8
    interior = bd.Plane.YZ.offset(-espesor / 2)
    cabeza = bd.extrude(interior * bd.Circle(radio), amount=espesor)
    mango = bd.Pos(0, -60.5, 0) * bd.Box(espesor * 0.75, 106, 10)
    extremo = bd.extrude(interior * bd.Pos(-107.95, 0) * bd.Circle(radio), amount=espesor)
    abertura = bd.Pos(0, 10, 0) * bd.Box(espesor + 2, 25, boca)
    abertura_opuesta = bd.Pos(0, -118, 0) * bd.Box(espesor + 2, 25, boca)
    return cabeza.fuse(mango, extremo).cut(abertura, abertura_opuesta)


if __name__ == "__main__":
    allen()
    fija()
