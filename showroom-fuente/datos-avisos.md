# Datos de venta de 3 avisos para la vitrina 3D (30-nov-2026)

Solo lectura. Base consultada por la API de Supabase (`consulta.mjs` dio `fetch failed`).
Ojo con el IVA: `reglas/ventas.md` §5.1 titula la lista «precio de venta, **IVA incluido**», y la
skill `cotizar` dice que MUFFMENT no cobra IVA. En la práctica el valor de lista coincide con el valor
cobrado; **no hay en ninguna fuente un valor "sin IVA" separado**. Tómese el número de lista como
valor final al público.

`public.items` **no tiene columna de valor** (columnas: id, Código, Descripcion, Tipo, Unidad,
comprable, fabricable, Categoria, modelo, Estado STOCK, Stock, …). El valor cobrado se sacó de
`public.ov_detalle.VALOR U`.

---

## 1. Aviso de piso plegable en lámina (rediseño del 5408)

| Campo | Valor | Fuente |
|---|---|---|
| Nombre comercial | **«Piso PLEGABLE Grande»** (lista del bot). En la presentación al cliente ya publicada se usa **«Hablador de Piso Plegable»** | `reglas/ventas.md` §5.1, fila 5408 · `diseno/aviso-plegable-lamina/presentacion/plantilla.html` `<title>` y `<h1>` |
| Regla de nombres | nunca el código; nombre por descripción comercial | `reglas/ventas.md` regla 12 |
| Valor vigente | **$817.000** | Jon, 11-dic-2026 · tarea #1998 |
| Valor anterior | $780.000 | ventas.md §5.1 · `ov_detalle` id 2762 (OV20260116) y 2764 (OV20260117), producto `5408-6 AVISO PLEGABLE LAMINA`, VALOR U 780000 · la presentación consultada mostraba «$780K» |
| Valores históricos | $740.000 en OV20250030, OV20250043, OV20260106 (5408 tubo) | `ov_detalle` ids 2140, 2113, 2727 |
| Ítem en el SIM | id **13719** `5408-6 AVISO PLEGABLE LAMINA`: «AVISO DE PISO PLEGABLE EN A (NUEVO, A LAMINA), PINTURA ELECTROSTATICA, COLOR SEGUN PEDIDO» | `public.items` id 13719 |
| Medidas armado (abierto 30°) | **alto 92,8 × ancho 70,3 × fondo 49,7 cm** (928,2 × 702,6 × 496,8 mm). La página dice «93 × 70 cm» | `presentacion/LEEME.md` «Datos» y docstring de `presentacion/construir.py` (medido en `v2/STEP/conjunto.step`) |
| Medidas en ventas.md | 96 × 70 cm (el de tubo) | ventas.md §5.1 |
| Área de arte | **60 × 80 cm** (ancho × alto): lámina colgante 49112 de 600 × 800 × 1,98 mm, puntas R25 | `construir.py` FICHA «arte 60 × 80 cm» · `DECISIONES.md` §11 fila «lámina» |
| Materiales | marco: **lámina de acero galvanizado 1/8" (3,175 mm)** cortada a láser y doblada, sin soldadura (2 H + soporte + lámina de seguro 49111); tablero: lámina de 2 mm (1,98). Tornillería button 1/4"-20 con tuerca de nylon | `DECISIONES.md` encabezado, §9, §11, §12 · FICHA: «Acero galvanizado de 1/8" y lámina de 2 mm» |
| Acabado | **pintura electrostática** (semimate en el modelo, rugosidad 0,50) | FICHA `ACABADO` · `presentacion/LEEME.md` tabla de materiales |
| Opciones de arte (lo que se ha vendido) | vinilo adhesivo impreso 80 × 60 cm por cara **$60.000–65.000** c/u (se venden 2, una por cara); impresión sobre **lámina magnética** 80 × 60 **$95.000** c/u; plotter de corte de vinilo **$60.000–70.000**; adhesivo de logo según diseño; diseño gráfico DG102 $100.000 | `ov_detalle` ids 2742 (LI049 $65.000), 2718 (LI047 $65.000), 2675 (LI041 800×600 $60.000), 2711 (LI045 800×600 $60.000), 2743 (LI050 lám. magnética $95.000), 2639 (LI034 «doble lámina magnética 800 × 600» $95.000), 2638 (PC074 $70.000), 2631 (PC069 $60.000), 2747 (ADH001 $41.000), 2685 (DG102 $100.000) |
| Dos caras | sí: el aviso en A muestra arte por los dos lados (las ventas llevan 2 adhesivos; la garantía GA20260002 habla de «las dos caras») | `ov_detalle` 2755 y las líneas de arriba en cantidad 2 |
| Cambio de afiche | la lámina cuelga de 2 ganchos (se puede descolgar); la lámina magnética impresa permite cambiar el arte. **No hay texto de venta que lo diga** | `DECISIONES.md` §11 «colgada de los dos ganchos» |
| Peso | **12,81 kg con la lámina · 5,37 kg sin ella** (marco solo: H 2,082 kg c/u, soporte 0,988 kg). Jon pidió no ponerlo en la página (25-oct) | `presentacion/LEEME.md` «Datos» · `DECISIONES.md` §7 y §11 |
| Color para el 3D | presentación hecha en **Naranja Corteza `#cc4310`** (204, 67, 16); herraje zinc (190,194,198); arandelas nylon (18,18,18) | `presentacion/LEEME.md` tabla de materiales · `v2/render/colores.json` |
| Color en que se vende | a pedido («COLOR SEGUN PEDIDO»; +90 colores en la página). Las 2 ventas del 5408-6 fueron **rojo happy** (sin hex medido) | `items` 13719 · `ov_detalle` 2762, 2764 · plantilla globito «Colores +90» |
| Otros datos de venta | 3 años de garantía, «no se oxida» | `plantilla.html` globitos · ventas.md «Especificaciones que sí dices» |
| Modelo 3D listo | `presentacion/modelo/plegable.glb` (739 KB) y `v2/GLB/conjunto.glb` | `presentacion/LEEME.md` |

