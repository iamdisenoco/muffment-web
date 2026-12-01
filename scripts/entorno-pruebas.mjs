import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    // Next provee este marcador durante el build. Las pruebas se ejecutan en Node.
    if (specifier === "server-only") {
      return nextResolve("data:text/javascript,export{}", context);
    }
    return nextResolve(specifier, context);
  },
});
