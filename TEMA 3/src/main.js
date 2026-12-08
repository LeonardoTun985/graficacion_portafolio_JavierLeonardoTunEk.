
import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import './style.css';


// ESCENA

const contenedor = document.querySelector('#escena');

if (!contenedor) {
  throw new Error('No se encontró el elemento #escena en index.html');
}

const escena = new THREE.Scene();
escena.background = new THREE.Color(0x9bbbd0);
escena.fog = new THREE.Fog(0x9bbbd0, 65, 175);

const camara = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);

camara.position.set(0, 2, 32);

const renderizador = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
renderizador.outputColorSpace = THREE.SRGBColorSpace;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 1.25;

contenedor.appendChild(renderizador.domElement);

const controles = new PointerLockControls(camara, renderizador.domElement);

// ILUMINACIÓN

const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.7);
escena.add(luzAmbiente);

const luzCielo = new THREE.HemisphereLight(0xc8e5ff, 0x59432e, 1.8);
escena.add(luzCielo);

const luzSol = new THREE.DirectionalLight(0xffe1ad, 3.5);

luzSol.position.set(-45, 55, -90);
luzSol.castShadow = true;
luzSol.shadow.mapSize.set(2048, 2048);
luzSol.shadow.camera.left = -70;
luzSol.shadow.camera.right = 70;
luzSol.shadow.camera.top = 70;
luzSol.shadow.camera.bottom = -70;
luzSol.shadow.camera.near = 1;
luzSol.shadow.camera.far = 180;
luzSol.shadow.normalBias = 0.035;
luzSol.shadow.bias = -0.00015;
luzSol.shadow.radius = 4;

escena.add(luzSol);

const grupoSol = new THREE.Group();
grupoSol.position.copy(luzSol.position);

const esferaSol = new THREE.Mesh(
  new THREE.SphereGeometry(5, 48, 48),
  new THREE.MeshBasicMaterial({
    color: 0xffd45c,
    fog: false
  })
);

grupoSol.add(esferaSol);

const canvasSol = document.createElement('canvas');
canvasSol.width = 256;
canvasSol.height = 256;

const contextoSol = canvasSol.getContext('2d');

const gradienteSol = contextoSol.createRadialGradient(
  128, 128, 10,
  128, 128, 128
);

gradienteSol.addColorStop(0, 'rgba(255,245,180,0.9)');
gradienteSol.addColorStop(0.25, 'rgba(255,210,90,0.45)');
gradienteSol.addColorStop(0.6, 'rgba(255,160,50,0.15)');
gradienteSol.addColorStop(1, 'rgba(255,150,40,0)');

contextoSol.fillStyle = gradienteSol;
contextoSol.fillRect(0, 0, 256, 256);

const texturaResplandor = new THREE.CanvasTexture(canvasSol);

const resplandor = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: texturaResplandor,
    color: 0xffd16a,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  })
);

resplandor.scale.set(28, 28, 1);
grupoSol.add(resplandor);

const halo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: texturaResplandor,
    color: 0xffa52e,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  })
);

halo.scale.set(42, 42, 1);
grupoSol.add(halo);

escena.add(grupoSol);

// TEXTURAS

function crearTextura(tipo) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  if (tipo === 'piedra') {
    ctx.fillStyle = '#a69a83';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 5000; i++) {
      const tono = Math.floor(Math.random() * 75) + 85;

      ctx.fillStyle = `rgba(${tono},${tono - 7},${tono - 18},${Math.random() * 0.24})`;

      ctx.fillRect(
        Math.random() * 512,
        Math.random() * 512,
        Math.random() * 12 + 1,
        Math.random() * 9 + 1
      );
    }

    for (let i = 0; i < 80; i++) {
      ctx.strokeStyle = 'rgba(55,45,32,0.18)';
      ctx.lineWidth = Math.random() * 2 + 0.5;

      ctx.beginPath();

      const x = Math.random() * 512;
      const y = Math.random() * 512;

      ctx.moveTo(x, y);
      ctx.lineTo(
        x + Math.random() * 35 - 17,
        y + Math.random() * 35 - 17
      );

      ctx.stroke();
    }
  }

  if (tipo === 'tierra') {
    ctx.fillStyle = '#795638';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6500; i++) {
      ctx.fillStyle = Math.random() > 0.5
        ? 'rgba(190,150,90,0.22)'
        : 'rgba(35,22,12,0.25)';

      ctx.beginPath();
      ctx.arc(
        Math.random() * 512,
        Math.random() * 512,
        Math.random() * 3 + 0.5,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }
  }

  if (tipo === 'madera') {
    ctx.fillStyle = '#69452a';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 100; i++) {
      ctx.strokeStyle = Math.random() > 0.5
        ? 'rgba(30,15,5,0.35)'
        : 'rgba(180,120,65,0.18)';

      ctx.lineWidth = Math.random() * 4 + 1;

      ctx.beginPath();
      ctx.moveTo(0, Math.random() * 512);

      ctx.bezierCurveTo(
        120, Math.random() * 512,
        350, Math.random() * 512,
        512, Math.random() * 512
      );

      ctx.stroke();
    }
  }

  const textura = new THREE.CanvasTexture(canvas);

  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = renderizador.capabilities.getMaxAnisotropy();

  return textura;
}

