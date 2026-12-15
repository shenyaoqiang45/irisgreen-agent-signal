import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { lidY, mesh, metal, plane } from "./model.js";
import { canvas, texture } from "./signal.js";

const V = THREE.Vector3;
const splitterY = 3.44;
const source = new V(0, 1.67, 1.2);
const image = new V(source.x, 2 * splitterY - source.y, source.z);
const screenWidth = 3.32;
const rearZ = -1.5;

export const labels = [
  { name: "二维空中实像", side: -1, row: 0.18, point: new V(-1.1, image.y, image.z), lightOnly: true },
  { name: "漫反射屏", side: -1, row: 0.67, point: new V(-1.63, source.y, source.z) },
  { name: "半透半反镜", side: 1, row: 0.34, point: new V(2.27, splitterY, -1.5) },
  { name: "逆反射板", side: 1, row: 0.58, point: new V(2.04, 1.88, rearZ) },
  { name: "IG 投影器", side: 1, row: 0.83, point: new V(0.49, 0.72, -0.69) },
];

function retroreflector(group) {
  const ctx = canvas(840, 504);
  ctx.fillStyle = "#233334";
  ctx.fillRect(0, 0, 840, 504);
  for (let y = 0; y < 504; y += 12) {
    for (let x = 0; x < 840; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 11, y + 11);
      ctx.lineTo(x, y + 11);
      ctx.fillStyle = "#566d75";
      ctx.fill();
    }
  }
  mesh(group, new RoundedBoxGeometry(4.22, 2.63, 0.1, 3, 0.04), metal(0xa7bcc0),
    0, 1.73, rearZ - 0.055);
  plane(group, 4.08, 2.49, texture(ctx), 0, 1.73, rearZ);
}

function projector(group) {
  const ig = new THREE.Group();
  ig.position.set(0, 0.78, -0.72);
  ig.lookAt(source);
  group.add(ig);
  const dark = metal(0x1a2227);
  mesh(ig, new RoundedBoxGeometry(1, 0.54, 1.33, 6, 0.14), metal(0x7295ab));
  mesh(ig, new RoundedBoxGeometry(0.96, 0.5, 0.12, 4, 0.06), dark, 0, 0, 0.66);
  mesh(ig, new THREE.CylinderGeometry(0.12, 0.12, 0.035, 48), dark, 0, 0.27, -0.15);
  mesh(ig, new THREE.TorusGeometry(0.153, 0.023, 12, 48), metal(0x99a4a9), 0, 0, 0.72);
  mesh(ig, new THREE.CircleGeometry(0.14, 48), dark, 0, 0, 0.725);
  return ig.localToWorld(new V(0, 0, 0.74));
}

function glass(group, width, height, depth, point, color) {
  const shape = new THREE.BoxGeometry(width, height, depth);
  const pane = mesh(group, shape, new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.13, depthWrite: false,
  }));
  pane.position.copy(point);
  pane.add(new THREE.LineSegments(new THREE.EdgesGeometry(shape),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.76 })));
}

function lightPaths(parent, lens, halo) {
  const beam = new THREE.CylinderGeometry(0.01, 0.01, 1, 8);
  const green = new THREE.MeshBasicMaterial({ color: 0x64ff9e });
  const dot = new THREE.SphereGeometry(0.043, 16, 12);
  const bright = new THREE.MeshBasicMaterial({ color: 0xdeffe2 });
  const trail = new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false });
  function line(a, b) {
    const segment = mesh(parent, beam, green);
    segment.position.lerpVectors(a, b, 0.5);
    segment.scale.y = a.distanceTo(b);
    segment.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize());
  }
  line(lens, source);
  for (const point of [lens, source, image]) {
    mesh(parent, dot, bright).position.copy(point);
  }
  const paths = [];
  for (const side of [-1, 0, 1]) {
    const hit = new V(side, splitterY, side === 0 ? 0.06 : -0.5);
    // Reflect at the splitter, intersect the retroreflector, then retrace to the same hit.
    const reflected = hit.clone().sub(source).reflect(new V(0, 1, 0));
    const rear = hit.clone().addScaledVector(reflected, (rearZ - hit.z) / reflected.z);
    line(source, hit);
    line(hit, rear);
    line(hit, image);
    const pulse = mesh(parent, dot, bright);
    const light = new THREE.Sprite(trail);
    light.scale.setScalar(0.42);
    pulse.add(light);
    const route = [lens, source, hit, rear, hit, image];
    paths.push({ pulse, route });
  }
  return time => {
    const step = (time * 1.65) % 5;
    const i = Math.floor(step);
    for (const { pulse, route } of paths) {
      pulse.position.lerpVectors(route[i], route[i + 1], step - i);
    }
  };
}

export function createOptics(scene, signal, halo) {
  const assembly = new THREE.Group();
  scene.add(assembly);
  retroreflector(assembly);
  const lens = projector(assembly);
  glass(assembly, 4.96, 0.055, 3.18, new V(0, splitterY, 0), 0x94daff);
  glass(assembly, 3.42, 2.57, 0.04, source, 0xe6f6ee);
  const rays = new THREE.Group();
  assembly.add(rays);
  const animate = lightPaths(rays, lens, halo);
  const emissive = { side: THREE.DoubleSide, blending: THREE.AdditiveBlending };
  const screen = plane(rays, screenWidth, screenWidth * 0.75, signal, source.x, source.y, source.z, emissive);
  screen.rotation.x = Math.PI;
  screen.material.opacity = 0.48;
  const air = mesh(scene, screen.geometry, screen.material.clone());
  const aura = plane(air, 5.6, 4.8, halo, 0, 0.25, -0.01, emissive);

  function update(split, power, time, visibility) {
    assembly.visible = split > 0;
    assembly.scale.y = split;
    assembly.position.y = (1 - split) * lidY;
    rays.visible = power;
    if (assembly.visible && power) animate(time);
    air.position.set(0, THREE.MathUtils.lerp(3.47, image.y, split), image.z * split);
    air.rotation.x = -0.21 * (1 - split);
    air.scale.setScalar(THREE.MathUtils.lerp(4.52 / screenWidth, 1, split));
    air.material.opacity = power * THREE.MathUtils.lerp(visibility, 1, split);
    aura.material.opacity = air.material.opacity * 0.17;
  }
  return { update };
}