---

## 2. Top Shelf 5428 en lámina

| Campo | Valor | Fuente |
|---|---|---|
| Nombre comercial | **«Piso TOP SHELF»** (bot). Las OV dicen «Aviso top shelf» | ventas.md §5.1 fila 5428 · `ov_detalle` 2723 |
| Valor | **$725.000** | ventas.md §5.1 · `ov_detalle` id 2723 (OV20260105, 5428) y 2646 (OV20260076, 5428_1 de 75 cm) VALOR U 725000 |
| Valor histórico | $690.000 (OV20260060, may-2026) | `ov_detalle` 2620 |
| Ítem en el SIM | id 12336 `5428 AVISO TOPSHELF DE PISO`: «TUBERIA GALVANIZADA, PINTURA ELECTROSTATICA, BANDEJA SUPERIOR TIPO REPISA». **La versión en lámina no tiene código propio** (L-01/T-01/B-01 son provisionales) | `public.items` 12336 · README Top Shelf «planos para cotizar» |
| Medidas armado (lámina) | **528,4 × 480,9 × 664,6 mm** según la FF (el orden de ejes no está rotulado; por el STEP: X = profundidad 52,8, Z = ancho 48,1, Y = alto 66,5 cm) → **alto 66,5 × ancho 48,1 × fondo 52,8 cm** (lectura mía de ejes, revisar) | `diseno/aviso-topshelf-5428-lamina/ff/datos.json` `dimensions` · README «Medidas y trazabilidad» (ejes del STEP) |
| Medidas en ventas.md | 62 × 46 × 50 cm (el de tubo) | ventas.md §5.1 |
| Área de arte | **2 tableros inclinados de 45 × 47,7 cm** (T-01: 450 × 476,73 mm), uno adelante y otro atrás, a 13° de la vertical. El de tubo tenía tableros de 45 × 45 | README Top Shelf tabla de planos (T-01) y «Continuación» (inclinación 13°) |
| Arte vendido antes | plotter de corte «top shelf big 55*55 cm» $60.000 ×2 (5428_1 de 75 cm) — **55 × 55 no coincide con 45 × 47,7** | `ov_detalle` 2662 |
| Bandeja | repisa arriba, fondo plano 26,4 × 46,2 cm | README «Corrección vigente» |
| Materiales | **lámina CR (cold rolled) calibre 14, 1,9 mm**, cortada a láser y doblada, sin soldadura: 2 laterales, 2 tableros, 1 bandeja; 12 tornillos button inox 1/4" × 3/4" + 12 tuercas remachables | README «planos para cotizar» · `ff/datos.json` materiales (SIM 15549, 15659, 15584) |
| Acabado | **pintura electrostática negro brillante** (así están la FF y los renders) | README «planos para cotizar» · `ff/datos.json` `finish` |
| Opciones de arte | vinilo adhesivo impreso **$60.000** c/u, 2 por aviso (uno por tablero) | `ov_detalle` 2724 (LI048, OV20260105) |
| Dos caras | sí: dos tableros, frente y atrás | README (T-01 cantidad 2) |
| Peso | **10,99 kg (solo láminas)** | `ff/datos.json` `weight` |
| Color para el 3D | renders en **negro brillante** (sin hex medido); herraje inox satinado (rugosidad 0,3) | README «Continuación final», renders `salida/renders/negro_*.png` |
| Color en que se vende | a pedido; ventas: **Blanco** (OV20260105), **almendra liso** (OV20260076) | `ov_detalle` 2723, 2646 |
| Modelo 3D listo | `salida/conjunto.glb` (29 mallas) y `salida/conjunto.step` | README Top Shelf |