function crearMapaRelieve(textura) {
  const mapa = textura.clone();
  mapa.colorSpace = THREE.NoColorSpace;
  mapa.needsUpdate = true;
  return mapa;
}

const texturaPiedra = crearTextura('piedra');
const texturaTierra = crearTextura('tierra');
const texturaMadera = crearTextura('madera');

// MATERIALES

const materialPiedra = new THREE.MeshStandardMaterial({
  map: texturaPiedra,
  bumpMap: crearMapaRelieve(texturaPiedra),
  bumpScale: 0.19,
  color: 0xe1d6bd,
  roughness: 0.95
});

const materialTierra = new THREE.MeshStandardMaterial({
  map: texturaTierra,
  bumpMap: crearMapaRelieve(texturaTierra),
  bumpScale: 0.15,
  color: 0xd2b28b,
  roughness: 1
});

const materialMadera = new THREE.MeshStandardMaterial({
  map: texturaMadera,
  bumpMap: crearMapaRelieve(texturaMadera),
  bumpScale: 0.1,
  roughness: 0.9
});

const materialDorado = new THREE.MeshStandardMaterial({
  color: 0xc49a45,
  metalness: 0.55,
  roughness: 0.32
});

const materialBronce = new THREE.MeshStandardMaterial({
  color: 0x80552e,
  metalness: 0.55,
  roughness: 0.4
});

const materialVerde = new THREE.MeshStandardMaterial({
  color: 0x365c2b,
  roughness: 1
});

const materialHojaClara = new THREE.MeshStandardMaterial({
  color: 0x648b3e,
  roughness: 1
});

// SUELO Y DECORACIÓN

texturaTierra.repeat.set(12, 12);
texturaPiedra.repeat.set(2, 2);

const suelo = new THREE.Mesh(
  new THREE.PlaneGeometry(150, 150, 32, 32),
  materialTierra
);

suelo.rotation.x = -Math.PI / 2;
suelo.receiveShadow = true;
escena.add(suelo);

const geometriaHierba = new THREE.ConeGeometry(0.12, 0.65, 5);
geometriaHierba.translate(0, 0.3, 0);

const hierbaInstanciada = new THREE.InstancedMesh(
  geometriaHierba,
  materialVerde,
  650
);

const matriz = new THREE.Object3D();

for (let i = 0; i < 650; i++) {
  let x = (Math.random() - 0.5) * 115;
  let z = (Math.random() - 0.5) * 115;

  if (Math.abs(x) < 12 && Math.abs(z) < 12) {
    x += 16;
  }

  matriz.position.set(x, 0, z);
  matriz.rotation.y = Math.random() * Math.PI;
  matriz.scale.setScalar(0.5 + Math.random() * 1.1);
  matriz.updateMatrix();

  hierbaInstanciada.setMatrixAt(i, matriz.matrix);
}

hierbaInstanciada.receiveShadow = true;
escena.add(hierbaInstanciada);


for (let i = 0; i < 45; i++) {
  const roca = new THREE.Mesh(
    new THREE.DodecahedronGeometry(
      Math.random() * 0.55 + 0.25,
      1
    ),
    materialPiedra
  );

  roca.position.set(
    (Math.random() - 0.5) * 90,
    0.35,
    (Math.random() - 0.5) * 90
  );

  roca.rotation.set(
    Math.random() * Math.PI,
    Math.random() * Math.PI,
    Math.random() * Math.PI
  );

  roca.scale.set(
    1 + Math.random() * 0.5,
    0.6 + Math.random() * 0.5,
    1 + Math.random() * 0.5
  );

  roca.castShadow = true;
  roca.receiveShadow = true;
  escena.add(roca);
}

// ANTORCHAS

const llamas = [];

function crearAntorcha(x, z) {
  const antorcha = new THREE.Group();

  const soporte = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.2, 0.45),
    materialBronce
  );

  soporte.position.y = 0.2;
  antorcha.add(soporte);

  const palo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 2, 12),
    materialMadera
  );

  palo.position.y = 1.2;
  palo.castShadow = true;
  antorcha.add(palo);

  const llama = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xff8c21 })
  );

  llama.position.y = 2.35;
  llama.scale.set(0.8, 1.5, 0.8);
  antorcha.add(llama);

  const llamaInterior = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe5a0 })
  );

  llamaInterior.position.y = 2.3;
  antorcha.add(llamaInterior);

  const luz = new THREE.PointLight(0xff9a45, 7, 13);
  luz.position.y = 2.4;
  antorcha.add(luz);

  antorcha.position.set(x, 0, z);
  escena.add(antorcha);

  llamas.push({
    llama,
    llamaInterior,
    luz,
    tiempo: Math.random() * 10
  });
}

