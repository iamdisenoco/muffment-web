# Fuente del showroom Mundo MUFFMENT

Copia de `diseno/showroom-vecindario` del repo iamdisenoco-sim-equipo, rama `claude/showroom-vecindario`, commit 92a5f021 (ronda 48, 1-dic-2026).
Es la misma página publicada en https://claude.ai/artifact/1Y35DaufoHyfHzH9oVvDfX (`dist/showroom.html`).
Para la ruta /mundo de la tienda. No se edita aquí: los cambios del showroom se hacen en el repo de origen y se vuelven a copiar.

## Cómo llega a la web
`public/mundo/index.html` es una copia exacta de `dist/showroom.html` y se ve en la ruta `/mundo` (regla en `next.config.ts`).
Al traer una ronda nueva: copiar `dist/showroom.html` encima de `public/mundo/index.html` (`cp showroom-fuente/dist/showroom.html public/mundo/index.html`).
