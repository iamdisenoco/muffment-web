# Showroom 3D de MUFFMENT

Abre [dist/showroom.html](dist/showroom.html) en Chromium. El HTML autónomo reúne 26 modelos, la carta de color, las materas del Top Shelf,
Three.js y las fuentes. Funciona sin conexión.
[productos.json](productos.json) define el tipo, la posición, el GLB y el color inicial de cada aviso.

El catálogo se comparte con `/mundo` y cada producto con `/mundo/<código>` (por ejemplo, `/mundo/5411-2`).
También se aceptan `?p=<código>` y `#p=<código>`, con el código de `productos.json`.

En celular y escritorio, cada chip abre la fila de su sección y **Todos** reúne el catálogo.
**Mesa** muestra los habladores sobre mesas individuales de 60 cm de diámetro y 75 cm de alto.
**Pared** abre la columna de ladrillo pintado de 70 × 70 cm y 3 m. Los avisos planos se centran
en las cuatro caras a 15 mm del ladrillo. El 5434 sigue en **Pared** y cuelga bajo el alero
del primer portal después del paño de avisos, con su fijación de techo y dos tornillos inox.
Las flechas recorren cada referencia y, en la ficha, la cámara gira por fuera de la columna
hasta el aviso seleccionado. Las vistas generales de **Todos**, **Pared** y **Mesa** encuadran
varios avisos.
El 5436, el 5437 y el 5438 están junto a los avisos de piso en **Rompetráficos**.
Desliza la fila con el dedo o arrástrala con el mouse. Al soltar, continúa por inercia
antes de encajar en el aviso más cercano. También puedes recorrerla con las flechas **‹** y **›**
a los lados, con la rueda horizontal del mouse o con **←** y **→** en el teclado.
El aviso centrado rebota suavemente y muestra «Toca» con tres flechas encima.

Toca o haz clic en un aviso para abrir su ficha. **Enter** abre el aviso centrado.
Arrastra sobre la escena para orbitarlo. Pellizca o usa la rueda vertical para acercarte o alejarte.
Con **‹** o **›** cambias de aviso. **Volver** o **Esc** te dejan en la fila, con el aviso que
estabas viendo en el centro. El carrito se guarda en el navegador. Al añadir un aviso,
**Ver carrito** aparece junto a la ficha.

## Observaciones de Jon

> «cuando yo abro un aviso y lo pueda mover, que no se desprenda de su posición, sino que yo lo pueda girar en el mundo en el que está y verlo. Pero el aviso de pared, que no se desprenda de la pared porque no tiene sentido».

La cámara orbita alrededor del aviso tal como está instalado. Los avisos de la sección
siguen en la escena al abrir la ficha. En ambas pantallas, la cámara se acerca y orbita hasta
±60° del frente de la fila. La elevación para los avisos de pared va de −10° a +20°.
El paño del Flag se despejó de marquesina y se retiró el vano del plano de montaje.
La platina queda a ras del muro con sus dos cabezas de tornillo de montaje.
El muro conserva la textura fina y la sombra horneada de contacto del aviso.

> «se tiene que ver hiperrealista».