crearAntorcha(-15, 8);
crearAntorcha(15, 8);
crearAntorcha(-23, -7);
crearAntorcha(23, -7);
crearAntorcha(0, -35);

// ÁRBOLES

const materialTronco = new THREE.MeshStandardMaterial({
  color: 0x60402a,
  map: texturaMadera,
  roughness: 1
});

const posicionesArboles = [
  [-18, -13, 1.2],
  [18, -13, 1.2],
  [-30, -15, 1.4],
  [30, -15, 1.4],
  [-35, 5, 1.5],
  [35, 5, 1.5],
  [-18, 22, 1.3],
  [18, 22, 1.3],
  [-40, 25, 1.5],
  [40, 25, 1.5],
  [-8, -40, 1.3],
  [8, -40, 1.3]
];

for (const [x, z, escala] of posicionesArboles) {
  const arbol = new THREE.Group();

  const tronco = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.35 * escala,
      0.5 * escala,
      4 * escala,
      12
    ),
    materialTronco
  );

  tronco.position.y = 2 * escala;
  tronco.castShadow = true;
  tronco.receiveShadow = true;
  arbol.add(tronco);

  for (let i = 0; i < 5; i++) {
    const copa = new THREE.Mesh(
      new THREE.SphereGeometry(1.55 * escala, 16, 12),
      i % 2 === 0 ? materialVerde : materialHojaClara
    );

    copa.position.set(
      (Math.random() - 0.5) * 2 * escala,
      (4.3 + Math.random() * 1.2) * escala,
      (Math.random() - 0.5) * 2 * escala
    );

    copa.scale.set(
      1 + Math.random() * 0.3,
      0.8 + Math.random() * 0.3,
      1 + Math.random() * 0.3
    );

    copa.castShadow = true;
    copa.receiveShadow = true;
    arbol.add(copa);
  }

  arbol.position.set(x, 0, z);
  escena.add(arbol);
}

// PIRÁMIDE Y TEMPLO

function crearNivelPiramide(ancho, alto, profundidad, y) {
  const nivel = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, alto, profundidad),
    materialPiedra
  );

  nivel.position.set(0, y, 0);
  nivel.castShadow = true;
  nivel.receiveShadow = true;

  escena.add(nivel);
}

crearNivelPiramide(17, 1.5, 17, 0.75);
crearNivelPiramide(14, 1.5, 14, 2.25);
crearNivelPiramide(11, 1.5, 11, 3.75);
crearNivelPiramide(8, 1.5, 8, 5.25);

const templo = new THREE.Group();

const sueloTemplo = new THREE.Mesh(
  new THREE.BoxGeometry(5.8, 0.3, 5.8),
  materialPiedra
);

sueloTemplo.position.set(0, 6.15, 0);
sueloTemplo.receiveShadow = true;
templo.add(sueloTemplo);

const paredTrasera = new THREE.Mesh(
  new THREE.BoxGeometry(6, 3, 0.35),
  materialPiedra
);

paredTrasera.position.set(0, 7.8, -2.85);
paredTrasera.castShadow = true;
paredTrasera.receiveShadow = true;
templo.add(paredTrasera);

const paredFrontalIzquierda = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 3, 0.35),
  materialPiedra
);

paredFrontalIzquierda.position.set(-2.25, 7.8, 2.85);
paredFrontalIzquierda.castShadow = true;
templo.add(paredFrontalIzquierda);

const paredFrontalDerecha = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 3, 0.35),
  materialPiedra
);

paredFrontalDerecha.position.set(2.25, 7.8, 2.85);
paredFrontalDerecha.castShadow = true;
templo.add(paredFrontalDerecha);

const paredIzquierda = new THREE.Mesh(
  new THREE.BoxGeometry(0.35, 3, 6),
  materialPiedra
);

paredIzquierda.position.set(-2.85, 7.8, 0);
paredIzquierda.castShadow = true;
templo.add(paredIzquierda);

const paredDerecha = new THREE.Mesh(
  new THREE.BoxGeometry(0.35, 3, 6),
  materialPiedra
);

paredDerecha.position.set(2.85, 7.8, 0);
paredDerecha.castShadow = true;
templo.add(paredDerecha);

const techoTemplo = new THREE.Mesh(
  new THREE.BoxGeometry(6.8, 0.4, 6.8),
  materialPiedra
);

techoTemplo.position.set(0, 9.5, 0);
techoTemplo.castShadow = true;
techoTemplo.receiveShadow = true;
templo.add(techoTemplo);

const cornisa = new THREE.Mesh(
  new THREE.BoxGeometry(7, 0.25, 7),
  materialDorado
);