---

## 3. Doble Lámina 5423

| Campo | Valor | Fuente |
|---|---|---|
| Nombre comercial | **«Doble Lámina Portable»** (nombre de la web; no está en el bot) | ventas.md §5.1 nota y tabla de discrepancias |
| Valor en la vitrina | **$1.197.000**, sin IVA | Jon 30-nov, Telegram; coincide con las 7 OV |
| Valor anterior, web/ventas.md | **$1.097.000** | ventas.md §5.1 nota «Web 2026» |
| Valor cobrado en el SIM | **$1.197.000** en todas las ventas | `ov_detalle` ids 2768 (OV20260119), 2677 (OV20260090), 2654 (OV20260080), 2559 (OV20260039), 2556 (OV20260037), 2112 y 2134 (5423-2) |
| Diferencias en los valores de OV | OV20260119: anticipo $733.200 + saldo $488.800 = $1.222.000 (¿incluye envío?); OV20260090: «cotización 30-jul $922.200 pagada 100 %» | `ov_detalle` 2768 y 2677, columna DESCRIPCION |
| Ítem en el SIM | id 12320 `5423 AVISO DE PISO DOBLE LAMINA PORTABLE`: «TUBERIA GALVANIZADA, LAMINAS EN ALUMINIO, IMPRESION EN 3D CON FIBRA DE VIDRIO **1630*670*710 MM**» | `public.items` 12320 |
| Medidas armado (hoy, tubo) | **163 × 67 × 71 cm** según items (sin rotular cuál es ancho y cuál fondo). La web dice **170 × 80 cm** | `items` 12320 · ventas.md §5.1 |
| Medidas del concepto en lámina | caja medida en el STEP del concepto: **170 × 60 × 60 cm** (alto × ancho × fondo). Es concepto «para discutir, no para fabricar» | `git show origin/claude/lamina-doblada-conceptos:diseno/lamina-doblada-30nov/STEP/doble_lamina_5423.step` (puntos extremos, medido por mí) · `resumen.md` |
| Área de arte | **2 tableros: grande 46 × 85 cm (49149, 850 × 460) y pequeño 46 × 30 cm (49150, 460 × 300)**, en lámina galvanizada C16 | `bitacora/2026-09-18.md` (tabla 49149/49150) · OC20260364 y OC20260435 · `resumen.md` §1 |
| Duda de medida del arte | la orden de la SAC pide anotar la web como 60 × 40 | `resumen.md` §1 duda (a) |
| Materiales (hoy) | soporte en **tubo inox SCH** con tapas (5423_1), tubos horizontales CR con ganchos galvanizados (5423_2); tableros lámina galvanizada C16; items dice «láminas en aluminio» e «impresión 3D con fibra de vidrio» (tapones) | `items` 13487, 13488, 12320 · bitácora 18-sep |
| Materiales (concepto lámina) | estructura **CR C14 1,9 mm**, láminas **C16 1,5 mm** con pestaña de 15; 2 columnas C 25-40-25 × 1700, 2 patas U 30-60-30 × 600, 2 travesaños; ≈20 tornillos M6; 4 tapones de caucho; se desarma plano | `resumen.md` §1 |
| Acabado | pintura electrostática | `resumen.md` «Reglas comunes» |
| Opciones de arte vendidas | impresión DTF-UV de logo $120.000 (OV20260039); plotter de corte para la parte de arriba $15.000 ×2 (OV20250032); letras magnéticas 350 caracteres $320.000 con «tarjetas magnéticas con rieles + logo» (OV20260090) | `ov_detalle` 2560, 2133, 2678 |
| Una o dos caras | **no está definido**: es la duda (b) del resumen («¿doble lámina = espalda con espalda?») | `resumen.md` §1 |
| Peso | **no encontrado** en ninguna fuente | — |
| Color en que se vende | a pedido; ventas: **Verde Jade** (OV20260090), **Blanco mate** (OV20260039), **marco negro con tableros rosados** (OV20260037). Sin hex medido | `ov_detalle` 2677, 2559, 2556 |
| STEP original de Drive | `5423.STEP`, 3,07 MB, dueño iam.diseno.co@gmail.com, carpeta padre `1budrZuglqd9qKNPxTdBQP02MY5qZlKFv`. **No se bajó**: `drive-bajar.py` da 404 (la cuenta de servicio no ve esa carpeta); el conector de Drive sí lo ve, pero lo entrega en base64 dentro de la respuesta (≈4 MB) y no cabe en el contexto | `get_file_metadata` del conector · salida de `drive-bajar.py` |

