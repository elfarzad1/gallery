import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(result => { this.result = result; this.onloadend?.(); }).catch(error => this.onerror?.(error));
  }
};

const scene = new THREE.Scene();
scene.name = 'Gallery Wall AR Sample';
const material = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...options });
const ivory = material('#ded1bf');
const wallSide = material('#b6a38d');
const trim = material('#817463', { metalness: 0.45, roughness: 0.4 });
const frame = material('#443b33', { metalness: 0.3, roughness: 0.55 });
const brass = material('#a58050', { metalness: 0.7, roughness: 0.4 });
const warmWhite = new THREE.MeshBasicMaterial({ color: '#ffe4ae' });

function box(name, width, height, depth, surface, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), surface);
  mesh.name = name;
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

box('Gallery wall', 3.6, 2.65, 0.14, [wallSide, wallSide, ivory, wallSide, ivory, wallSide], 0, 1.325, 0);
box('Base trim', 3.6, 0.045, 0.035, trim, 0, 0.035, 0.087);
box('Lighting rail', 3.15, 0.035, 0.045, trim, 0, 2.58, 0.15);

function glow(name, x) {
  const rows = 32;
  const columns = 24;
  const positions = [];
  const colors = [];
  const indices = [];
  for (let row = 0; row <= rows; row++) {
    const distance = row / rows;
    const halfWidth = 0.015 + distance * 0.48;
    const verticalFade = Math.sin(Math.PI * distance) ** 1.25;
    for (let column = 0; column <= columns; column++) {
      const horizontal = column / columns * 2 - 1;
      const horizontalFade = Math.max(0, 1 - horizontal * horizontal) ** 2;
      positions.push(horizontal * halfWidth, -distance * 0.80, 0);
      colors.push(1, 0.94, 0.84, 0.15 * verticalFade * horizontalFade);
      if (row < rows && column < columns) {
        const current = row * (columns + 1) + column;
        indices.push(current, current + columns + 1, current + 1, current + 1, current + columns + 1, current + columns + 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.name = name;
  mesh.position.set(x, 2.36, 0.072);
  scene.add(mesh);
}

function artwork(index, x, background, shapes) {
  const width = 0.78;
  const height = 1.02;
  const center = 1.45;
  box(`Artwork ${index} frame`, width + 0.055, height + 0.055, 0.055, frame, x, center, 0.105);
  box(`Artwork ${index} canvas`, width, height, 0.012, material(background), x, center, 0.138);
  shapes.forEach((shape, shapeIndex) => {
    const mesh = box(`Artwork ${index} composition ${shapeIndex + 1}`, shape.width, shape.height, 0.002, material(shape.color), x + shape.x, center + shape.y, 0.146 + shapeIndex * 0.001);
    mesh.rotation.z = shape.rotation || 0;
  });
  box(`Spotlight ${index} stem`, 0.025, 0.12, 0.025, trim, x, 2.505, 0.15);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.11, 16), brass);
  lamp.name = `Spotlight ${index}`;
  lamp.position.set(x, 2.415, 0.15);
  scene.add(lamp);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.004, 16), warmWhite);
  lens.name = `Spotlight ${index} lens`;
  lens.position.set(x, 2.358, 0.15);
  scene.add(lens);
  glow(`Spotlight ${index} glow`, x);
}

artwork(1, -1.06, '#d5c7ad', [
  { x: -0.08, y: -0.28, width: 0.58, height: 0.18, color: '#59463c', rotation: 0.2 },
  { x: -0.19, y: -0.12, width: 0.32, height: 0.24, color: '#a45936', rotation: -0.3 },
  { x: 0.12, y: 0.20, width: 0.22, height: 0.42, color: '#e3d8c3', rotation: 0.08 },
]);
artwork(2, 0, '#c6b9a2', [
  { x: -0.2, y: 0.2, width: 0.29, height: 0.47, color: '#e7dac5' },
  { x: 0.16, y: 0.21, width: 0.30, height: 0.45, color: '#8a7665' },
  { x: -0.18, y: -0.25, width: 0.31, height: 0.37, color: '#5a4a3e' },
  { x: 0.15, y: -0.25, width: 0.30, height: 0.37, color: '#d8c5aa' },
]);
artwork(3, 1.06, '#e0d5c0', [
  { x: 0, y: -0.30, width: 0.72, height: 0.25, color: '#67564a' },
  { x: 0, y: -0.12, width: 0.72, height: 0.13, color: '#a9805d' },
  { x: 0, y: 0.02, width: 0.72, height: 0.12, color: '#c8b49b' },
]);

const exporter = new GLTFExporter();
const data = await exporter.parseAsync(scene, { binary: true, onlyVisible: true });
const output = fileURLToPath(new URL('./gallery-wall-sample-soft-light.glb', import.meta.url));
await writeFile(output, Buffer.from(data));
console.log(`Created ${output}`);