cornisa.position.set(0, 9.25, 0);
templo.add(cornisa);

const altarInterior = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 0.8, 1.5),
  materialDorado
);

altarInterior.position.set(0, 6.7, -1);
altarInterior.castShadow = true;
templo.add(altarInterior);

const simboloInterior = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.15, 0.8),
  materialBronce
);

simboloInterior.position.set(0, 7.18, -1);
templo.add(simboloInterior);

for (const x of [-2.1, 2.1]) {
  const columnaInterior = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 2.2, 12),
    materialDorado
  );

  columnaInterior.position.set(x, 7.4, -1.9);
  columnaInterior.castShadow = true;
  templo.add(columnaInterior);
}

const luzInterior = new THREE.PointLight(0xffc979, 8, 12);
luzInterior.position.set(0, 8, 0);
templo.add(luzInterior);


// DATOS ACADÉMICOS


const placaAcademica = new THREE.Group();

const materialFondoPlaca = new THREE.MeshStandardMaterial({
  color: 0x30271e,
  roughness: 0.85,
  metalness: 0.15
});

const fondoPlaca = new THREE.Mesh(
  new THREE.BoxGeometry(5.0, 2.15, 0.18),
  materialFondoPlaca
);

fondoPlaca.position.set(0, 0, 0);
fondoPlaca.castShadow = true;
fondoPlaca.receiveShadow = true;
placaAcademica.add(fondoPlaca);

const marcoSuperior = new THREE.Mesh(
  new THREE.BoxGeometry(5.15, 0.12, 0.12),
  materialDorado
);

marcoSuperior.position.set(0, 1.08, 0.12);
placaAcademica.add(marcoSuperior);

const marcoInferior = new THREE.Mesh(
  new THREE.BoxGeometry(5.15, 0.12, 0.12),
  materialDorado
);

marcoInferior.position.set(0, -1.08, 0.12);
placaAcademica.add(marcoInferior);

for (const x of [-2.52, 2.52]) {
  const lateral = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 2.15, 0.12),
    materialDorado
  );

  lateral.position.set(x, 0, 0.12);
  placaAcademica.add(lateral);
}

const canvasPlaca = document.createElement('canvas');
canvasPlaca.width = 2048;
canvasPlaca.height = 1024;

const ctxPlaca = canvasPlaca.getContext('2d');

const degradadoPlaca = ctxPlaca.createLinearGradient(
  0, 0, 0, 1024
);

degradadoPlaca.addColorStop(0, '#51402c');
degradadoPlaca.addColorStop(0.5, '#30271e');
degradadoPlaca.addColorStop(1, '#51402c');

ctxPlaca.fillStyle = degradadoPlaca;
ctxPlaca.fillRect(0, 0, 2048, 1024);

ctxPlaca.strokeStyle = '#d4ad59';
ctxPlaca.lineWidth = 12;
ctxPlaca.strokeRect(35, 35, 1978, 954);

ctxPlaca.fillStyle = '#e0bd70';

for (const x of [85, 1963]) {
  for (const y of [85, 939]) {
    ctxPlaca.beginPath();
    ctxPlaca.arc(x, y, 22, 0, Math.PI * 2);
    ctxPlaca.fill();
  }
}

ctxPlaca.textAlign = 'center';
ctxPlaca.fillStyle = '#f3d58b';
ctxPlaca.font = 'bold 76px Georgia';

ctxPlaca.fillText(
  'MUSEO VIRTUAL MAYA',
  1024,
  155
);

ctxPlaca.strokeStyle = '#c49a45';
ctxPlaca.lineWidth = 5;
ctxPlaca.beginPath();
ctxPlaca.moveTo(280, 195);
ctxPlaca.lineTo(1768, 195);
ctxPlaca.stroke();

ctxPlaca.fillStyle = '#e8d8b5';
ctxPlaca.font = 'bold 43px Georgia';

ctxPlaca.fillText(
  'INFORMACIÓN ACADÉMICA',
  1024,
  275
);

const datosAcademicos = [
  'Alumno: Javier Leonardo Tun Ek',
  'Asignatura: Graficación',
  'Semestre: 3.er semestre',
  'Grupo: B',
  'Carrera: Ingeniería en Sistemas Computacionales',
  'Docente: MTI. Paloma Gongora Sabido'
];

ctxPlaca.textAlign = 'left';
ctxPlaca.fillStyle = '#ffffff';
ctxPlaca.font = '42px Arial';

let posicionTextoY = 390;

for (const dato of datosAcademicos) {
  ctxPlaca.fillText(
    dato,
    190,
    posicionTextoY
  );

  posicionTextoY += 96;
}

ctxPlaca.textAlign = 'center';
ctxPlaca.fillStyle = '#d8b66d';
ctxPlaca.font = 'italic 30px Georgia';

