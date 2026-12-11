const pasos = [
  {
    titulo: 'Alinea las bisagras',
    indicacion: 'Alinea las dos H y el soporte por los agujeros superiores. Inserta dos arandelas plásticas en cada bisagra.',
    piezas: ['2 estructuras en H', '1 soporte', '4 arandelas plásticas'],
    duracion: 7600,
  },
  {
    titulo: 'Fija las bisagras',
    indicacion: 'Pon una arandela inox bajo la cabeza de cada tornillo button de 1/4 × 1″. Pasa el tornillo por la bisagra y fíjalo con la tuerca de seguridad.',
    piezas: ['2 tornillos button de 1/4 × 1″', '2 arandelas inox', '2 tuercas de seguridad'],
    duracion: 8100,
  },
  {
    titulo: 'Monta el seguro en la H-A',
    indicacion: 'Abre el caballete. Alinea el agujero redondo del seguro con la tuerca remachable de la H-A y fíjalo con el tornillo button de 1/4 × 3/4″. Deja que el seguro pueda girar.',
    piezas: ['1 seguro', '1 tornillo button de 1/4 × 3/4″'],
    duracion: 5900,
  },
  {
    titulo: 'Engancha el seguro en la H-B',
    indicacion: 'Fija el separador en la H-B con el tornillo button de 1/4 × 1″. Gira el seguro y baja el gancho sobre el tornillo, entre la cabeza y el separador.',
    piezas: ['1 separador', '1 tornillo button de 1/4 × 1″'],
    duracion: 6000,
  },
  {
    titulo: 'Cuelga el tablero',
    indicacion: 'Acerca el tablero inclinado por detrás del soporte. Pasa los dos ganchos por las ranuras y baja el tablero hasta que quede asentado.',
    piezas: ['1 tablero'],
    duracion: 4500,
  },
];

