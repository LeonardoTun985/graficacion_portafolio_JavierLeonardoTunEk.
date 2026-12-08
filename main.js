
import * as THREE from 'three';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.z = 5;

const canvasElement = document.querySelector('#mi-canvas');

const renderer = new THREE.WebGLRenderer({
    canvas: canvasElement
});

renderer.setSize(window.innerWidth, window.innerHeight);

const geometry = new THREE.BoxGeometry(1, 1, 1);

const material = new THREE.MeshBasicMaterial({
    color: 0x00aaff
});


const cube = new THREE.Mesh(geometry, material);


scene.add(cube);


window.addEventListener('resize', () => {

    // Actualizar proporción de la cámara
    camera.aspect = window.innerWidth / window.innerHeight;

    // Actualizar la matriz de proyección
    camera.updateProjectionMatrix();

    // Actualizar tamaño del renderizador
    renderer.setSize(window.innerWidth, window.innerHeight);

});


function animate() {

    requestAnimationFrame(animate);

    // Rotación del cubo
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    // Renderizar escena
    renderer.render(scene, camera);

}


animate();
