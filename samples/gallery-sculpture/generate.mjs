import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob
      .arrayBuffer()
      .then((result) => {
        this.result = result;
        this.onloadend?.();
      })
      .catch((error) => this.onerror?.(error));
  }
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicModelsDir = path.resolve(__dirname, '../../public/models');
await mkdir(publicModelsDir, { recursive: true });

async function exportScene(scene, filename) {
  const exporter = new GLTFExporter();
  const data = await exporter.parseAsync(scene, { binary: true, onlyVisible: true });
  const outPath = path.join(publicModelsDir, filename);
  const buf = Buffer.from(data);
  await writeFile(outPath, buf);
  console.log(`Created ${outPath} (${buf.byteLength} bytes)`);
}

// 1) Bronze Horizon Ribbon Sculpture on Travertine Plinth
{
  const scene = new THREE.Scene();
  scene.name = 'Bronze Horizon Sculpture';

  const travertine = new THREE.MeshStandardMaterial({ color: '#ddd2c1', roughness: 0.78, metalness: 0.04 });
  const obsidian = new THREE.MeshStandardMaterial({ color: '#1f1b18', roughness: 0.35, metalness: 0.25 });
  const warmBronze = new THREE.MeshStandardMaterial({ color: '#9c7a54', roughness: 0.26, metalness: 0.88 });
  const burnishedGold = new THREE.MeshStandardMaterial({ color: '#c4a47c', roughness: 0.22, metalness: 0.92 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), obsidian);
  base.position.set(0, 0.04, 0);
  scene.add(base);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.46), travertine);
  plinth.position.set(0, 0.47, 0);
  scene.add(plinth);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.045, 32), obsidian);
  collar.position.set(0, 0.882, 0);
  scene.add(collar);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.14, 24), burnishedGold);
  stem.position.set(0, 0.96, 0);
  scene.add(stem);

  const curvePts = [];
  for (let i = 0; i <= 72; i++) {
    const t = (i / 72) * Math.PI * 2;
    const x = Math.sin(t) * 0.24 + Math.sin(2 * t) * 0.06;
    const y = 1.28 + Math.cos(t) * 0.22 + Math.sin(3 * t) * 0.03;
    const z = Math.sin(2 * t) * 0.13;
    curvePts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(curvePts, true);
  const ribbon = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.036, 20, true), warmBronze);
  scene.add(ribbon);

  const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.082, 32, 24), burnishedGold);
  coreOrb.position.set(0, 1.28, 0);
  scene.add(coreOrb);

  await exportScene(scene, 'bronze-horizon-sculpture.glb');
}

// 2) Architectural Brass & Limestone Totem Sculpture
{
  const scene = new THREE.Scene();
  scene.name = 'Travertine Totem Sculpture';

  const darkStone = new THREE.MeshStandardMaterial({ color: '#2b2623', roughness: 0.45, metalness: 0.18 });
  const limestone = new THREE.MeshStandardMaterial({ color: '#e6dccb', roughness: 0.72, metalness: 0.05 });
  const copperBronze = new THREE.MeshStandardMaterial({ color: '#8f6942', roughness: 0.28, metalness: 0.86 });
  const champagneBrass = new THREE.MeshStandardMaterial({ color: '#ccb08a', roughness: 0.2, metalness: 0.9 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.72, 40), darkStone);
  plinth.position.set(0, 0.36, 0);
  scene.add(plinth);

  const discBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 36), copperBronze);
  discBase.position.set(0, 0.745, 0);
  scene.add(discBase);

  const lowerMonolith = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.28, 32), limestone);
  lowerMonolith.position.set(0, 0.91, 0);
  scene.add(lowerMonolith);

  const middleRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 20, 48), champagneBrass);
  middleRing.position.set(0, 1.22, 0);
  middleRing.rotation.x = Math.PI * 0.16;
  middleRing.rotation.y = Math.PI * 0.22;
  scene.add(middleRing);

  const upperArch = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.026, 20, 48, Math.PI * 1.45), copperBronze);
  upperArch.position.set(0, 1.38, 0);
  upperArch.rotation.z = -Math.PI * 0.22;
  scene.add(upperArch);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 28), limestone);
  finial.position.set(0, 1.54, 0);
  scene.add(finial);

  await exportScene(scene, 'travertine-totem-sculpture.glb');
}
