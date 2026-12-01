// Los IDs CAD del seguro y del tablero del Line son obligatorios. Una pieza
// fusionada por error con la tornillería también debe hacer fallar la prueba.
const piezasObligatorias = {
  plegable: ['pintura:seguro_49111', 'pintura:separador_B'],
  'plegable-mediano': ['pintura:seguro_49111', 'pintura:separador_B'],
  5437: ['espejo'],
  5411: ['Imán de neodimio Ø5 × 3'],
  '5411-4': ['Imán de neodimio Ø5 × 3'],
  '5411-5': ['Imán de neodimio Ø5 × 3'],
};

export async function comprobarColor(pagina, id) {
  return pagina.evaluate(async ({ id, obligatorias }) => {
    const aviso = detalle.aviso;
    if (tieneNivelLigero(aviso)) await requerirModeloLigero(aviso);
    const tono = new THREE.Color(PALETA[aviso.color].hex).convertSRGBToLinear();
    const lado = 80;
    const destino = new THREE.WebGLRenderTarget(lado, lado, { encoding: THREE.sRGBEncoding });
    const anterior = renderer.getRenderTarget();
    const prueba = new THREE.Scene();
    const camara = new THREE.OrthographicCamera();
    const luz = new THREE.DirectionalLight(0xffffff, 1.7);
    const ambiente = new THREE.AmbientLight(0xffffff, 0.48);
    const pixeles = new Uint8Array(lado * lado * 4);
    const punto = new THREE.Vector3();
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const normal = new THREE.Vector3(), mayor = new THREE.Vector3();
    const caja = new THREE.Box3();
    const centro = new THREE.Vector3(), centroCara = new THREE.Vector3();
    const envoltura = new THREE.Vector3();
    const vistas = nuevaListaDeMallas();
    for (const modelo of aviso.ligero ? ['detalle', 'distancia'] : ['detalle']) {
      const etiquetas = new Set(vistas.filter(pieza => pieza.modelo === modelo).map(pieza => pieza.etiqueta));
      for (const etiqueta of obligatorias) {
        if (!etiquetas.has(etiqueta)) throw new Error(`${modelo}: falta la malla CAD ${etiqueta}`);
      }
    }
    const cantidades = { pintura: 0, tornilleria: 0 };
    prueba.add(luz, ambiente);

    try {
      renderer.setRenderTarget(destino);
      for (const pieza of vistas) {
        const { malla, etiqueta, inicio, cantidad, pintura, modelo } = pieza;
        const esTornillo = /^(?:herraje|tuerca_inox|flag_alejandra_tornillos|Tornillos inox cabeza de pan|Imán de neodimio Ø5 × 3)$/i.test(etiqueta);
        const otro = /^(?:acrilico|madera_roble|imanes_neodimio|nylon|arandela|vinilo)/i.test(etiqueta);
        if (otro) {
          if (malla.material === herraje) throw new Error(`${modelo}/${etiqueta} quedó en inox`);
          continue;
        }
        if (esTornillo) {
          if (malla.material !== herraje || malla.material.metalness < 0.9) {
            throw new Error(`${modelo}/${etiqueta} debe ser tornillería inox`);
          }
        } else if (malla.material !== pintura || !malla.material.color.equals(tono)) {
          throw new Error(`${modelo}/${etiqueta} debe tener el color elegido`);
        }

        const { geometry } = malla;
        encuadrar(geometry, inicio, cantidad, esTornillo);
        const rango = geometry.drawRange;
        const guardado = { ...rango };
        geometry.setDrawRange(inicio, cantidad);
        const copia = new THREE.Mesh(geometry, malla.material);
        copia.frustumCulled = false;
        prueba.add(copia);
        try {
          renderer.render(prueba, camara);
          renderer.readRenderTargetPixels(destino, 0, 0, lado, lado, pixeles);
          const muestras = [];
          for (let i = 0; i < pixeles.length; i += 4) {
            if (pixeles[i + 3] !== 255) continue;
            const [r, g, b] = pixeles.subarray(i, i + 3);
            // Mide el croma de cada malla aislada, incluso si queda oculta en la ficha.
            muestras.push(esTornillo ? Math.max(r, g, b) - Math.min(r, g, b) : Math.min(r - g, g - b));
          }
          muestras.sort((a, b) => a - b);
          const mediana = muestras[Math.floor(muestras.length / 2)];
          if (muestras.length < 8 || (esTornillo ? mediana > 36 : mediana < 9)) {
            throw new Error(`${modelo}/${etiqueta} tiene ${muestras.length} píxeles y croma mediano ${mediana}`);
          }
          cantidades[esTornillo ? 'tornilleria' : 'pintura']++;
        } finally {
          geometry.setDrawRange(guardado.start, guardado.count);
          prueba.remove(copia);
        }
      }
    } finally {
      renderer.setRenderTarget(anterior);
      destino.dispose();
      invalidarEscena();
    }
    if (!cantidades.pintura) throw new Error(`No se muestreó ninguna lámina en ${id}`);
    return cantidades;

    function nuevaListaDeMallas() {
      const lista = [];
      for (const [modelo, geometria, pintura] of [
        ['detalle', aviso.modelo, aviso.pintura],
        ['distancia', aviso.ligero, aviso.pinturaLigera],
      ]) {
        geometria?.children.forEach(malla => {
          for (const pieza of malla.userData.piezasCAD ?? []) lista.push({ ...pieza, malla, pintura, modelo });
          if (malla.userData.imanesDeCara !== undefined) {
            for (const iman of malla.children) {
              lista.push({ malla: iman, etiqueta: iman.name, inicio: 0, cantidad: iman.geometry.index.count,
                modelo });
            }
          }
        });
      }
      if (aviso.tornillos) {
        const malla = aviso.tornillos;
        lista.push({ malla, etiqueta: malla.name, inicio: 0, cantidad: malla.geometry.index.count,
          modelo: 'montaje' });
      }
      return lista;
    }

    function encuadrar(geometria, inicio, cantidad, acercar) {
      const posiciones = geometria.attributes.position;
      const indice = geometria.index;
      const leer = (destino, i) => destino.fromBufferAttribute(posiciones, indice ? indice.getX(i) : i);
      caja.makeEmpty();
      let areaMayor = 0, radioCara = 0;
      for (let i = inicio; i < inicio + cantidad; i += 3) {
        caja.expandByPoint(leer(a, i));
        caja.expandByPoint(leer(b, i + 1));
        caja.expandByPoint(leer(c, i + 2));
        normal.crossVectors(punto.subVectors(b, a), envoltura.subVectors(c, a));
        const area = normal.lengthSq();
        if (area <= areaMayor) continue;
        areaMayor = area;
        mayor.copy(normal);
        centroCara.copy(a).add(b).add(c).divideScalar(3);
        radioCara = Math.sqrt(Math.max(centroCara.distanceToSquared(a),
          centroCara.distanceToSquared(b), centroCara.distanceToSquared(c))) * 1.1;
      }
      caja.getCenter(centro);
      const radioPieza = caja.getSize(envoltura).length() * 0.56;
      const radio = acercar ? radioCara : radioPieza;
      if (acercar) centro.copy(centroCara);
      if (!(radio > 0 && areaMayor > 0)) throw new Error('Malla vacía');
      // Mira de frente al triángulo más grande de la pieza.
      mayor.normalize();
      camara.up.set(0, Math.abs(mayor.y) > 0.9 ? 0 : 1, Math.abs(mayor.y) > 0.9 ? 1 : 0);
      // Mantén la profundidad del conjunto aunque centres el zoom en un tornillo.
      camara.position.copy(centro).addScaledVector(mayor, radioPieza * 3);
      camara.lookAt(centro);
      camara.left = camara.bottom = -radio;
      camara.right = camara.top = radio;
      camara.near = radioPieza * 0.1;
      camara.far = radioPieza * 6;
      camara.updateProjectionMatrix();
      luz.position.copy(mayor).addScaledVector(punto.set(0, 1, 0), 0.1);
    }
  }, { id, obligatorias: piezasObligatorias[id] ?? [] });
}
