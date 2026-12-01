import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    // Next provee este marcador durante el build. Las pruebas se ejecutan en Node.
    if (specifier === "server-only") {
      return nextResolve("data:text/javascript,export{}", context);
    }
    if (specifier.startsWith("@/")) {
      return nextResolve(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});