export function prepararEnsamble(raiz, canvas, renderer, controlesFlotantes = []) {
  const $ = id => raiz.querySelector(`#${id}`);
  const progreso = $('progreso');
  const reproducir = $('reproducir');
  const botonesPaso = [...raiz.querySelectorAll('[data-paso]')];
  const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
  const base = '/mundo/ensamble';
  let paso = 0;
  let tiempo = 0;
  let jugando = false;
  let arranque;
  let fotograma = 0;
  let visor;
  let activo = false;
  let carga;

  function cambiarPaso(indice) {
    paso = indice;
    const { titulo, indicacion, piezas } = pasos[paso];
    $('contador').textContent = `Paso ${paso + 1} de ${pasos.length}`;
    $('titulo').textContent = titulo;
    $('indicacion').textContent = indicacion;
    $('piezas').replaceChildren(...piezas.map(texto => {
      const item = document.createElement('li');
      item.textContent = texto;
      return item;
    }));
    botonesPaso.forEach((boton, i) => {
      if (i === paso) boton.setAttribute('aria-current', 'step');
      else boton.removeAttribute('aria-current');
    });
    $('anterior').disabled = paso === 0;
    $('siguiente').textContent = paso === pasos.length - 1 ? 'Volver al paso 1' : 'Siguiente →';
    tiempo = Number(movimientoReducido.matches);
    visor?.centrar();
    reproducirPaso(Boolean(visor) && !movimientoReducido.matches);
  }

  function mostrar() {
    progreso.value = Math.round(tiempo * 1000);
    if (activo) visor?.dibujar(paso, tiempo);
  }

  function reproducirPaso(activar) {
    jugando = activar;
    cancelAnimationFrame(fotograma);
    if (activar) {
      arranque = undefined;
      fotograma = requestAnimationFrame(avanzar);
    }
    reproducir.textContent = jugando ? 'Pausar' : tiempo === 1 ? 'Repetir' : 'Reproducir';
    mostrar();
  }

  function avanzar(ahora) {
    const { duracion } = pasos[paso];
    // Usa el mismo reloj desde el primer fotograma, también al reanudar.
    arranque ??= ahora - tiempo * duracion;
    tiempo = Math.max(0, Math.min(1, (ahora - arranque) / duracion));
    if (tiempo === 1) reproducirPaso(false);
    else {
      mostrar();
      fotograma = requestAnimationFrame(avanzar);
    }
  }

  botonesPaso.forEach((boton, i) => boton.addEventListener('click', () => cambiarPaso(i)));
  $('anterior').addEventListener('click', () => cambiarPaso(paso - 1));
  $('siguiente').addEventListener('click', () => cambiarPaso((paso + 1) % pasos.length));
  $('centrar').addEventListener('click', () => {
    visor.centrar();
    mostrar();
  });
  reproducir.addEventListener('click', () => {
    if (!jugando && tiempo === 1) {
      tiempo = 0;
      visor.centrar();
    }
    reproducirPaso(!jugando);
  });
  progreso.addEventListener('input', () => {
    tiempo = Number(progreso.value) / 1000;
    reproducirPaso(false);
  });
  movimientoReducido.addEventListener('change', () => {
    if (activo && movimientoReducido.matches) {
      tiempo = 1;
      reproducirPaso(false);
    }
  });

  async function crearVisor() {
    const T = window.THREE;
    const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    if (!renderer) {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.physicallyCorrectLights = true;
      renderer.outputEncoding = T.sRGBEncoding;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.96;
    }

    const escena = new T.Scene();
    const camara = new T.PerspectiveCamera(43, 1, 0.01, 20);
    const sol = new T.DirectionalLight(0xffead1, 2.25);
    const foco = new T.SpotLight(0xfff1e3, 4.52, 2.9, 31 * Math.PI / 180, 0.62, 2);
    const relleno = new T.SpotLight(0xe6efff, 2.4, 3.5, 37 * Math.PI / 180, 0.72, 2);
    sol.position.set(0.65, 1, 0.47);
    foco.position.set(0.6, 1.43, 1.46);
    relleno.position.set(-0.32, 1.15, 1);
    foco.target.position.set(0.46, 0.47, 0);
    relleno.target.position.set(0.35, 0.65, 0);
    escena.add(sol, foco, foco.target, relleno, relleno.target, new T.HemisphereLight(0xe6efff, 0xd2ba96, 0.87));

    const pintura = new T.MeshPhysicalMaterial({
      color: new T.Color('#ad6034').convertSRGBToLinear(),
      roughness: 0.34, metalness: 0.04, clearcoat: 0.52, clearcoatRoughness: 0.26,
      sheen: new T.Color('#ad6034').convertSRGBToLinear()
        .lerp(new T.Color(0.55, 0.58, 0.64), 0.35).multiplyScalar(0.027),
      side: T.DoubleSide, envMapIntensity: 1.30,
    });
    const inox = new T.MeshStandardMaterial({
      color: 0x848b93, metalness: 0.78, roughness: 0.34, side: T.DoubleSide,
    });
    const plastico = new T.MeshStandardMaterial({
      color: 0xe0d9bd, roughness: 0.55, side: T.DoubleSide,
    });
    const piezasPintadas = ['H_adelante_A', 'H_atras_B', 'soporte', 'seguro_49111', 'lamina_49112'];
    const lados = ['izq', 'der'].map(lado => ({
      lado,
      signo: lado === 'izq' ? -1 : 1,
      plasticas: [1, 2].map(n => `bisagra_plastica_${n}_${lado}`),
      arandela: `bisagra_arandela_${lado}`,
      tornillo: `bisagra_tornillo_${lado}`,
      tuerca: `bisagra_tuerca_${lado}`,
    }));
    const ensamble = new T.Group();
    escena.add(ensamble);
    const nombres = [...piezasPintadas, 'remachable_A', 'remachable_B', 'tornillo_A', 'tornillo_B', 'separador_B',
      ...lados.flatMap(({ plasticas, arandela, tornillo, tuerca }) => [...plasticas, arandela, tornillo, tuerca])];
    const cargador = new T.GLTFLoader();
    const objetos = Object.fromEntries(await Promise.all(nombres.map(async nombre => {
      const { scene } = await cargador.loadAsync(`${base}/piezas/${nombre}.glb`);
      const pieza = new T.Group();
      const material = piezasPintadas.includes(nombre) ? pintura : nombre.includes('plastica') ? plastico : inox;
      scene.traverse(objeto => {
        if (objeto.isMesh) objeto.material = material;
      });
      pieza.add(scene);
      ensamble.add(pieza);
      return [nombre, pieza];
    })));
    const hdr = await new T.RGBELoader().setDataType(T.HalfFloatType).loadAsync(`${base}/recursos/estudio.hdr`);
    const pmrem = new T.PMREMGenerator(renderer);
    escena.environment = pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
    pmrem.dispose();

    // Una sombra suave como la base del visor de producto.
    const textura = document.createElement('canvas');
    textura.width = textura.height = 128;
    const contexto = textura.getContext('2d');
    const gradiente = contexto.createRadialGradient(64, 64, 3, 64, 64, 64);
    gradiente.addColorStop(0, '#3a2e2860');
    gradiente.addColorStop(1, '#3a2e2800');
    contexto.fillStyle = gradiente;
    contexto.fillRect(0, 0, 128, 128);
    const sombra = new T.Mesh(new T.PlaneGeometry(1.13, 0.89), new T.MeshBasicMaterial({
      map: new T.CanvasTexture(textura), transparent: true, depthWrite: false, toneMapped: false,
    }));
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.set(0.3477, -0.006, 0);
    escena.add(sombra);

    const ejeBisagra = v(0, 0.908205, -0.0131115);
    const ejeTablero = v(0.348, 0.86648, -0.007175);
    // Recorrido del tablero por las dos uñas. Tiempo, profundidad, elevación e inclinación.
    const rutaTablero = [
      [0, -0.150, 0.035, 18],
      [0.47, -0.022, 0.014, 18],
      [0.59, -0.012, 0.014, 18],
      [0.71, -0.006, 0.006, 18],
      [0.89, 0, 0, 0],
    ];
    const ejeSeguro = v(0, 0.549962, 0.075014);
    const ejeX = v(1, 0, 0);
    const desplazamiento = v();
    const orbita = new T.Spherical();
    const orientacionInversa = new T.Quaternion();
    const esquina = v();
    const origen = v();
    let giro = 0;
    let elevacion = 0;
    let puntero;

    function tramo(t, desde, hasta) {
      const p = T.MathUtils.clamp((t - desde) / (hasta - desde), 0, 1);
      return p * p * (3 - 2 * p);
    }

    function colocar(nombre, { x = 0, y = 0, z = 0, giroX = 0, eje = ejeBisagra } = {}) {
      const pieza = objetos[nombre];
      pieza.visible = true;
      pieza.rotation.x = giroX;
      desplazamiento.copy(eje).applyAxisAngle(ejeX, giroX);
      pieza.position.copy(eje).sub(desplazamiento).add(v(x, y, z));
    }

    function posar(indice, t) {
      for (const objeto of Object.values(objetos)) objeto.visible = false;

      const alinear = indice === 0 ? tramo(t, 0.04, 0.34) : 1;
      const abrir = indice < 2 ? 0 : indice === 2 ? tramo(t, 0.05, 0.34) : 1;
      // El STEP está abierto 30°. Las dos H giran ±15° alrededor del mismo pasador.
      const cerrado = (1 - abrir) * Math.PI / 12;
      ensamble.position.y = (1 - abrir) * 0.0318;
      const separar = (1 - alinear) * 0.14;
      for (const [marco, remache, orientacion] of [
        ['H_adelante_A', 'remachable_A', 1], ['H_atras_B', 'remachable_B', -1],
      ]) {
        const pose = { z: orientacion * separar, giroX: cerrado * orientacion };
        colocar(marco, pose);
        colocar(remache, pose);
      }
      colocar('soporte', { y: (1 - alinear) * 0.13 });

      lados.forEach(({ signo, plasticas, tornillo, arandela, tuerca }, lado) => {
        const turno = lado * 0.36;
        if (indice > 0 || t >= 0.36 + turno) {
          plasticas.forEach((nombre, n) => {
            const poner = indice === 0 ? tramo(t, 0.39 + turno + n * 0.035, 0.59 + turno + n * 0.035) : 1;
            colocar(nombre, { y: (1 - poner) * (0.073 + n * 0.023) });
          });
        }
        if (indice < 1 || (indice === 1 && t < 0.10 + turno)) return;
        const pasar = indice === 1 ? tramo(t, 0.16 + turno, 0.37 + turno) : 1;
        const apretar = indice === 1 ? tramo(t, 0.38 + turno, 0.58 + turno) : 1;
        colocar(arandela, { x: signo * (1 - pasar) * 0.061 });
        colocar(tornillo, { x: signo * (1 - pasar) * 0.086 });
        if (indice > 1 || t >= 0.37 + turno) {
          colocar(tuerca, { x: -signo * (1 - apretar) * 0.047, giroX: signo * (apretar - 1) * 4 * Math.PI });
        }
      });

      if (indice > 2 || (indice === 2 && t >= 0.38)) {
        const montar = indice === 2 ? tramo(t, 0.42, 0.65) : 1;
        const fijar = indice === 2 ? tramo(t, 0.69, 0.91) : 1;
        const enganchar = indice > 3 ? 1 : indice === 3 ? tramo(t, 0.53, 0.87) : 0;
        colocar('seguro_49111', { x: -0.10 * (1 - montar), giroX: (1 - enganchar) * Math.PI / 3, eje: ejeSeguro });
        if (indice > 2 || t >= 0.65) {
          colocar('tornillo_A', { x: -0.082 * (1 - fijar), giroX: (fijar - 1) * 4 * Math.PI, eje: ejeSeguro });
        }
      }

      if (indice >= 3) {
        const colocarSeparador = indice === 3 ? tramo(t, 0.08, 0.30) : 1;
        const fijar = indice === 3 ? tramo(t, 0.31, 0.52) : 1;
        colocar('separador_B', { x: -0.071 * (1 - colocarSeparador) });
        colocar('tornillo_B', { x: -0.115 * (1 - fijar), giroX: (fijar - 1) * 4 * Math.PI, eje: v(0, 0.55193, -0.10858) });
      }

      if (indice === 4) {
        const anterior = rutaTablero.findLastIndex(([instante], i) => i < rutaTablero.length - 1 && instante <= t);
        const [inicio, z0, y0, angulo0] = rutaTablero[anterior];
        const [fin, z1, y1, angulo1] = rutaTablero[anterior + 1];
        const avance = tramo(t, inicio, fin);
        colocar('lamina_49112', {
          y: T.MathUtils.lerp(y0, y1, avance),
          z: T.MathUtils.lerp(z0, z1, avance),
          giroX: T.MathUtils.degToRad(T.MathUtils.lerp(angulo0, angulo1, avance)),
          eje: ejeTablero,
        });
      }
    }

    const esquinasPiezas = Object.values(objetos).map(pieza => {
      const { min, max } = new T.Box3().setFromObject(pieza);
      const esquinas = [min.x, max.x].flatMap(x =>
        [min.y, max.y].flatMap(y => [min.z, max.z].map(z => v(x, y, z))));
      return { pieza, esquinas };
    });

    let limiteSuperiorNDC = 0.84;

    function dibujar(indice, t) {
      posar(indice, t);
      let azimut = -0.54;
      let altura = 0.30;
      if (indice <= 1) {
        const acercar = indice === 0 ? tramo(t, 0.26, 0.42) : 1;
        const otroLado = indice === 0 ? tramo(t, 0.61, 0.75) : tramo(t, 0.53, 0.67);
        azimut = T.MathUtils.lerp(azimut, T.MathUtils.lerp(-0.98, 0.98, otroLado), acercar);
        altura = T.MathUtils.lerp(altura, 0.31, acercar);
      } else if (indice < 4) {
        const acercar = indice === 2 ? tramo(t, 0.25, 0.44) : 1;
        azimut = T.MathUtils.lerp(azimut, -1.40, acercar);
        altura = T.MathUtils.lerp(altura, 0.20, acercar);
      } else {
        azimut = T.MathUtils.lerp(-2.26, -0.60, tramo(t, 0.52, 1));
      }

      orbita.set(1, T.MathUtils.clamp(Math.PI / 2 - altura - elevacion, 0.34, 1.83), azimut + giro);
      camara.position.setFromSpherical(orbita);
      camara.lookAt(origen);
      orientacionInversa.copy(camara.quaternion).invert();
      ensamble.updateMatrixWorld();

      // Ajusta las piezas visibles de la pose actual en el espacio de la cámara.
      const pendiente = Math.tan(T.MathUtils.degToRad(camara.fov / 2));
      const limiteX = pendiente * camara.aspect * 0.90;
      const limiteY = pendiente * 0.84;
      const limiteSuperior = pendiente * limiteSuperiorNDC;
      let izquierda = -Infinity;
      let derecha = -Infinity;
      let abajo = -Infinity;
      let arriba = -Infinity;
      let techo = -Infinity;
      let cerca = -Infinity;
      for (const { pieza, esquinas } of esquinasPiezas) {
        if (!pieza.visible) continue;
        for (const punto of esquinas) {
          esquina.copy(punto).applyMatrix4(pieza.matrixWorld).applyQuaternion(orientacionInversa);
          izquierda = Math.max(izquierda, esquina.z - esquina.x / limiteX);
          derecha = Math.max(derecha, esquina.z + esquina.x / limiteX);
          abajo = Math.max(abajo, esquina.z - esquina.y / limiteY);
          arriba = Math.max(arriba, esquina.z + esquina.y / limiteY);
          techo = Math.max(techo, esquina.y + esquina.z * limiteSuperior);
          cerca = Math.max(cerca, esquina.z + camara.near);
        }
      }

      // Equilibra los límites opuestos con un desplazamiento lateral de la cámara.
      camara.position.set(0, 0, 0);
      camara.translateX((derecha - izquierda) * limiteX / 2);
      const distancia = Math.max((izquierda + derecha) / 2, (abajo + arriba) / 2, cerca,
        (techo + abajo * limiteY) / (limiteSuperior + limiteY));
      // Conserva el centro original mientras las piezas queden por debajo de los controles.
      camara.translateY(Math.max((arriba - abajo) * limiteY / 2, techo - distancia * limiteSuperior));
      camara.translateZ(distancia);
      renderer.render(escena, camara);
    }

    function ajustar() {
      if (!activo) return;
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const lienzo = canvas.getBoundingClientRect();
      limiteSuperiorNDC = 0.84;
      for (const control of controlesFlotantes) {
        const rect = control.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom <= lienzo.top || rect.top >= lienzo.bottom
          || rect.right <= lienzo.left || rect.left >= lienzo.right) continue;
        const margenSuperior = rect.bottom - lienzo.top + 8;
        limiteSuperiorNDC = Math.min(limiteSuperiorNDC, 1 - 2 * margenSuperior / lienzo.height);
      }
      camara.aspect = clientWidth / clientHeight;
      camara.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(clientWidth, clientHeight, false);
      dibujar(paso, tiempo);
    }
    const observarTamanos = new ResizeObserver(ajustar);
    observarTamanos.observe(canvas);
    controlesFlotantes.forEach(control => observarTamanos.observe(control));

    canvas.addEventListener('pointerdown', evento => {
      if (!activo || !evento.isPrimary || evento.button !== 0) return;
      puntero = { id: evento.pointerId, x: evento.clientX, y: evento.clientY };
      canvas.setPointerCapture(puntero.id);
    });
    canvas.addEventListener('pointermove', evento => {
      if (!activo || puntero?.id !== evento.pointerId) return;
      giro -= (evento.clientX - puntero.x) * 0.009;
      if (evento.pointerType !== 'touch') elevacion += (evento.clientY - puntero.y) * 0.006;
      puntero.x = evento.clientX;
      puntero.y = evento.clientY;
      mostrar();
    });
    canvas.addEventListener('lostpointercapture', () => { puntero = undefined; });
    canvas.addEventListener('keydown', evento => {
      if (!activo) return;
      const cambios = { ArrowLeft: [-0.17, 0], ArrowRight: [0.17, 0], ArrowUp: [0, 0.11], ArrowDown: [0, -0.11] };
      const cambio = cambios[evento.key];
      if (!cambio) return;
      evento.preventDefault();
      giro += cambio[0];
      elevacion += cambio[1];
      mostrar();
    });
    return { ajustar, dibujar, centrar() { giro = elevacion = 0; } };
  }

  async function cargar() {
    try {
      visor = await crearVisor();
      $('estado').hidden = true;
      $('gesto').hidden = false;
      for (const control of [progreso, reproducir, $('centrar')]) control.disabled = false;
      if (activo) {
        cambiarPaso(paso);
        visor.ajustar();
      }
    } catch (error) {
      console.error(error);
      $('estado').textContent = 'No se pudo abrir el modelo 3D. Puedes seguir las instrucciones de cada paso.';
    }
  }

  return {
    abrir() {
      activo = true;
      cambiarPaso(0);
      carga ??= cargar();
      visor?.ajustar();
    },
    cerrar() {
      activo = false;
      reproducirPaso(false);
    },
  };
}

const canvasIndependiente = document.getElementById('modelo');
if (canvasIndependiente) prepararEnsamble(document, canvasIndependiente).abrir();
