"use client";

import { useMemo, useSyncExternalStore } from "react";

const clave = "muffment.showroom.carrito.v1";
const cambioLocal = "muffment:carrito";

function suscribir(actualizar: () => void) {
  function alCambiar(event: StorageEvent) {
    if (event.storageArea === localStorage && (event.key === clave || event.key === null)) actualizar();
  }

  window.addEventListener("storage", alCambiar);
  window.addEventListener(cambioLocal, actualizar);
  return () => {
    window.removeEventListener("storage", alCambiar);
    window.removeEventListener(cambioLocal, actualizar);
  };
}

function leer() {
  try {
    return localStorage.getItem(clave) ?? "[]";
  } catch {
    return "[]";
  }
}

export function useCarritoShowroom() {
  const contenido = useSyncExternalStore(suscribir, leer, () => null);
  return useMemo((): unknown[] | null => {
    if (contenido === null) return null;
    try {
      const carrito: unknown = JSON.parse(contenido);
      return Array.isArray(carrito) ? carrito : [];
    } catch {
      return [];
    }
  }, [contenido]);
}

export function guardarCarritoShowroom(carrito: unknown[]) {
  localStorage.setItem(clave, JSON.stringify(carrito));
  window.dispatchEvent(new Event(cambioLocal));
}