ctxPlaca.fillText(
  'INGENIERÍA EN SISTEMAS COMPUTACIONALES',
  1024,
  970
);

// Convertir el canvas en textura
const texturaPlaca = new THREE.CanvasTexture(canvasPlaca);
texturaPlaca.colorSpace = THREE.SRGBColorSpace;
texturaPlaca.anisotropy =
  renderizador.capabilities.getMaxAnisotropy();

// Superficie donde se muestra el texto
const superficiePlaca = new THREE.Mesh(
  new THREE.PlaneGeometry(4.85, 2.0),
  new THREE.MeshBasicMaterial({
    map: texturaPlaca,
    side: THREE.DoubleSide
  })
);

superficiePlaca.position.set(0, 0, 0.105);
placaAcademica.add(superficiePlaca);

// Colocar la placa en la pared trasera del templo
placaAcademica.position.set(0, 8.2, -2.55);

templo.add(placaAcademica);


// LOGOS

const cargadorLogos = new THREE.TextureLoader();

function crearLogoTemplo(x, ruta) {
  const marco = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.35, 0.12),
    materialDorado
  );

  marco.position.set(x, 8.0, 3.08);
  marco.castShadow = true;
  templo.add(marco);

  const materialLogo = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide
  });

  const superficieLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    materialLogo
  );

  superficieLogo.position.set(x, 8.0, 3.15);
  templo.add(superficieLogo);

  cargadorLogos.load(
    ruta,
    (textura) => {
      textura.colorSpace = THREE.SRGBColorSpace;
      materialLogo.map = textura;
      materialLogo.needsUpdate = true;
    },
    undefined,
    () => {
      console.warn('No se pudo cargar el logotipo:', ruta);
    }
  );
}

crearLogoTemplo(-2.25, '/logos/logo1.jpeg');
crearLogoTemplo(2.25, '/logos/logo2.jpeg');

escena.add(templo);


// ESCALERAS

for (let i = 0; i < 12; i++) {
  const escalon = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.35, 1.05),
    materialPiedra
  );

  escalon.position.set(0, 0.2 + i * 0.55, 9 - i * 0.55);
  escalon.castShadow = true;
  escalon.receiveShadow = true;

  escena.add(escalon);
}

for (let i = 0; i < 4; i++) {
  const adorno = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.8, 0.25),
    materialBronce
  );

  adorno.position.set(-2.4 + i * 1.6, 6.1, 4.08);
  escena.add(adorno);
}

// INTERACCIÓN CON ARTEFACTOS

const raycaster = new THREE.Raycaster();

const mensajeInteraccion = document.querySelector(
  '#mensaje-interaccion'
);

const panelInfo = document.querySelector('#panel-info');
const cerrarInfo = document.querySelector('#cerrar-info');
const tituloInfo = document.querySelector('#titulo-info');
const textoInfo = document.querySelector('#texto-info');

if (
  !mensajeInteraccion ||
  !panelInfo ||
  !cerrarInfo ||
  !tituloInfo ||
  !textoInfo
) {
  throw new Error(
    'Faltan elementos de interacción en index.html. Revisa los identificadores del panel de información.'
  );
}

let fichaAbierta = false;

// MINI ALTARES Y ARTEFACTOS

const objetosInteractivos = [];

function registrarArtefacto(grupo, titulo, descripcion) {
  grupo.userData.titulo = titulo;
  grupo.userData.descripcion = descripcion;

  objetosInteractivos.push(grupo);
  return grupo;
}

function actualizarInteraccion() {
  if (!controles.isLocked || fichaAbierta) {
    mensajeInteraccion.style.display = 'none';
    return;
  }

  let encontrado = false;

  for (const artefacto of objetosInteractivos) {
    const posicionArtefacto = new THREE.Vector3();

    artefacto.getWorldPosition(posicionArtefacto);

    const distancia = camara.position.distanceTo(
      posicionArtefacto
    );

    if (distancia < 12) {
      encontrado = true;
      break;
    }
  }

  mensajeInteraccion.style.display =
    encontrado ? 'block' : 'none';
}

function abrirFicha(artefacto) {
  tituloInfo.textContent =
    artefacto.userData.titulo || 'Artefacto maya';

  textoInfo.textContent =
    artefacto.userData.descripcion ||
    'Información sobre este elemento de la cultura maya.';

  panelInfo.style.display = 'block';
  mensajeInteraccion.style.display = 'none';

  fichaAbierta = true;
  controles.unlock();
}

cerrarInfo.addEventListener('click', () => {
  panelInfo.style.display = 'none';
  fichaAbierta = false;
});

// CLIC SOBRE LOS ARTEFACTOS

