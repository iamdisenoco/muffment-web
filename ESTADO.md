# ESTADO — Tienda MUFFMENT (tarea #1391 de cerebro.tareas)

Actualizado: 2026-12-01 · Fase: **estudio terminado, plan listo para Jon. No se ha tocado código ni producción.**

## Plan para Jon (corto, sin jerga)

1. **Lo de Bold que ya hay:** la web ya tiene carrito, formulario de datos y un botón «Pagar» con Bold, y las llaves de Bold ya están guardadas en Vercel. Sirve como base, pero hay que arreglar tres cosas antes de cobrar: el precio lo calcula el navegador (alguien podría cambiarlo), el aviso de pago aprobado no se guarda en ningún lado, y el envío sale de una tabla fija, no de una cotización real.
2. **Bloque 1 – Showroom idéntico en la web:** pasar el «Mundo MUFFMENT» tal cual el artefacto y comparar capturas lado a lado en celular y computador.
3. **Bloque 2 – Carrito con datos:** «agregar al carrito» desde el showroom, y en el carrito nombre, cédula, teléfono, correo y dirección.
4. **Bloque 3 – Envío cotizado con Envía:** desde Medellín a la ciudad del cliente; ya probé la conexión y responde (ej.: Medellín→Bogotá $33.590 con Coordinadora).
5. **Bloque 4 – Pago Bold en modo pruebas:** con tarjetas de prueba, sin cobros reales.
6. **Bloque 5 – Pedido guardado y aviso a Jon:** tabla nueva de pedidos web en Supabase (te muestro el diseño antes de crearla) y aviso cuando entre un pago.

**Lo que necesito de ti, en este orden:**
0. Conectar la cuenta nueva de Vercel a Claude (hoy solo veo la vieja, que está bloqueada).
1. Permiso para que esta sesión lea el repositorio del showroom (sim-equipo); hoy está bloqueado y sin eso no puedo empezar el bloque 1.
2. Peso y medidas de la caja plana de cada producto (si no los tienes, propongo valores y los marco «por confirmar»).
3. Para el bloque 4: entrar a tu panel de Bold y sacar las **llaves de pruebas** (te doy los pasos uno a uno ese día).

### Ampliación del 1-dic (portada, preguntas frecuentes, Vercel nuevo)

