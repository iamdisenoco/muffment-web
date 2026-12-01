create table public.pedidos_web (
  id uuid primary key default gen_random_uuid(),
  creado_en timestamptz not null default now(),
  referencia text not null unique,
  estado text not null default 'pendiente_pago'
    check (estado in ('pendiente_pago', 'pagado', 'rechazado', 'anulado', 'despachado')),
  cliente jsonb not null,
  envio jsonb not null,
  items jsonb not null,
  subtotal integer not null,
  valor_envio integer not null,
  total integer not null,
  moneda text not null default 'COP',
  cotizacion_envio jsonb,
  bold jsonb,
  pagado_en timestamptz,
  actualizado_en timestamptz
);

create index pedidos_web_estado_idx on public.pedidos_web (estado);
create index pedidos_web_creado_en_idx on public.pedidos_web (creado_en);

alter table public.pedidos_web enable row level security;

comment on table public.pedidos_web is 'Pedidos de la tienda web, accesibles desde el servidor con el rol de servicio.';
comment on column public.pedidos_web.id is 'Identificador interno del pedido.';
comment on column public.pedidos_web.creado_en is 'Fecha de registro del pedido.';
comment on column public.pedidos_web.referencia is 'Referencia única del pedido enviada a Bold.';
comment on column public.pedidos_web.estado is 'Estado del pago y despacho del pedido.';
comment on column public.pedidos_web.cliente is 'Nombre, documento, celular y correo del cliente.';
comment on column public.pedidos_web.envio is 'Municipio, dirección y demás datos de entrega.';
comment on column public.pedidos_web.items is 'Avisos, colores, información y precios calculados en el servidor.';
comment on column public.pedidos_web.subtotal is 'Valor de los avisos antes del envío, en pesos.';
comment on column public.pedidos_web.valor_envio is 'Valor del envío cobrado, en pesos.';
comment on column public.pedidos_web.total is 'Valor total del pedido, en pesos.';
comment on column public.pedidos_web.moneda is 'Código de la moneda del pedido.';
comment on column public.pedidos_web.cotizacion_envio is 'Servicio de transporte seleccionado y su tarifa de Envía.';
comment on column public.pedidos_web.bold is 'Confirmación de Bold y, si ocurre, error al enviar el aviso del pedido.';
comment on column public.pedidos_web.pagado_en is 'Fecha de confirmación del pago.';
comment on column public.pedidos_web.actualizado_en is 'Fecha de la última actualización del pedido.';