renderizador.domElement.addEventListener('click', () => {
  if (!controles.isLocked) {
    if (!fichaAbierta) {
      controles.lock();
    }

    return;
  }

  if (fichaAbierta) return;

  const centroPantalla = new THREE.Vector2(0, 0);

  raycaster.setFromCamera(centroPantalla, camara);

  const intersecciones = raycaster.intersectObjects(
    objetosInteractivos,
    true
  );

  if (intersecciones.length > 0) {
    let objeto = intersecciones[0].object;

    while (
      objeto &&
      !objetosInteractivos.includes(objeto)
    ) {
      objeto = objeto.parent;
    }

    if (objeto) {
      abrirFicha(objeto);
    }
  }
});

// CREAR ESTACIONES

function crearEstacion(x, z, numero, titulo, descripcion) {
  const estacion = new THREE.Group();
  estacion.position.set(x, 0, z);

  const plataforma = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.6, 10),
    materialPiedra
  );

  plataforma.position.y = 0.3;
  plataforma.receiveShadow = true;
  plataforma.castShadow = true;
  estacion.add(plataforma);

  for (const px of [-4, 4]) {
    for (const pz of [-4, 4]) {
      const columna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.45, 5, 12),
        materialPiedra
      );

      columna.position.set(px, 3.1, pz);
      columna.castShadow = true;
      columna.receiveShadow = true;
      estacion.add(columna);

      const capitel = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.3, 1.05),
        materialDorado
      );

      capitel.position.set(px, 5.65, pz);
      capitel.castShadow = true;
      estacion.add(capitel);
    }
  }

  const techo = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.7, 10.5),
    materialPiedra
  );

  techo.position.y = 5.8;
  techo.castShadow = true;
  techo.receiveShadow = true;
  estacion.add(techo);

  const bordeTecho = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.18, 10.8),
    materialBronce
  );

  bordeTecho.position.y = 6.2;
  estacion.add(bordeTecho);

  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 1.2, 2.8),
    materialPiedra
  );

  pedestal.position.set(0, 1.2, 0);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  estacion.add(pedestal);

  const basePedestal = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.2, 3.1),
    materialDorado
  );

  basePedestal.position.set(0, 0.6, 0);
  estacion.add(basePedestal);

  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.65, 0.15),
    materialMadera
  );

  placa.position.set(0, 3.2, 4.85);
  estacion.add(placa);

  const artefacto = new THREE.Group();

  if (numero === 1) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.35, 1.9),
      materialDorado
    );

    base.position.y = 0.3;
    artefacto.add(base);

    for (let i = 0; i < 3; i++) {
      const nivel = new THREE.Mesh(
        new THREE.BoxGeometry(
          1.5 - i * 0.35,
          0.45,
          1.5 - i * 0.35
        ),
        materialPiedra
      );

      nivel.position.y = 0.7 + i * 0.4;
      nivel.castShadow = true;
      nivel.receiveShadow = true;
      artefacto.add(nivel);
    }

    const temploMini = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.45, 0.65),
      materialBronce
    );

    temploMini.position.y = 1.95;
    artefacto.add(temploMini);
  }

  if (numero === 2) {
    const materialCeramica = new THREE.MeshStandardMaterial({
      color: 0x9a5030,
      roughness: 0.58,
      metalness: 0.05
    });

    const vasija = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.7, 1.5, 24, 3),
      materialCeramica
    );

    vasija.position.y = 1.1;
    vasija.castShadow = true;
    vasija.receiveShadow = true;
    artefacto.add(vasija);

    const boca = new THREE.Mesh(
      new THREE.TorusGeometry(0.43, 0.1, 12, 32),
      materialDorado
    );

    boca.rotation.x = Math.PI / 2;
    boca.position.y = 1.88;
    artefacto.add(boca);

    for (let i = 0; i < 3; i++) {
      const anillo = new THREE.Mesh(
        new THREE.TorusGeometry(0.48 - i * 0.06, 0.025, 6, 32),
        materialBronce
      );

      anillo.rotation.x = Math.PI / 2;
      anillo.position.y = 0.75 + i * 0.25;
      artefacto.add(anillo);
    }
  }

  if (numero === 3) {
    const disco = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 0.35, 48),
      materialDorado
    );

    disco.rotation.x = Math.PI / 2;
    disco.position.y = 1.2;
    disco.castShadow = true;
    artefacto.add(disco);

    const centro = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.4, 32),
      materialPiedra
    );

    centro.rotation.x = Math.PI / 2;
    centro.position.set(0, 1.2, 0.2);
    artefacto.add(centro);

    for (let i = 0; i < 8; i++) {
      const marca = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 0.08),
        materialBronce
      );

      const angulo = (i / 8) * Math.PI * 2;

      marca.position.set(
        Math.cos(angulo) * 0.78,
        1.2 + Math.sin(angulo) * 0.78,
        0.22
      );

      artefacto.add(marca);
    }
  }

  artefacto.position.set(0, 2.15, 0);
  estacion.add(artefacto);

  registrarArtefacto(artefacto, titulo, descripcion);

  const luzEstacion = new THREE.PointLight(0xffd69a, 12, 13);
  luzEstacion.position.set(0, 4.7, 0);
  estacion.add(luzEstacion);

  escena.add(estacion);
}