---

## Colores medidos (para pintar en 3D)

Solo hay seis colores con hex medido en la carta (`diseno/aviso-plegable-lamina/v2/render/colores.json`):
Blanco Ice `#e5dfc1`, Beige Vintage `#cec59e`, Tulum Zmk `#ac4111`, Naranja Corteza `#cc4310`,
Bali `#2246a1`, Verde Ficus Mtx `#2f5438`. Rojo happy, Verde Jade, negro brillante, almendra: **sin hex en el repo**.

## Aplicación al showroom

La ficha vigente y los colores de partida están en [productos.json](productos.json).
El Top Shelf se muestra en Verde Oliva. El Doble Lámina se prepara desde
`GLB/5423-conjunto.glb` del commit `89df42735ccf5baef5d47c217e77102e4d3db3a2`
del worktree `wt-lamina-doblada-5423-5422`. Tiene una base de dos C abiertas
con radio interior de 100 mm y un canto superior horizontal a 10 mm por
encima de los parales, con transiciones R3/R20 y lados a ras de los
parales. Su STEP mide 163,27 × 57,86 × 58,06 cm
(alto × ancho × fondo).
El [README](README.md) registra los modelos y valores de los avisos añadidos después de esta consulta.

Quedan por confirmar el área de arte y la configuración de caras de la versión nueva del Doble Lámina.
El arte vendido de 55 × 55 cm corresponde a otro tamaño de Top Shelf que el mostrado aquí.

## Valores del Ovalado Estándar y del Plegable Mediano

| Aviso | Código | Valor unitario | Orden de venta |
|---|---|---|---|
| Aviso Ovalado Estándar | 5420 | $915.000 | OV20260110 |
| Plegable Mediano | 5422 | $620.000 | OV20260102 |

Valores indicados en la ronda 17 y corroborados con el catálogo MUFFMENT en
[Ventas §5.1](../../reglas/ventas.md#51-catálogo-muffment-precio-de-venta-iva-incluido--fuente-bot).
