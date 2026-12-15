import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { canvas, texture } from "./signal.js";

export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

export function metal(color, roughness = 0.34, metalness = 0.74) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function plane(parent, w, h, map, x, y, z, options = {}) {
  return mesh(parent, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, ...options,
  }), x, y, z);
}

// The machined edge bevel is much smaller than the corner radius in plan view.
function slab(parent, w, h, d, radius, bevel, y, material) {
  const outline = new THREE.Shape();
  const x = w / 2 - radius, z = d / 2 - radius;
  const r = radius - bevel, q = Math.PI / 2;
  outline.absarc(x, -z, r, -q, 0);
  outline.absarc(x, z, r, 0, q);
  outline.absarc(-x, z, r, q, 2 * q);
  outline.absarc(-x, -z, r, 2 * q, 3 * q);
  outline.closePath();
  const shape = new THREE.ExtrudeGeometry(outline, {
    depth: h - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5,
  });
  shape.deleteAttribute("uv");
  shape.deleteAttribute("normal");
  const geometry = mergeVertices(shape);
  geometry.computeVertexNormals();
  geometry.rotateX(-q).center();
  return mesh(parent, geometry, material, 0, y, 0);
}

export function studio(scene, renderer) {
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.51;
  pmrem.dispose();
  room.dispose();
  const key = new THREE.DirectionalLight(0xfff8ec, 2.1);
  key.position.set(-4, 6, 4);
  const rim = new THREE.DirectionalLight(0xd3e9ff, 1.9);
  rim.position.set(3, 3, -5);
  const fill = new THREE.PointLight(0xf2faff, 12);
  fill.position.set(-3.8, 1.8, 5.5);
  scene.add(key, rim, fill);

  const floor = canvas(1536, 1536);
  const pool = floor.createRadialGradient(550, 615, 0, 735, 720, 700);
  pool.addColorStop(0, "#555f60");
  pool.addColorStop(0.4, "#31383b");
  pool.addColorStop(1, "#11181b00");
  floor.fillStyle = pool;
  floor.fillRect(0, 0, 1536, 1536);
  const grain = floor.getImageData(0, 0, 1536, 1536);
  for (let i = 0; i < grain.data.length; i += 4) {
    const offset = (Math.random() - 0.5) * 10;
    for (let c = 0; c < 3; c++) grain.data[i + c] += offset;
  }
  floor.putImageData(grain, 0, 0);
  floor.fillStyle = "#040609";
  for (const blur of [85, 30, 6]) {
    floor.filter = `blur(${blur}px)`;
    floor.beginPath();
    floor.roundRect(598, 662, 340, 218, 34);
    floor.fill();
  }
  const ground = plane(scene, 24, 24, texture(floor), 0, 0, 0);
  ground.rotation.x = -Math.PI / 2;
  ground.renderOrder = -10;
}

