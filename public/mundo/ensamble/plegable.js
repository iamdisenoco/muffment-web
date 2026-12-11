const pasos = [
  {
    titulo: 'Alinea las bisagras',
    indicacion: 'Alinea las dos H y el soporte por los agujeros superiores. Inserta dos arandelas plásticas en cada bisagra.',
    piezas: ['2 estructuras en H', '1 soporte', '4 arandelas plásticas'],
    duracion: 14200,
  },
  {
    titulo: 'Fija las bisagras',
    indicacion: 'Pon una arandela inox bajo la cabeza de cada tornillo button de 1/4 × 1″. Pasa el tornillo por la bisagra y fíjalo con la tuerca de seguridad.',
    piezas: ['2 tornillos button de 1/4 × 1″', '2 arandelas inox', '2 tuercas de seguridad'],
    duracion: 16400,
  },
  {
    titulo: 'Monta el seguro en la H-A',
    indicacion: 'Abre el caballete. Alinea el agujero redondo del seguro con la tuerca remachable de la H-A y fíjalo con el tornillo button de 1/4 × 3/4″. Deja que el seguro pueda girar.',
    piezas: ['1 seguro', '1 tornillo button de 1/4 × 3/4″'],
    duracion: 8500,
  },
  {
    titulo: 'Engancha el seguro en la H-B',
    indicacion: 'Fija el separador en la H-B con el tornillo button de 1/4 × 1″. Gira el seguro y baja el gancho sobre el tornillo, entre la cabeza y el separador.',
    piezas: ['1 separador', '1 tornillo button de 1/4 × 1″'],
    duracion: 10500,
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
  const velocidad = $('velocidad');
  const botonesPaso = [...raiz.querySelectorAll('[data-paso]')];
  const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
  const mensaje = document.createElement('p');
  mensaje.className = 'ensamble-listo';
  mensaje.setAttribute('role', 'status');
  canvas.after(mensaje);
  let final;
  let animacionFinal = 0;
  const base = '/mundo/ensamble';
  let paso = 0;
  let tiempo = 0;
  let jugando = false;
  let ultimoFotograma;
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

  function celebrar(ahora) {
    animacionFinal = 0;
    const segundos = (ahora - final) / 1000;
    if (activo && segundos < 3.2 && !movimientoReducido.matches) {
      visor.dibujar(paso, tiempo, segundos);
      animacionFinal = requestAnimationFrame(celebrar);
    } else if (activo) visor.dibujar(paso, tiempo);
  }

  function mostrar() {
    const listo = Boolean(visor && activo && paso === pasos.length - 1 && tiempo === 1);
    if (listo && final === undefined) {
      final = performance.now();
      mensaje.textContent = '¡Listo! Tu Plegable está armado';
      if (!movimientoReducido.matches) animacionFinal = requestAnimationFrame(celebrar);
    } else if (!listo && final !== undefined) {
      cancelAnimationFrame(animacionFinal);
      final = undefined;
      mensaje.textContent = '';
    }
    progreso.value = Math.round(tiempo * 1000);
    if (activo) visor?.dibujar(paso, tiempo);
  }

  function reproducirPaso(activar) {
    jugando = activar;
    cancelAnimationFrame(fotograma);
    if (activar) {
      ultimoFotograma = undefined;
      fotograma = requestAnimationFrame(avanzar);
    }
    reproducir.textContent = jugando ? 'Pausar' : tiempo === 1 ? 'Repetir' : 'Reproducir';
    mostrar();
  }

  function avanzar(ahora) {
    const { duracion } = pasos[paso];
    const transcurrido = ahora - (ultimoFotograma ?? ahora);
    ultimoFotograma = ahora;
    tiempo = Math.min(1, tiempo + transcurrido * Number(velocidad.value) / duracion);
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
    visor?.centrar();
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
    const aceroLlave = new T.MeshStandardMaterial({
      color: 0x414b53, metalness: 0.45, roughness: 0.32,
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
      plasticas: [1, 2].map(n => `bisagra_plastica_${n}_${lado}`),
      arandela: `bisagra_arandela_${lado}`,
      tornillo: `bisagra_tornillo_${lado}`,
      tuerca: `bisagra_tuerca_${lado}`,
    }));
    const ensamble = new T.Group();
    escena.add(ensamble);
    const nombres = [...piezasPintadas, 'llave_allen', 'llave_fija', 'remachable_A', 'remachable_B', 'tornillo_A', 'tornillo_B', 'separador_B',
      ...lados.flatMap(({ plasticas, arandela, tornillo, tuerca }) => [...plasticas, arandela, tornillo, tuerca])];
    const cargador = new T.GLTFLoader();
    // Las roscas lisas de los GLB comparten Ø 6,35 mm. Compensa la cuerda
    // de su teselación interior (0,0061 mm) para que el vástago pueda girar.
    function despejarRosca(malla) {
      const vertices = malla.geometry.attributes.position;
      for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i);
        const y = vertices.getY(i);
        const radio = Math.hypot(x, y);
        if (Math.abs(radio - 0.003175) > 0.000002) continue;
        const escala = 1 + 0.000012 / radio;
        vertices.setXY(i, x * escala, y * escala);
      }
      vertices.needsUpdate = true;
    }
    const buttonUnaPulgada = cargador.loadAsync(`${base}/piezas/bisagra_tornillo_izq.glb`);
    const objetos = Object.fromEntries(await Promise.all(nombres.map(async nombre => {
      const usaButtonComun = ['bisagra_tornillo_izq', 'bisagra_tornillo_der', 'tornillo_B'].includes(nombre);
      const { scene: fuente } = await (usaButtonComun ? buttonUnaPulgada : cargador.loadAsync(`${base}/piezas/${nombre}.glb`));
      const scene = usaButtonComun ? fuente.clone() : fuente;
      if (nombre === 'bisagra_tornillo_der') {
        scene.rotateOnWorldAxis(v(0, 1, 0), Math.PI);
        scene.position.x = 0.695455;
        scene.position.z = -0.026223;
      }
      if (nombre === 'tornillo_B') {
        scene.position.set(-0.000950000029, -0.356276556, -0.095464015);
      }
      const pieza = new T.Group();
      let material = inox;
      if (piezasPintadas.includes(nombre)) material = pintura;
      if (nombre.includes('plastica')) material = plastico;
      if (nombre.startsWith('llave_')) material = aceroLlave;
      scene.traverse(objeto => {
        if (!objeto.isMesh) return;
        objeto.material = material;
        if (/^(remachable_|bisagra_tuerca_)/.test(nombre)) despejarRosca(objeto);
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
    // Puntos de la suela medidos en el GLB. El contacto cambia con la apertura.
    const apoyo = [
      v(0, 0.000001397, 0.228534242),
      v(0, 0.000068332, 0.229363379),
      v(0, 0.000234720, 0.230178402),
    ];
    const ejeTablero = v(0.348, 0.86648, -0.007175);
    // Recorrido del tablero por las dos uñas. Tiempo, profundidad, elevación e inclinación.
    const rutaTablero = [
      [0, -0.150, 0.035, 18],
      [0.47, -0.022, 0.014, 18],
      [0.59, -0.012, 0.014, 18],
      [0.71, -0.006, 0.006, 18],
      [0.89, 0, 0, 0],
    ];
    const ejeSeguro = v(0, 0.549962079, 0.075013954);
    const ejeX = v(1, 0, 0);
    const desplazamiento = v();
    const orbita = new T.Spherical();
    const orientacionInversa = new T.Quaternion();
    const rayoZoom = new T.Raycaster();
    const esquina = v();
    const origen = v();
    let giro = 0;
    let elevacion = 0;
    let zoom = 1;
    const punteros = new Map();
    const orientacionAllen = new T.Quaternion().setFromAxisAngle(ejeX, Math.PI / 2);
    const arribaMundo = v(0, 1, 0);
    const giroDerecho = new T.Quaternion().setFromAxisAngle(arribaMundo, Math.PI);
    const espera = 1.2;
    const finEnganche = 8.6;
    const arandelasPlasticas = [
      { inicio: 1.2, fin: 2.1, lado: 0, n: 0 },
      { inicio: 4.1, fin: 5, lado: 1, n: 0 },
      { inicio: 7.1, fin: 8, lado: 1, n: 1 },
      { inicio: 10, fin: 10.9, lado: 0, n: 1 },
    ];
    const centrosBisagra = [0.004175, 0.69128].map(x => v(x, ejeBisagra.y, ejeBisagra.z));
    const tomaSeguro = { pieza: 2.1, asiento: 3, pausa: 0.65, punto: v(-0.0060267, 0.549962, 0.075014) };
    const tomaSeparador = { pieza: 1.5, asiento: 2.4, pausa: 0.85, punto: v(-0.0060267, 0.551928441, -0.108575515) };
    const posicionesLlaves = {
      llave_allen: { posicion: v(-0.055, 0.002291, 0.17), giro: new T.Quaternion().setFromAxisAngle(ejeX, Math.PI / 2) },
      llave_fija: { posicion: v(-0.055, 0.003175, 0.24), giro: new T.Quaternion().setFromAxisAngle(v(0, 0, 1), Math.PI / 2) },
    };
    const tornilleria = [
      [
        { arandela: 1.05, inicio: 2.5, ritmo: 1, signo: -1, punto: v(-0.0050767, 0.908205, -0.0131115) },
        { arandela: 9.35, inicio: 10.8, ritmo: 0.80, signo: 1, punto: v(0.700532, 0.908205, -0.0131115) },
      ],
      ...[tomaSeguro, tomaSeparador].map(toma => [{
        ...toma, inicio: toma.asiento + toma.pausa, ritmo: 1, signo: -1,
      }]),
    ];
    const segundos = (indice, t) => t * pasos[indice].duracion / 1000;

    function tramo(t, desde, hasta) {
      const p = T.MathUtils.clamp((t - desde) / (hasta - desde), 0, 1);
      return p * p * (3 - 2 * p);
    }

    const espacioBisagra = reloj => (1 - tramo(reloj, 5.05, 5.85)) * 0.018;

    function colocar(nombre, { x = 0, y = 0, z = 0, giroX = 0, eje = ejeBisagra } = {}) {
      const pieza = objetos[nombre];
      pieza.visible = true;
      pieza.rotation.x = giroX;
      desplazamiento.copy(eje).applyAxisAngle(ejeX, giroX);
      pieza.position.copy(eje).sub(desplazamiento).add(v(x, y, z));
    }

    function posarLlave(nombre, posicion, giroHerramienta, avance) {
      const llave = objetos[nombre];
      const reposo = posicionesLlaves[nombre];
      const piso = reposo.posicion.clone().sub(ensamble.position);
      llave.visible = true;
      llave.position.copy(piso).lerp(posicion, avance);
      const arco = Math.sin(Math.PI * avance);
      llave.position.y += arco * 0.16;
      llave.position.z += arco * 0.23;
      llave.quaternion.copy(reposo.giro).slerp(giroHerramienta, avance);
    }

    function atornillar(nombre, toma, reloj, lado) {
      const { inicio, ritmo, punto, signo, arandela } = toma;
      if (lado && reloj >= arandela) {
        const asiento = tramo(reloj, arandela, arandela + 0.85);
        colocar(lado.arandela, { x: signo * (1 - asiento) * 0.020 });
      }
      const t = (reloj - inicio) / ritmo;
      if (t < 0) return;
      const llegar = tramo(t, 0, 1);
      const girar = T.MathUtils.clamp((t - 1.5) / 1.6, 0, 1);
      const asentarTuerca = lado ? tramo(t, 3.1, 4) : 1;
      const entrar = (1 - llegar) * 0.010 + (1 - girar) * 0.00381;
      const giroX = signo * ((1 - girar) * 3 + (1 - asentarTuerca)) * 2 * Math.PI;
      colocar(nombre, { x: signo * entrar, giroX, eje: punto });

      if (lado && t >= 2.35) {
        const apretar = tramo(t, 4, 4.4);
        const giroFinal = Math.PI / 15;
        // 1/4–20: 1,27 mm por vuelta. La fija sostiene la tuerca durante la última vuelta del tornillo.
        const avanceFinal = 0.00127 * giroFinal / (2 * Math.PI);
        const x = -signo * ((1 - asentarTuerca) * 0.00127 + (1 - apretar) * avanceFinal);
        const rotacion = signo * (apretar - 1) * giroFinal;
        colocar(lado.tuerca, { x, giroX: rotacion, eje: punto });
        if (t <= 5.8) {
          const retirar = tramo(t, 4.4, 4.95) * 0.042;
          const encajar = (1 - tramo(t, 2.9, 3.1)) * 0.042;
          const centro = signo < 0 ? 0.01671 : 0.678745;
          const anguloLlave = rotacion + Math.PI / 6;
          const recorrido = retirar + encajar;
          const posicion = v(0, 0, 0.005 + recorrido).applyAxisAngle(ejeX, anguloLlave);
          // La boca se aparta hacia el interior al despejar el canto de la H.
          posicion.add(v(centro + x - signo * recorrido * 20 / 42, punto.y, punto.z));
          const giroFija = new T.Quaternion().setFromAxisAngle(ejeX, anguloLlave);
          posarLlave('llave_fija', posicion, giroFija, tramo(t, 2.35, 2.9) - tramo(t, 4.95, 5.8));
        }
      }

      const retirarAllen = lado ? 4.4 : 3.1;
      if (t >= 0.2 && t <= retirarAllen + 1.45) {
        const distancia = (1 - tramo(t, 1, 1.5)) * 0.036
          + tramo(t, retirarAllen, retirarAllen + 0.55) * 0.040 - 0.00145;
        const posicion = punto.clone();
        posicion.x += signo * (entrar + distancia);
        const giroAllen = new T.Quaternion().setFromAxisAngle(ejeX, giroX);
        if (signo < 0) giroAllen.multiply(giroDerecho);
        giroAllen.multiply(orientacionAllen);
        posarLlave('llave_allen', posicion, giroAllen,
          tramo(t, 0.2, 1) - tramo(t, retirarAllen + 0.55, retirarAllen + 1.45));
      }
    }

    function posar(indice, t) {
      for (const objeto of Object.values(objetos)) objeto.visible = false;

      const reloj = segundos(indice, t);
      const alinear = indice === 0 ? tramo(reloj, 0, 1) : 1;
      const espacio = indice === 0 ? espacioBisagra(reloj) : 0;
      const abrir = indice < 2 ? 0 : indice === 2 ? tramo(reloj, 0.25, 1.65) : 1;
      // Del mínimo de 4° al STEP abierto a 30°, sin cruzar las remachables.
      const cerrado = (1 - abrir) * T.MathUtils.degToRad(13);
      ensamble.position.y = Math.max(0, ...apoyo.map(punto => -punto.clone()
        .sub(ejeBisagra).applyAxisAngle(ejeX, cerrado).add(ejeBisagra).y));
      for (const [nombre, { posicion, giro: giroLlave }] of Object.entries(posicionesLlaves)) {
        posarLlave(nombre, posicion, giroLlave, 0);
      }
      const separar = (1 - alinear) * 0.14;
      for (const [marco, remache, orientacion] of [
        ['H_adelante_A', 'remachable_A', 1], ['H_atras_B', 'remachable_B', -1],
      ]) {
        const pose = { x: -orientacion * espacio, z: orientacion * separar, giroX: cerrado * orientacion };
        colocar(marco, pose);
        colocar(remache, pose);
      }
      const ySueloSoporte = -0.86304 - ensamble.position.y;
      const alzarSoporte = tramo(reloj, 11.5, 12.6);
      const centrarSoporte = tramo(reloj, 12.6, 13.2);
      colocar('soporte', indice === 0 ? {
        y: T.MathUtils.lerp(ySueloSoporte, 0.11, alzarSoporte) * (1 - tramo(reloj, 13.2, 14.2)),
        z: -0.18 * (1 - centrarSoporte),
      } : undefined);

      if (indice === 0) {
        for (const { inicio, fin, lado, n } of arandelasPlasticas) {
          if (reloj < inicio) continue;
          // La primera arandela apoya en la oreja exterior y la segunda en
          // la interior. Ambas acompañan a su oreja al cerrarse el hueco.
          const haciaDentro = lado === 0 ? 1 : -1;
          const oreja = (n === 0 ? -espacio : espacio) * haciaDentro;
          const carrera = (n === 0 ? 0.014 : 0.018) * haciaDentro;
          colocar(lados[lado].plasticas[n], { x: oreja + carrera * (1 - tramo(reloj, inicio, fin)) });
        }
      }
      lados.forEach(({ plasticas, tornillo, arandela, tuerca }, lado) => {
        if (indice > 0) plasticas.forEach(nombre => colocar(nombre));
        if (indice === 1) atornillar(tornillo, tornilleria[0][lado], reloj, lados[lado]);
        if (indice > 1) {
          colocar(arandela);
          colocar(tornillo);
          colocar(tuerca);
        }
      });

      if (indice > 2 || (indice === 2 && reloj >= tomaSeguro.pieza)) {
        const carrera = indice === 2 ? 0.027 * (1 - tramo(reloj, tomaSeguro.pieza, tomaSeguro.asiento)) : 0;
        const enganchar = indice > 3 ? 1 : indice === 3 ? tramo(reloj, 7.1, finEnganche) : 0;
        colocar('seguro_49111', { x: -carrera, giroX: (1 - enganchar) * Math.PI / 3, eje: ejeSeguro });
        if (indice === 2) atornillar('tornillo_A', tornilleria[1][0], reloj);
        else colocar('tornillo_A');
      }

      if (indice > 3 || (indice === 3 && reloj >= tomaSeparador.pieza)) {
        const carrera = indice === 3 ? 0.025 * (1 - tramo(reloj, tomaSeparador.pieza, tomaSeparador.asiento)) : 0;
        colocar('separador_B', { x: -carrera });
        if (indice === 3) atornillar('tornillo_B', tornilleria[2][0], reloj);
        else colocar('tornillo_B');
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

    const colores = [0x3236b7, 0xf3a822, 0xc51d1c, 0xd12b66, 0x2779cd, 0x008f73, 0xe65a18, 0x7a9b00];
    const papel = new T.PlaneGeometry(0.0055, 0.011);
    const materialesPapel = colores.map(color => new T.MeshBasicMaterial({
      color, side: T.DoubleSide, toneMapped: false,
    }));
    const confeti = Array.from({ length: 210 }, (_, i) => {
      const hoja = new T.Mesh(papel, materialesPapel[i % colores.length]);
      hoja.visible = false;
      hoja.scale.setScalar(0.7 + 0.55 * (i % 13) / 12);
      escena.add(hoja);
      const angulo = i * 2.399963;
      const fuerza = 0.25 + 0.75 * ((i * 37 % 211) / 211);
      return { hoja, angulo, fuerza, demora: (i % 11) * 0.018 };
    });

    function dibujarConfeti(t) {
      const profundidad = 0.8;
      const semialto = profundidad * Math.tan(T.MathUtils.degToRad(camara.fov / 2));
      const semiancho = semialto * camara.aspect;
      for (const { hoja, angulo, fuerza, demora } of confeti) {
        const vuelo = t - demora;
        const expansion = (1 - Math.exp(-3.6 * Math.max(0, vuelo))) * fuerza;
        const altura = -0.18 + vuelo * (0.8 + 0.57 * fuerza) - 0.57 * vuelo ** 2
          + Math.sin(angulo) * expansion * 0.67;
        hoja.visible = vuelo >= 0 && altura > -1.08;
        if (!hoja.visible) continue;
        hoja.position.set(Math.cos(angulo) * expansion * semiancho, altura * semialto, -profundidad);
        camara.localToWorld(hoja.position);
        hoja.rotation.set(angulo + vuelo * 7, angulo - vuelo * 4, angulo + vuelo * 3);
      }
    }

    const esquinasPiezas = Object.entries(objetos).map(([nombre, pieza]) => {
      const { min, max } = new T.Box3().setFromObject(pieza);
      const esquinas = [min.x, max.x].flatMap(x =>
        [min.y, max.y].flatMap(y => [min.z, max.z].map(z => v(x, y, z))));
      return { nombre, pieza, esquinas };
    });

    let limiteSuperiorNDC = 0.84;

    function dibujar(indice, t, tiempoConfeti = -1) {
      posar(indice, t);
      let azimut = -0.54;
      let altura = 0.30;
      if (indice === 4) {
        azimut = T.MathUtils.lerp(-2.26, -0.60, tramo(t, 0.52, 1));
      }

      const reloj = segundos(indice, t);
      let primerPlano;
      let acercamiento = 0;
      if (indice === 0) {
        for (const { inicio, fin, lado, n } of arandelasPlasticas) {
          const enfoque = tramo(reloj, inicio - 0.4, inicio)
            - tramo(reloj, fin + espera, fin + espera + 0.4);
          if (enfoque <= 0) continue;
          primerPlano = centrosBisagra[lado].clone();
          if (n === 1) primerPlano.x += lado === 0 ? 0.005175 : -0.005175;
          primerPlano.x += (lado === n ? -1 : 1) * espacioBisagra(reloj);
          acercamiento = enfoque;
          azimut = T.MathUtils.lerp(azimut, (lado === 0 ? 1 : -1) * (n === 0 ? 0.49 : 0.42), enfoque);
          altura = T.MathUtils.lerp(altura, 0.68, enfoque);
        }
      }
      for (const toma of tornilleria[indice - 1] ?? []) {
        const { inicio, ritmo, signo } = toma;
        const instalar = indice === 1 ? 4.4 : 3.1;
        const fin = (indice === 3 ? finEnganche : inicio + instalar * ritmo) + espera;
        const detalle = toma.arandela ?? toma.pieza;
        const entrar = tramo(reloj, detalle - 0.85, detalle);
        const salir = tramo(reloj, fin, fin + 0.82 * ritmo);
        if (entrar <= salir) continue;
        primerPlano = toma.punto;
        acercamiento = entrar - salir;
        const vistaTuerca = indice === 1 ? tramo(reloj, inicio + 2.8 * ritmo, inicio + 3.85 * ritmo) : 0;
        const angulo = T.MathUtils.lerp(signo * 1.09, -signo * 0.58, vistaTuerca);
        azimut = T.MathUtils.lerp(azimut, angulo, acercamiento);
        altura = T.MathUtils.lerp(altura, 0.24, acercamiento);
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
      let lejos = Infinity;
      for (const { nombre, pieza, esquinas } of esquinasPiezas) {
        if (nombre.startsWith('llave_') && pieza.position.y + ensamble.position.y > 0.006) continue;
        if (!pieza.visible) continue;
        for (const punto of esquinas) {
          esquina.copy(punto).applyMatrix4(pieza.matrixWorld).applyQuaternion(orientacionInversa);
          izquierda = Math.max(izquierda, esquina.z - esquina.x / limiteX);
          derecha = Math.max(derecha, esquina.z + esquina.x / limiteX);
          abajo = Math.max(abajo, esquina.z - esquina.y / limiteY);
          arriba = Math.max(arriba, esquina.z + esquina.y / limiteY);
          techo = Math.max(techo, esquina.y + esquina.z * limiteSuperior);
          cerca = Math.max(cerca, esquina.z + camara.near);
          lejos = Math.min(lejos, esquina.z);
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
      const direccion = camara.getWorldDirection(v());
      const radioGeneral = distancia - (cerca + lejos) / 2;
      const recorridoSeguro = Math.max(0, distancia - cerca - 0.015);
      camara.position.addScaledVector(direccion, Math.min((1 - zoom) * radioGeneral, recorridoSeguro));
      if (primerPlano) {
        const blanco = primerPlano.clone().add(ensamble.position);
        const radio = Math.max(indice <= 1 ? 0.145 : 0.19, 0.10 / Math.min(camara.aspect, 1));
        blanco.add(v(0, 0.026, 0).applyQuaternion(camara.quaternion));
        const haciaCamara = direccion.clone().negate();
        rayoZoom.set(blanco, haciaCamara);
        const impactos = rayoZoom.intersectObjects(esquinasPiezas.filter(({ nombre, pieza }) => pieza.visible && !nombre.startsWith('llave_'))
          .map(({ pieza }) => pieza), true);
        const distanciaLibre = (impactos.at(-1)?.distance ?? 0) + 0.025;
        const detalle = blanco.addScaledVector(haciaCamara, Math.max(0.10, distanciaLibre, radio * zoom));
        camara.position.lerp(detalle, acercamiento);
      }
      dibujarConfeti(tiempoConfeti);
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

    function ampliar(factor) {
      zoom = T.MathUtils.clamp(zoom * factor, 0.45, 2.8);
      mostrar();
    }
    const distanciaDedos = () => {
      const [a, b] = punteros.values();
      return a.distanceTo(b);
    };
    canvas.addEventListener('pointerdown', evento => {
      if (!activo || evento.button !== 0 || punteros.size === 2) return;
      punteros.set(evento.pointerId, v(evento.clientX, evento.clientY));
      canvas.setPointerCapture(evento.pointerId);
    });
    canvas.addEventListener('pointermove', evento => {
      const punto = punteros.get(evento.pointerId);
      if (!activo || !punto) return;
      if (punteros.size === 2) {
        const antes = distanciaDedos();
        punto.set(evento.clientX, evento.clientY, 0);
        ampliar(Math.max(4, antes) / Math.max(4, distanciaDedos()));
        return;
      }
      giro -= (evento.clientX - punto.x) * 0.009;
      if (evento.pointerType !== 'touch') elevacion += (evento.clientY - punto.y) * 0.006;
      punto.set(evento.clientX, evento.clientY, 0);
      mostrar();
    });
    const soltar = evento => punteros.delete(evento.pointerId);
    canvas.addEventListener('pointerup', soltar);
    canvas.addEventListener('pointercancel', soltar);
    canvas.addEventListener('lostpointercapture', soltar);
    canvas.addEventListener('wheel', evento => {
      if (!activo) return;
      evento.preventDefault();
      const pixeles = evento.deltaY * (evento.deltaMode === 1 ? 16 : evento.deltaMode === 2 ? canvas.clientHeight : 1);
      ampliar(Math.exp(pixeles * 0.0018));
    }, { passive: false });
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
    return { ajustar, dibujar, centrar() { giro = elevacion = 0; zoom = 1; punteros.clear(); } };
  }

  async function cargar() {
    try {
      visor = await crearVisor();
      $('estado').hidden = true;
      $('gesto').hidden = false;
      for (const control of [progreso, reproducir, velocidad, $('centrar')]) control.disabled = false;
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