- **Cuenta de Vercel:** esta sesión solo ve la cuenta vieja («iamdisenoco's projects»), y esa cuenta está bloqueada para publicar. **La cuenta nueva no aparece**, así que no estamos conectados a ella. Falta que Jon conecte la cuenta nueva a Claude (conector de Vercel) o me invite a ese equipo; después creo ahí el proyecto muffment-web y publico solo una versión de prueba.
- **Bloque 0 – Portada nueva** (va antes del showroom): la misma portada del sitio 1 (fondo azul cobalto, letra Bagel crema, el muñeco asomándose y productos cayendo a los lados), con el texto «Welcome to MUFFMENT World». «World» lleva cada letra en uno de los colores del sitio 1 (naranja, amarillo, verde, rosado, azul claro) y todas las letras se mecen un poquito. Abajo, dos botones: «Ver productos» (lleva al Mundo MUFFMENT) y «Preguntas frecuentes».
- **Bloque 0b – Preguntas frecuentes:** las de Jon (empresa de diseño, todo diseñado desde cero, lámina plegada, corte láser, galvanizada o inoxidable, bajo pedido, unas 4 semanas, llega para armar con manual) más las que ya están en la web (pintura horneable con más de 90 colores, 3 años de garantía, formas de poner la información).
- **Por confirmar con Jon:** (a) en el sitio 1 los colores de las letras salían solo al pasar el mouse; propongo que en «World» se vean fijos. (b) La web dice «proceso de metalizado antes de pintar» y Jon dice «galvanizada o inoxidable»: ¿se dicen las dos cosas? (c) Lo que haya en ventas.md y reglas/ del repositorio SIM no lo pude leer porque ese repositorio está bloqueado para esta sesión.

### ¿Cuándo entra el showroom 3D (Mundo MUFFMENT) a la web? (1-dic, pregunta de Jon)

- **Paso:** es el bloque 1, justo después de la portada (PR #3) y **antes** del carrito, Envía y Bold, porque el carrito se llena desde el showroom. Ruta propuesta: **/mundo**, y el botón «Ver productos» de la portada lleva ahí.
- **Cómo:** para que quede idéntico al artefacto, se sirve el mismo archivo armado (`dist/showroom.html` con sus modelos `glb/` y `productos.json`) dentro de la web en /mundo, sin rehacerlo. Después se le conecta el botón «agregar al carrito» de la web. Se compara lado a lado con el artefacto en 390×844 y 1280×800.
- **Qué falta:** leer la rama `claude/showroom-vecindario` del repo sim-equipo (hoy bloqueado para esta sesión). Alternativa: que la orquestadora copie esos archivos (ronda vigente) a una rama de este repo, p. ej. `claude/showroom-fuente`.
- **Cuándo:** con los archivos en mano, una sesión de trabajo; queda en la vista previa de Vercel el mismo día, una vez exista el proyecto en la cuenta nueva («mis-apps»).

### Vista previa mientras tanto
- Portada y preguntas frecuentes publicadas como página privada de claude.ai: https://claude.ai/artifact/DJ3pC5diZniRmWtbSe4Pa2 (copia fiel del PR #3; comparada lado a lado en 390 y 1280).
- Vercel nuevo: esta sesión ya ve el equipo «mis-apps», pero la creación del proyecto quedó sin aprobar (se interrumpió). Queda pendiente.

---

## Detalle técnico (para las sesiones)

### Qué hay de Bold en el repo
- `src/app/carrito/page.tsx`: checkout en una página. Formulario (nombre, email, teléfono, ciudad, dirección, notas), envío por tabla fija (`src/lib/shipping.ts`, Medellín vs. nacional por tamaño), botón propio que carga `boldPaymentButton.js` y llama `new BoldCheckout({...}).open()`. Redirige a `/gracias`.
- `src/app/api/bold/sign/route.ts`: firma SHA-256 `{orderId}{amount}{currency}{BOLD_SECRET_KEY}` en servidor. Fórmula correcta según la doc.
- `src/app/api/bold/webhook/route.ts`: verifica HMAC-SHA256(base64(body)) contra `x-bold-signature`, pero **solo si el encabezado viene** (sin encabezado acepta todo) y solo hace `console.log`.
- `src/app/gracias/page.tsx`: lee `bold-tx-status` de la URL y vacía el carrito (no verifica nada en servidor).
- Vercel (proyecto `muffment-web`): `NEXT_PUBLIC_BOLD_API_KEY` y `BOLD_SECRET_KEY` existen en **production** y **development**; **no en preview**. No se sabe si son de pruebas o de producción (no se descifraron).

### Huecos a cerrar (bloques 4–5)
1. El monto lo manda el navegador a `/api/bold/sign` → el servidor debe recalcular total = precios del catálogo + cotización Envía, y crear el `orderId`.
2. Webhook: rechazar si falta la firma; guardar pedido; deduplicar por `payment_id`.
3. En modo pruebas Bold **no envía webhooks** → confirmar el pago con la API de consulta (`GET https://payments.api.bold.co/v2/payment-voucher/{orderId}`, header `Authorization: x-api-key <llave de identidad>`), al volver a `/gracias` y como respaldo.
4. Llaves de pruebas como variables de **preview** en Vercel (no tocar las de producción).

### Fuentes Bold (leídas 2026-12-01, «Last updated Nov 18, 2026»)
- Botón y firma de integridad: https://developers.bold.co/pagos-en-linea/boton-de-pagos/integracion-manual/integracion-manual
- Llaves (identidad pública / secreta, par de pruebas y de producción): https://developers.bold.co/pagos-en-linea/llaves-de-integracion
- Modo pruebas y tarjetas (VISA aprobada 4111111111111111, rechazada 4970110000000062): https://developers.bold.co/pagos-en-linea/boton-de-pagos/ambiente-pruebas
- Webhook (CloudEvents, SALE_APPROVED…, HMAC de base64 del cuerpo, responder 200 en <2 s): https://developers.bold.co/webhook
- Consulta de estado (payment_status: APPROVED, REJECTED, PENDING…): https://developers.bold.co/pagos-en-linea/boton-de-pagos/consulta-de-transacciones
- Sin confirmar: que en pruebas la llave del HMAC sea cadena vacía (solo apareció en un resumen; el código actual lo asume).

### Envía
- `POST https://api.envia.com/ship/rate/` responde 200 con la credencial del entorno. Prueba: Medellín (05001000) → Bogotá (11001000), caja 120×60×10 cm, 15 kg → Coordinadora Ground $33.590 (incluye seguro $6.200), día siguiente. Pesos/medidas usados son de ejemplo.

### Bloqueos
- **Vercel no despliega:** todos los despliegues (también el último de main) fallan con «Account is blocked». Sin esto no hay vista previa para comparar el showroom ni probar pagos. Jon debe revisarlo en el panel de Vercel.
- **Repo del showroom** (`iamdisenoco/iamdisenoco-sim-equipo`, rama `claude/showroom-vecindario`): agregarlo a esta sesión fue denegado por permisos. Bloque 1 no puede empezar sin leerlo.
- La tarea del encargo figura como #1390, pero en `cerebro.tareas` es la **#1391** (id 859e134b-…); la #1369 es el showroom.

## Tienda nueva — rama claude/mundo-tienda (1-dic, decisión de Jon)
Todo el sitio nuevo vive en `claude/mundo-tienda` (no se mergea a main). Producción del proyecto «mis-apps» (muffment-web-brown.vercel.app) la despliega la orquestadora desde esta rama.
Encargos para Codex en `encargos/`: 01 sitio cerrado · 02 carrito y datos · 03 envío Envía · 04 pago Bold de prueba · 05 gracias, registro y aviso.

### Propuesta: caja plana por producto (POR CONFIRMAR CON JON)
Largo × ancho × alto en cm · peso en kg. Valores estimados a partir de las medidas del showroom.
| Producto | Caja | Peso |
|---|---|---|
| Plegable Grande | 100 × 75 × 8 | 18 |
| Top Shelf | 75 × 60 × 10 | 12 |
| Doble Lámina | 170 × 65 × 10 | 22 |
| Menú Display | 90 × 60 × 8 | 12 |
| Aviso Ovalado Grande | 150 × 70 × 10 | 20 |
| Aviso ovalado | 105 × 65 × 8 | 14 |
| Plegable Mediano | 80 × 65 × 8 | 11 |
| Aviso Flag | 60 × 60 × 8 | 7 |
| 5436 / 5437 / 5438 | 105 × 65 × 8 | 12 |
| Avisos de pared hasta 45 cm (5402, 5403, 5404, 5405, 5418, 5427) | 50 × 40 × 5 | 2 |
| Avisos de pared de 50–60 cm (5403-1, 5404-1, 5425, 5425-1, 5434) | 65 × 60 × 5 | 4 |
| Habladores de mesa (5411, 5411-2, 5411-4, 5411-5) | 30 × 25 × 8 | 1 |
Varios avisos en un pedido: un paquete por aviso (Envía cotiza la suma).

### Propuesta: tabla de pedidos (no creada; se muestra antes)
Supabase oyidvqfxjkaqcsskcwgu, esquema public, tabla `pedidos_web`:
- id uuid pk, creado_en timestamptz default now(), referencia text único (la que va a Bold, p. ej. MW-20261201-ABCD)
- estado text: pendiente_pago | pagado | rechazado | anulado | despachado
- cliente jsonb (nombre, documento, celular, correo), envio jsonb (departamento, ciudad, dirección, barrio, indicaciones)
- items jsonb (lo calculado en el servidor: producto, color, información, subtotal), subtotal int, valor_envio int, total int, moneda text 'COP'
- cotizacion_envio jsonb (transportadora, servicio, días, respuesta de Envía), bold jsonb (payment_id, estado, respuesta de la consulta), pagado_en timestamptz
- RLS activado sin políticas públicas: solo el servidor (llave de servicio) lee y escribe.
Aviso a Jon al pasar a «pagado»: por definir con la orquestadora (correo o WhatsApp).
