import * as THREE from 'three';

const contenedor = document.getElementById('escena');

if (!contenedor) {
    throw new Error('No se encontró el elemento #escena');
}

const escena = new THREE.Scene();

escena.background = new THREE.Color(0x000000);

const camara = new THREE.PerspectiveCamera(
    50,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    100
);

camara.position.set(0, 0, 9);
camara.lookAt(0, 0, 0);

const renderizador = new THREE.WebGLRenderer({
    antialias: true
});

renderizador.setSize(
    contenedor.clientWidth,
    contenedor.clientHeight
);

renderizador.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

contenedor.appendChild(renderizador.domElement);

const luzAmbiente = new THREE.AmbientLight(
    0xffffff,
    1.5
);

escena.add(luzAmbiente);

const luzPrincipal = new THREE.DirectionalLight(
    0xffffff,
    2
);

luzPrincipal.position.set(4, 5, 8);

escena.add(luzPrincipal);

const semaforo = new THREE.Group();

semaforo.position.set(-2.3, 0, 0);

escena.add(semaforo);

const forma = new THREE.Shape();

forma.moveTo(-0.8, -1.8);
forma.lineTo(0.55, -1.8);
forma.lineTo(0.8, -1.45);
forma.lineTo(0.8, 1.45);
forma.lineTo(0.55, 1.8);
forma.lineTo(-0.8, 1.8);
forma.closePath();

const geometriaCarcasa = new THREE.ExtrudeGeometry(
    forma,
    {
        depth: 0.4,
        bevelEnabled: false
    }
);

const materialCarcasa = new THREE.MeshStandardMaterial({
    color: 0x252525,
    roughness: 0.8
});

const carcasa = new THREE.Mesh(
    geometriaCarcasa,
    materialCarcasa
);

carcasa.position.z = -0.2;

semaforo.add(carcasa);

const lucesSemaforo = [];

const coloresLuces = [
    0xff0000,
    0xffff00,
    0x00ff00
];

function crearLuz(color, posicionY) {

    const geometria = new THREE.SphereGeometry(
        0.48,
        40,
        40
    );

    const material = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.2,
        roughness: 0.3,
        metalness: 0.1
    });

    const esfera = new THREE.Mesh(
        geometria,
        material
    );

    esfera.position.set(0, posicionY, 0.38);

    semaforo.add(esfera);

    lucesSemaforo.push(esfera);
}

crearLuz(0xff0000, 1.05);

crearLuz(0xffff00, 0);

crearLuz(0x00ff00, -1.05);


const cubo = new THREE.Group();

cubo.position.set(2.2, 0.1, 0);

escena.add(cubo);

// Cubo exterior

const geometriaCubo = new THREE.BoxGeometry(
    1.8,
    1.8,
    1.8
);

const aristas = new THREE.EdgesGeometry(
    geometriaCubo
);

const materialLineas = new THREE.LineBasicMaterial({
    color: 0xff174f
});

const lineasCubo = new THREE.LineSegments(
    aristas,
    materialLineas
);

cubo.add(lineasCubo);

// Cubo interior

const geometriaInterior = new THREE.BoxGeometry(
    1.15,
    1.15,
    1.15
);

const aristasInterior = new THREE.EdgesGeometry(
    geometriaInterior
);

const lineasInterior = new THREE.LineSegments(
    aristasInterior,
    materialLineas
);

cubo.add(lineasInterior);

const esquinas = [
    [-0.9, -0.9, 0.9],
    [0.9, -0.9, 0.9],
    [0.9, 0.9, 0.9],
    [-0.9, 0.9, 0.9],

    [-0.9, -0.9, -0.9],
    [0.9, -0.9, -0.9],
    [0.9, 0.9, -0.9],
    [-0.9, 0.9, -0.9]
];

const diagonales = [
    [0, 2], [1, 3],
    [4, 6], [5, 7],
    [0, 5], [1, 4],
    [2, 7], [3, 6]
];

const puntos = [];

diagonales.forEach(([a, b]) => {

    puntos.push(
        new THREE.Vector3(...esquinas[a]),
        new THREE.Vector3(...esquinas[b])
    );

});

const geometriaDiagonales =
    new THREE.BufferGeometry().setFromPoints(puntos);

const lineasDiagonales = new THREE.LineSegments(
    geometriaDiagonales,
    materialLineas
);

cubo.add(lineasDiagonales);

const reloj = new THREE.Clock();

function animar() {

    requestAnimationFrame(animar);

    const tiempo = reloj.getElapsedTime();

    semaforo.rotation.y = Math.sin(tiempo * 1.2) * 0.8;

    const parpadeo = Math.sin(tiempo * 5) > 0;

    lucesSemaforo.forEach((luz, indice) => {

        luz.material.emissiveIntensity =
            parpadeo ? 2.5 : 0.15;

    });

    cubo.rotation.x += 0.005;
    cubo.rotation.y += 0.008;
    cubo.rotation.z += 0.003;

    renderizador.render(escena, camara);
}

animar();

window.addEventListener('resize', () => {

    const ancho = contenedor.clientWidth;
    const alto = contenedor.clientHeight;

    camara.aspect = ancho / alto;

    camara.updateProjectionMatrix();

    renderizador.setSize(ancho, alto);

    renderizador.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});