// ESTACIONES DEL MUSEO

crearEstacion(
  -23,
  0,
  1,
  'Arquitectura maya',
  'La arquitectura maya destacó por sus templos, pirámides, palacios y centros ceremoniales. Sus construcciones utilizaban piedra caliza y técnicas avanzadas de planificación y diseño.'
);

crearEstacion(
  23,
  0,
  2,
  'Arte y cultura maya',
  'La cultura maya desarrolló una gran tradición artística. Elaboraron cerámica, esculturas, máscaras y objetos decorativos que representaban sus creencias, gobernantes y vida cotidiana.'
);

crearEstacion(
  0,
  -25,
  3,
  'Ciencia y astronomía maya',
  'Los mayas realizaron observaciones astronómicas precisas. Desarrollaron calendarios y sistemas matemáticos que les permitieron estudiar los movimientos del Sol, la Luna y otros cuerpos celestes.'
);

// MINI MONUMENTOS MAYAS

const materialEstela = new THREE.MeshStandardMaterial({
  color: 0x817763,
  map: texturaPiedra,
  bumpMap: crearMapaRelieve(texturaPiedra),
  bumpScale: 0.2,
  roughness: 0.98
});

function crearEstela(x, z, rotacion = 0) {
  const grupo = new THREE.Group();

  const cuerpo = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 4.5, 0.65),
    materialEstela
  );

  cuerpo.position.y = 2.25;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  grupo.add(cuerpo);

  const parteSuperior = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 16, 12),
    materialEstela
  );

  parteSuperior.scale.set(1, 0.55, 0.4);
  parteSuperior.position.y = 4.35;
  parteSuperior.castShadow = true;
  grupo.add(parteSuperior);

  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 3.4, 0.08),
    materialBronce
  );

  placa.position.set(0, 2.35, 0.36);
  grupo.add(placa);

  const materialGlifo = new THREE.MeshStandardMaterial({
    color: 0xc5a76c,
    roughness: 0.9
  });

  for (let i = 0; i < 5; i++) {
    const glifo = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.32, 0.06),
      materialGlifo
    );

    glifo.position.set(0, 0.95 + i * 0.62, 0.43);
    grupo.add(glifo);
  }

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.35, 1.2),
    materialPiedra
  );

  base.position.y = 0.18;
  base.castShadow = true;
  grupo.add(base);

  grupo.position.set(x, 0, z);
  grupo.rotation.y = rotacion;

  escena.add(grupo);
}

crearEstela(-12, -12, 0.2);
crearEstela(12, -12, -0.2);
crearEstela(-37, 12, 0.4);
crearEstela(37, 12, -0.4);


function crearAltar(x, z) {
  const altar = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.45, 0.55, 8),
    materialPiedra
  );

  base.position.y = 0.3;
  base.castShadow = true;
  altar.add(base);

  const superficie = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.3, 0.25, 8),
    materialDorado
  );

  superficie.position.y = 0.7;
  superficie.castShadow = true;
  altar.add(superficie);

  const centro = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16),
    materialBronce
  );

  centro.position.y = 0.88;
  altar.add(centro);

  altar.position.set(x, 0, z);
  escena.add(altar);
}

crearAltar(-12, 12);
crearAltar(12, 12);
crearAltar(0, -43);

// COLISIONES 

const obstaculos = [
  { x: -23, z: 0, mitad: 5.25, tipo: 'cuadrado' },
  { x: 23, z: 0, mitad: 5.25, tipo: 'cuadrado' },
  { x: 0, z: -25, mitad: 5.25, tipo: 'cuadrado' },

  ...posicionesArboles.map(([x, z, escala]) => ({
    x,
    z,
    radio: 1.5 * escala + 0.35,
    tipo: 'circulo'
  }))
];

function enEscalera(x, z) {
  return (
    Math.abs(x) <= 2.9 &&
    z >= 2.4 &&
    z <= 9.6
  );
}

function dentroTemplo(x, z) {
  return (
    Math.abs(x) <= 2.1 &&
    z >= -2.1 &&
    z <= 2.65
  );
}

function obtenerAlturaEscalera(x, z) {
  if (!enEscalera(x, z)) {
    return 0;
  }

  const indice = Math.round((9 - z) / 0.55);
  const indiceLimitado = Math.max(0, Math.min(11, indice));

  return 0.375 + indiceLimitado * 0.55;
}

function obtenerAlturaSuelo(x, z) {
  if (dentroTemplo(x, z)) {
    return 8.3;
  }

  if (enEscalera(x, z)) {
    return 2 + obtenerAlturaEscalera(x, z);
  }

  return 2;
}