El HDRI [Studio Small 03](https://polyhaven.com/a/studio_small_03) de Poly Haven (CC0)
está embebido en Radiance RGBE a 512 × 256, 529.457 bytes. Three.js lo filtra con PMREM.
Una luz solar y una hemisférica se combinan con ese entorno de reflexión. Dos focos modelan los brillos
del aviso abierto. Todas las láminas, incluidos seguros, platinas, bases y tableros,
toman el color elegido. Los tornillos, las tuercas y los remaches conservan el acero
inoxidable con el reflejo del estudio al cambiar de color. Las fachadas,
el piso y el alero se agrupan en una malla, con mallas propias para la columna y los vidrios.
La oclusión ambiental del entorno está pintada en los vértices. Los avisos, las mesas y la
columna usan sombras de contacto con una textura compartida. La pintura ajusta la capa
transparente, el brillo rasante y la rugosidad según el acabado. Los cantos del aviso actual
redondean el reflejo con sus normales. El cielo y las nubes se dibujan en una malla.
En escritorio, WebGL2 permite desenfocar el fondo de la ficha. En celular, el fondo se dibuja
en WebGL2 con antialias a 1× y conserva su profundidad delante del producto.

> «cuando pase aviso por aviso, se debe centrar bien en la pantalla y debe ocupar casi todo… se queda muy abajo».

La fila centra el aviso activo entre los filtros y el borde inferior de la vista. Al abrir la ficha,
el aviso se encuadra sobre el panel inferior en celular y a la izquierda del panel lateral
en escritorio. El render se activa al mover la cámara, animar un aviso o actualizar la escena.
El DPR general tiene un tope de 1,5. En celular, el aviso enfocado puede llegar a 2× al
detener la cámara. Durante el gesto, la ficha usa 0,8× y la calle 1×. Con `?fps=1` se
muestran los FPS reales de la escena,
las llamadas de dibujo y los triángulos del último cuadro. La escena quieta registra 0 FPS.

> «color: las bolitas al lado de las otras, más chiquitas, que uno pueda seleccionar, y que uno mueva esas bolitas y suene como un tin, como una ruedita para cambiar el color; se ven demasiado falsas, que se vean hiperrealistas».

Al abrir la ficha, **Paso 1 · Elige el color** muestra muestras esféricas con brillo especular. Arrastra
la fila para recorrer la carta. La rueda tiene inercia y se detiene en un color. El paso a otra
muestra emite un tic y vibra en dispositivos compatibles.

> «no está la versión actualizada del modelo 3D, revisa que todo sí está en el modelo actualizado».

Las fuentes de esta versión están en la tabla de modelos. Los valores vigentes están en
[Datos de venta](datos-avisos.md#valores-del-ovalado-estándar-y-del-plegable-mediano).

## Personalizar el aviso

En el **Paso 1**, elige el color de la pintura. El 5411-2 conserva el acabado de acrílico claro y roble.
El **Paso 2** es opcional y muestra los formatos de información disponibles para cada referencia.
**Ver** presenta el ejemplo en el aviso y su descripción sobre la escena. **Añadir** suma una cara o un paquete según
el formato. Usa **−** para retirar una unidad. Las letras magnéticas se venden como **Paquete de 450 letras**
por **$320.000** (OV20260113), en negro o blanco, en los avisos compatibles. El alto relieve de 2 mm comparte las bolitas de la carta de colores lisos del showroom.
**Ver materiales y medidas** está debajo de la lista. **Añadir al carrito** guarda lo elegido. Si el aviso va sin
información, el carrito pide confirmación.

| Área de arte | Avisos | Adhesivo | Lámina magnética | Alto relieve de 2 mm |
| --- | --- | ---: | ---: | ---: |
| Piso grande | Top Shelf, Plegable Grande, Doble Lámina y ambos Ovalados | $60.000 | $95.000 | $180.000 |
| Pared grande | Menú Display, 80 × 50 cm | $60.000 | $95.000 | $180.000 |
| Piso mediano y Flag | Plegable Mediano y Aviso Flag, 46 × 46 cm | $35.000 | $45.000 | $110.000 |
| Pared pequeña | Avisos de la columna y disco colgante | $18.000 | $35.000 | $65.000 |
| Mesa | Habladores | $15.000 | $15.000 | — |

El Menú Display tiene un frente y el Doble Lámina tiene dos tableros
frontales. Para el Doble Lámina, el ejemplo se presenta en el tablero principal.
Los avisos de la columna tienen una cara de arte. El 5427 de aluminio admite adhesivo y alto relieve. El catálogo toma el valor de referencia de
OV20260096 para 5436 ($750.000) y 5437 ($807.000), registrados en la bitácora del 14 y 16 de octubre.
El 5418 vale $110.000. El 5434 y el 5438 figuran por cotizar.

La lámina magnética rectangular usa el logo a color de MUFFMENT y deja visible la pintura alrededor.
El alto relieve usa letras extruidas de 2 mm con bisel.
El menú de ejemplo tiene entre ocho y doce líneas en Manrope según el área del tablero.
Las mayúsculas miden 25 mm.
La lámina tarda 2,4 segundos en acercarse y, con movimiento reducido, aparece ya instalada.

## Modelos de los avisos

La revisión identifica el archivo fuente de cada modelo. Los GLB de Menú y Flag en
`/home/user/aviso-glb-extra/` coinciden byte por byte con los de sus commits.

| Aviso | Archivo fuente | Commit o fecha |
| --- | --- | --- |
| Plegable Grande | Repo del showroom, `diseno/aviso-plegable-lamina/v2/STEP/conjunto.step`, convertido con [plegable-glb.py](plegable-glb.py) | `f2347b3d` · 22-nov-2026 |
| Top Shelf 5428 v2 | `/home/user/iamdisenoco-sim-equipo/diseno/aviso-topshelf-5428-lamina/v2/salida/conjunto.glb` | `e6669621` · 30-nov-2026. Asa a ras, button M6 y tuerca de seguridad |
| Doble Lámina 5423 | `/home/user/wt-lamina-doblada-5423-5422/diseno/aviso-doble-lamina-5423-lamina/GLB/5423-conjunto.glb` | `89df42735ccf5baef5d47c217e77102e4d3db3a2` · Remate superior a ras de los parales, con canto 10 mm por encima y transiciones R3/R20. Base de dos C abiertas con radio interior de 100 mm y alas de 288 mm, y separador a ras del piso |
| Plegable Mediano 5422 | `/home/user/wt-lamina-doblada-5423-5422/diseno/aviso-plegable-mediano-5422-lamina/STEP/conjunto.step`, convertido con `plegable-glb.py` | `d32584b8` · 30-nov-2026 |
| Aviso Ovalado Grande | `/home/user/wt-ovalado/diseno/aviso-ovalado-lamina/grande.glb` | `9282de1a` · 30-nov-2026 |
| Aviso Ovalado Estándar | `/home/user/wt-ovalado/diseno/aviso-ovalado-lamina/estandar.glb` | `9282de1a` · 30-nov-2026 |
| Menú Display | `diseno/5409-soporte-lamina/glb/5409_soporte_U_propuesta.glb` | `42c09907` · 26-oct-2026 |
| Aviso Flag | `diseno/flag-pared-lamina/GLB/flag_alejandra.glb` | `11d71dfd` · 18-nov-2026 |

Los [17 GLB de la ampliación](glb/) provienen de los STEP SolidWorks de diciembre de 2026.
El armador los incluye como bloques de datos inertes. El visor los decodifica al acercarse
a su tramo de la calle o al generar una miniatura del carrito. Las mesas comparten geometría
y materiales mediante instancias.

## Datos y color

- Los textos y valores del catálogo siguen [datos-avisos.md](datos-avisos.md) y los datos
  de `/home/user/aviso-glb-extra/avisos.json` para el Menú Display y el Aviso Flag.
  Las medidas del Plegable Mediano salen del conjunto 5422 a 23,5°. Arranca en Amarillo FR,
  un acabado liso exterior de la carta oficial.
- El Doble Lámina armado mide 1632,7 × 578,6 × 580,6 mm (alto × ancho × fondo).
  Los tableros miden 46 × 85 cm y 46 × 30 cm (ancho × alto). Las tres medidas salen de
  `STEP/5423-conjunto.step` del mismo commit que el GLB, medido con build123d.
- La carta sale de `muffment-web` (`0892b72`), en `src/data/colors.ts`. Incluye las
  36 referencias cuyos acabados son exclusivamente brillante, semi-brillante, mate o semi-mate.
  El armador toma como tono base la mediana del parche central de cada PNG en `public/colors/`.
- El Top Shelf arranca en **Verde Oliva**. Sus tres materas se generan con
  [materas.mjs](materas.mjs) bajo [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).
  El GLB usa Meshopt y conserva sus materiales cuando cambia la pintura del aviso.
- Bagel Fat One conserva la tipografía de títulos del sitio de MUFFMENT. Manrope
  se usa para el cuerpo y los énfasis. Las licencias se incluyen en el HTML.

## Armar

Desde `diseno/showroom-vecindario/`, con las revisiones de la tabla disponibles:

```bash
npm install --no-save --package-lock=false @gltf-transform/core@4.1.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.1.1 meshoptimizer@0.23.0 three@0.128.0 @fontsource/bagel-fat-one@5.3.0 @fontsource-variable/manrope@5.3.0 pako@2.1.0 playwright@1.63.0 pngjs@7.0.0 pixelmatch@5.3.0
```

Con Pillow y build123d 0.11.1 instalados en Python, ejecuta:

```bash
salida_glb="$(mktemp -d)"
lamina=/home/user/wt-lamina-doblada-5423-5422/diseno
git -C "$lamina/.." show 89df42735ccf5baef5d47c217e77102e4d3db3a2:diseno/aviso-doble-lamina-5423-lamina/GLB/5423-conjunto.glb > "$salida_glb/5423-origen.glb"
python3 plegable-glb.py ../aviso-plegable-lamina/v2/STEP/conjunto.step "$salida_glb/plegable-origen.glb"
python3 plegable-glb.py "$lamina/aviso-plegable-mediano-5422-lamina/STEP/conjunto.step" \
  "$salida_glb/plegable-mediano-origen.glb" --nombre 'Plegable Mediano'
node prep.mjs "$salida_glb/plegable-origen.glb" \
  /home/user/iamdisenoco-sim-equipo/diseno/aviso-topshelf-5428-lamina/v2/salida/conjunto.glb \
  "$salida_glb/5423-origen.glb" \
  "$salida_glb/plegable-mediano-origen.glb" \
  /home/user/wt-ovalado/diseno/aviso-ovalado-lamina \
  /home/user/aviso-glb-extra "$salida_glb"
node materas.mjs "$salida_glb/materas.glb"
detalle_glb="$(mktemp -d)"
node preparar-lod.mjs "$salida_glb" "$detalle_glb" glb/lod
python3 armar.py "$detalle_glb" dist/showroom.html /home/user/iamdisenoco/muffment-web "$(npm root)"
```

`prep.mjs` conserva las caras delgadas de las láminas y deduplica los datos de los modelos
del Top Shelf y el Doble Lámina. En el visor, el Top Shelf rota +90° en X para quedar vertical.
El HTML comprime cada GLB por separado y lo descomprime al solicitarlo. Usa la función nativa
del navegador cuando está disponible y lleva el decodificador pako para los demás navegadores.
`preparar-lod.mjs` agrupa las exportaciones CAD por material y genera versiones de detalle
y de distancia con Meshopt. El nivel de distancia conserva las piezas de acero pequeñas.
El armador agrega ambos niveles para los siete avisos de mayor peso y las materas. Los avisos fuera del encuadre se descartan y los alejados visibles
usan la malla ligera. Los PNG de la carta solo se leen al armar para obtener los colores.
El armador verifica los límites de 1,5 MB para el HDRI y 6 MB para el HTML.

## Verificación

Abre `dist/showroom.html` con la red desactivada para comprobar que los modelos de calle y
de detalle se cargan desde el archivo. A 390 × 844, desliza entre ocho avisos y confirma que
la resolución se restaura al terminar cada movimiento.

En iPhone 13 de Playwright, usa toques CDP para abrir **Rompetráficos** y desliza rápido en
horizontal. Comprueba que la cámara sigue el dedo, que la fila encaja y que las flechas
laterales mueven la fila en ambos sentidos. Toca el aviso centrado y comprueba que los
filtros se ocultan. Arrastra para comprobar que orbita, elige un color en el Paso 1 y desplaza
la ficha hasta las opciones del Paso 2. Toca **ⓘ**, **Ver** y **Añadir**. Cierra la vista de arte,
pasa al siguiente aviso con **›**, toca **Volver** y abre **Todos**.

Añade un aviso al carrito y toca cada filtro para comprobar que abre su fila. En
**Todos**, desliza la fila en horizontal para llegar a los avisos de los extremos. Abre
**Avisos de pared** y comprueba que el detalle del Flag oculta las flechas y el contador.
Repite la apertura y el regreso desde escritorio a 1280 × 800 y 1920 × 1080 y revisa la consola.

### Candado de imagen

Antes de cada commit del showroom se corre `patron/comparar.mjs`. Si falla en un producto
que no estaba en el encargo, no se entrega. El patrón incluye la calle y las fichas en
su color por defecto y en Tulum Zink a 390 × 844. La comparación falla si cambia más del
2 % de una vista. En Tulum Zink el candado también mide píxeles de cada malla CAD de
lámina y tornillería con los materiales del visor, incluida la malla ligera si existe.
Así se detectan errores en piezas pequeñas o tapadas por otras en la ficha.

Desde esta carpeta, con las dependencias de la sección de armado instaladas, prepara
Chromium y corre la comparación:

```bash
npx playwright install chromium
node patron/comparar.mjs
```

En un entorno con Chromium ya instalado, puedes indicar su ruta con `SHOWROOM_CHROMIUM`.
Para permitir un cambio del encargo, agrega `--cambio-esperado=ovalado-estandar` o repite el
argumento por cada vista afectada. Usa `calle` para la vista general. Después de revisar
las capturas, agrega `--actualizar` a ese mismo comando para guardar las referencias de las
vistas indicadas y crear las capturas alternas faltantes. Las demás se siguen verificando.
La comprobación de color por malla también debe pasar al actualizar las referencias.