function wordmark() {
  const ctx = canvas(768, 128);
  ctx.strokeStyle = ctx.fillStyle = "#1b2426";
  ctx.lineWidth = 9;
  for (const angle of [-Math.PI / 4, Math.PI / 4]) {
    ctx.beginPath();
    ctx.ellipse(66, 64, 63, 31, angle, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(66, 64, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "600 117px 'Segoe UI', sans-serif";
  ctx.fillText("IrisGreen", 154, 103);
  return texture(ctx);
}

function vents() {
  const ctx = canvas(960, 144);
  for (let x = 16; x < 960; x += 30) {
    for (let y = 16; y < 144; y += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fillStyle = "#111719";
      ctx.shadowOffsetY = 3;
      ctx.shadowColor = "#ffffffbb";
      ctx.fill();
    }
  }
  return texture(ctx);
}

function windowFinish() {
  const ctx = canvas(1536, 928);
  ctx.beginPath();
  ctx.roundRect(0, 0, 1536, 928, 94);
  ctx.clip();
  const band = ctx.createLinearGradient(0, 0, 1420, 720);
  for (const [stop, color] of [[0, "#30484a"], [0.28, "#132022"], [0.48, "#080f10"],
    [0.481, "#142222"], [0.67, "#0d1718"], [0.92, "#091114"], [1, "#1d282b"]]) {
    band.addColorStop(stop, color);
  }
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, 1536, 928);
  ctx.fillStyle = "#a2ffe311";
  for (let y = 0; y < 928; y += 5) ctx.fillRect(0, y, 1536, 1);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#abcfca55";
  ctx.beginPath();
  ctx.roundRect(28, 28, 1480, 872, 72);
  ctx.stroke();
  ctx.fillStyle = "#b9d8d588";
  for (const x of [90, 1446]) {
    for (const y of [90, 838]) {
      ctx.fillRect(x - 15, y - 1, 30, 2);
      ctx.fillRect(x - 1, y - 15, 2, 30);
    }
  }
  return texture(ctx);
}

export function glow() {
  const ctx = canvas(256, 256);
  const light = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  light.addColorStop(0, "#8affae");
  light.addColorStop(0.33, "#24ff797a");
  light.addColorStop(1, "#00e37100");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 256, 256);
  return texture(ctx);
}

export const lidY = 1.08;

export function createBase(scene, signal, halo) {
  const silver = metal(0xbac0be);
  const graphite = metal(0x222829, 0.37);
  const edge = metal(0xd0d5d4, 0.22);
  slab(scene, 5.14, 0.13, 3.08, 0.4, 0.035, 0.075, metal(0x111618, 0.67, 0.15));
  slab(scene, 5.49, 0.14, 3.43, 0.47, 0.045, 0.159, graphite);
  const body = new THREE.Group();
  body.position.y = 0.2;
  scene.add(body);
  slab(body, 5.6, 0.83, 3.54, 0.52, 0.085, 0.415, silver);
  slab(body, 5.39, 0.035, 3.33, 0.42, 0.012, 0.84, edge);
  slab(body, 5.33, 0.049, 3.27, 0.4, 0.018, 0.855, graphite);
  plane(body, 1.58, 0.263, wordmark(), -1.3, 0.418, 1.772);
  const grille = vents();
  for (const side of [-1, 1]) {
    const vent = plane(body, 1.88, 0.282, grille, side * 2.802, 0.419, -0.06);
    vent.rotation.y = side * Math.PI / 2;
  }

  const button = new THREE.Group();
  body.add(button);
  button.position.set(1.82, 0.415, 1.77);
  mesh(button, new THREE.TorusGeometry(0.202, 0.015, 12, 64), edge);
  const cap = mesh(button, new THREE.CylinderGeometry(0.2, 0.2, 0.032, 64), graphite);
  cap.rotation.x = Math.PI / 2;
  const led = new THREE.MeshBasicMaterial();
  mesh(button, new THREE.TorusGeometry(0.147, 0.012, 12, 64), led, 0, 0, 0.018);
  const face = mesh(button, new THREE.CylinderGeometry(0.132, 0.132, 0.032, 64), metal(0x4c5355), 0, 0, 0.017);
  face.rotation.x = Math.PI / 2;

  const glass = new THREE.MeshStandardMaterial({
    map: windowFinish(), roughness: 0.17, metalness: 0.48, envMapIntensity: 0.11, alphaTest: 0.5,
  });
  const pane = mesh(body, new THREE.PlaneGeometry(5.19, 3.13), glass, 0, lidY - body.position.y + 0.001, 0);
  pane.rotation.x = -Math.PI / 2;
  const luminous = { blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
  const spill = plane(body, 4.8, 2.9, halo, 0, 0.886, 0, luminous);
  spill.rotation.x = -Math.PI / 2;
  const reflection = plane(body, 3.77, 2.83, signal, 0, 0.89, 0, luminous);
  reflection.rotation.x = Math.PI / 2;
  const lamp = plane(body, 0.67, 0.67, halo, 1.82, 0.415, 1.82, luminous);

  function update(split, power, time) {
    body.visible = split < 1;
    body.scale.y = 1 - split;
    led.color.set(power ? 0x96ffbf : 0x394041);
    lamp.material.opacity = power * 0.27;
    spill.material.opacity = power * (0.42 + 0.04 * Math.sin(time * 2));
    reflection.material.opacity = power * 0.16;
  }
  return { button, update };
}