function hayColision(x, z) {
  if (enEscalera(x, z) || dentroTemplo(x, z)) {
    return false;
  }

  for (const obstaculo of obstaculos) {
    if (obstaculo.tipo === 'circulo') {
      const dx = x - obstaculo.x;
      const dz = z - obstaculo.z;
      const distancia = Math.hypot(dx, dz);

      if (distancia < obstaculo.radio + 0.35) {
        return true;
      }
    } else {
      const puntoX = Math.max(
        obstaculo.x - obstaculo.mitad,
        Math.min(x, obstaculo.x + obstaculo.mitad)
      );

      const puntoZ = Math.max(
        obstaculo.z - obstaculo.mitad,
        Math.min(z, obstaculo.z + obstaculo.mitad)
      );

      if (Math.hypot(x - puntoX, z - puntoZ) < 0.7) {
        return true;
      }
    }
  }

  const dentroPiramide =
    Math.abs(x) < 8.5 &&
    Math.abs(z) < 8.5;

  return dentroPiramide;
}

// MOVIMIENTO DEL JUGADOR

const teclas = {
  w: false,
  a: false,
  s: false,
  d: false
};

const velocidadMovimiento = 8;
const fuerzaSalto = 8;
const gravedad = 20;

let velocidadSalto = 0;
let saltando = false;

document.addEventListener('keydown', (event) => {
  const tecla = event.key.toLowerCase();

  if (tecla in teclas) {
    teclas[tecla] = true;
  }

  if (
    event.code === 'Space' &&
    controles.isLocked &&
    !saltando
  ) {
    velocidadSalto = fuerzaSalto;
    saltando = true;
    event.preventDefault();
  }
});

document.addEventListener('keyup', (event) => {
  const tecla = event.key.toLowerCase();

  if (tecla in teclas) {
    teclas[tecla] = false;
  }
});

window.addEventListener('blur', () => {
  for (const tecla in teclas) {
    teclas[tecla] = false;
  }
});

function moverJugador(delta) {
  if (!controles.isLocked) return;

  let avance = 0;
  let lateral = 0;

  if (teclas.w) avance += 1;
  if (teclas.s) avance -= 1;
  if (teclas.d) lateral += 1;
  if (teclas.a) lateral -= 1;

  const longitud = Math.hypot(avance, lateral);

  if (longitud > 0) {
    avance /= longitud;
    lateral /= longitud;

    const direccion = new THREE.Vector3();
    controles.getDirection(direccion);
    direccion.y = 0;
    direccion.normalize();

    const derecha = new THREE.Vector3(
      -direccion.z,
      0,
      direccion.x
    );

    const distancia = velocidadMovimiento * delta;

    const movimientoX = (
      direccion.x * avance + derecha.x * lateral
    ) * distancia;

    const movimientoZ = (
      direccion.z * avance + derecha.z * lateral
    ) * distancia;

    const nuevoX = camara.position.x + movimientoX;

    if (!hayColision(nuevoX, camara.position.z)) {
      camara.position.x = nuevoX;
    }

    const nuevoZ = camara.position.z + movimientoZ;

    if (!hayColision(camara.position.x, nuevoZ)) {
      camara.position.z = nuevoZ;
    }
  }

  const alturaActual = obtenerAlturaSuelo(
    camara.position.x,
    camara.position.z
  );

  if (saltando) {
    velocidadSalto -= gravedad * delta;
    camara.position.y += velocidadSalto * delta;

    if (camara.position.y <= alturaActual) {
      camara.position.y = alturaActual;
      velocidadSalto = 0;
      saltando = false;
    }
  } else {
    camara.position.y = alturaActual;
  }
}

// ANIMACIÓN

const reloj = new THREE.Clock();

function animar() {
  requestAnimationFrame(animar);

  const delta = Math.min(reloj.getDelta(), 0.05);

  moverJugador(delta);
  actualizarInteraccion();

  for (const dato of llamas) {
    dato.tiempo += delta;

    const variacion = Math.sin(dato.tiempo * 12) * 0.12;
    const variacionRapida = Math.sin(dato.tiempo * 19) * 0.06;

    dato.llama.scale.y = 1.5 + variacion;
    dato.llama.scale.x = 0.8 + variacionRapida;

    dato.llamaInterior.scale.y = 1 + variacion;

    dato.luz.intensity =
      6.5 + Math.sin(dato.tiempo * 15) * 1.2;
  }

  const tiempo = reloj.elapsedTime;
  const pulso = 1 + Math.sin(tiempo * 0.8) * 0.025;

  resplandor.scale.set(28 * pulso, 28 * pulso, 1);
  halo.scale.set(42 * pulso, 42 * pulso, 1);

  renderizador.render(escena, camara);
}

animar();

// AJUSTE DE VENTANA
window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight;
  camara.updateProjectionMatrix();

  renderizador.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderizador.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
});
