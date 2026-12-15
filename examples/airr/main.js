import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createBase, glow, studio } from "./model.js";
import { createOptics, labels } from "./optics.js";
import { createSignal } from "./signal.js";

const $ = selector => document.querySelector(selector);
const stage = $("#stage");
const error = $("#error");
const note = $("#note");
const power = $("#power");
const orbit = $("#orbit");
const overlay = $("#labels");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const { lerp, smoothstep } = THREE.MathUtils;

error.textContent = "无法启动 3D 预览，请在支持 WebGL 2 的浏览器中打开。";
const renderer = new THREE.WebGLRenderer({ canvas: stage, alpha: true, antialias: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 80);
const controls = new OrbitControls(camera, stage);
controls.enablePan = false;
controls.minPolarAngle = 0.33;
controls.maxPolarAngle = 1.51;
controls.minDistance = 11;
controls.maxDistance = 26;
controls.rotateSpeed = 0.56;
controls.zoomSpeed = 0.66;
controls.autoRotateSpeed = 1.5;

studio(scene, renderer);
const signal = createSignal();
const halo = glow();
const base = createBase(scene, signal.map, halo);
const optics = createOptics(scene, signal.map, halo);

const cameras = [
  { yaw: 0.44, pitch: 0.32, target: 2.08, distance: 16 },
  { yaw: 0.91, pitch: 0.19, target: 2.55, distance: 19.8 },
];
let view = 0, split = 0, state = 0, powered = true;
let flight, dirty = true;
let top, bottom, scale;

overlay.innerHTML = labels.map(({ name }) =>
  `<g><path/><circle r="3.6"/><text dy="0.35em">${name}</text></g>`).join("");

function positionLabels() {
  const w = innerWidth, h = innerHeight;
  const reach = Math.min(w * 0.5 - 13, scale * 4.65);
  labels.forEach(({ point, side, row, lightOnly }, i) => {
    overlay.children[i].style.display = lightOnly && !powered ? "none" : "";
    const [line, dot, text] = overlay.children[i].children;
    const p = point.clone().project(camera);
    const x = (1 + p.x) * w / 2, y = (1 - p.y) * h / 2;
    const tx = w / 2 + side * reach, ty = lerp(top, bottom, row);
    text.setAttribute("x", tx);
    text.setAttribute("y", ty);
    text.setAttribute("text-anchor", side < 0 ? "start" : "end");
    const end = tx - side * (text.getComputedTextLength() + 8);
    line.setAttribute("d", `M${x},${y} L${lerp(x, end, 0.55)},${ty} H${end}`);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
  });
}

function resize() {
  dirty = true;
  const w = innerWidth, h = innerHeight;
  top = $("header").getBoundingClientRect().bottom;
  bottom = $("footer").getBoundingClientRect().top;
  scale = Math.max(1, Math.min((bottom - top) / 6.65, (w - 18) / 7.35));
  renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio), 2880 / Math.max(w, h)));
  renderer.setSize(w, h, false);
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / (2 * scale * cameras[0].distance)));
  camera.setViewOffset(w, h, 0, (h - top - bottom) / 2, w, h);
}

function autoOrbit(on) {
  controls.autoRotate = on;
  orbit.ariaPressed = String(on);
}

function resetView(instant = false) {
  autoOrbit(false);
  controls.enabled = false;
  controls.minAzimuthAngle = -1.65;
  controls.maxAzimuthAngle = 1.65;
  flight = {
    start: performance.now(),
    duration: instant || reduceMotion.matches ? 0 : 820,
    yaw: controls.getAzimuthalAngle(),
    pitch: Math.PI / 2 - controls.getPolarAngle(),
    target: controls.target.y,
    distance: controls.getDistance(),
    split,
  };
}

function updateCamera(now, dt) {
  if (flight) {
    dirty = true;
    const to = cameras[view];
    const t = flight.duration ? smoothstep(now - flight.start, 0, flight.duration) : 1;
    split = lerp(flight.split, view, t);
    controls.target.y = lerp(flight.target, to.target, t);
    camera.position.setFromSphericalCoords(
      lerp(flight.distance, to.distance, t),
      Math.PI / 2 - lerp(flight.pitch, to.pitch, t),
      lerp(flight.yaw, to.yaw, t),
    ).add(controls.target);
    if (t === 1) {
      flight = null;
      controls.enabled = true;
      controls.minAzimuthAngle = view ? 0.26 : -1.65;
    }
  }
  if (controls.autoRotate) {
    const yaw = controls.getAzimuthalAngle();
    if (yaw < (view ? 0.48 : -1.02)) controls.autoRotateSpeed = -1.5;
    if (yaw > (view ? 1.36 : 1.02)) controls.autoRotateSpeed = 1.5;
  }
  controls.update(dt);
}

function select(group, onChange) {
  const choices = document.querySelectorAll(`${group} button`);
  choices.forEach((button, index) => button.addEventListener("click", () => {
    choices.forEach(choice => { choice.ariaPressed = String(choice === button); });
    onChange(index);
  }));
}

function setPower(on) {
  powered = on;
  power.ariaPressed = String(on);
  dirty = true;
}

select("#views", index => {
  view = index;
  resetView();
});
select("#signals", index => {
  state = index;
  setPower(true);
});
controls.addEventListener("start", () => autoOrbit(false));
controls.addEventListener("change", () => { dirty = true; });
orbit.addEventListener("click", () => autoOrbit(!controls.autoRotate));
power.addEventListener("click", () => setPower(!powered));
$("#reset").addEventListener("click", () => resetView());
const fullscreen = $("#fullscreen");
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", async () => {
  error.hidden = true;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (reason) {
    error.textContent = `无法切换全屏：${reason.message}`;
    error.hidden = false;
  }
});

const pointer = new THREE.Vector2();
const ray = new THREE.Raycaster();
stage.addEventListener("pointerdown", e => pointer.set(e.clientX, e.clientY));
stage.addEventListener("pointerup", e => {
  if (split || Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 4) return;
  pointer.set(2 * e.clientX / innerWidth - 1, 1 - 2 * e.clientY / innerHeight);
  ray.setFromCamera(pointer, camera);
  if (ray.intersectObject(base.button).length) setPower(!powered);
});

let last = 0, lastDraw = -1, lastState = -1;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!dirty && !flight && !controls.autoRotate && (!powered || reduceMotion.matches)) return;
  const time = reduceMotion.matches ? 0 : now / 1000;
  updateCamera(now, dt);
  if (powered && (state !== lastState || time - lastDraw >= 1 / 24)) {
    signal.draw(state, time);
    lastState = state;
    lastDraw = time;
  }
  const visibility = smoothstep(Math.cos(controls.getAzimuthalAngle()), 0.1, 0.48);
  base.update(split, powered, time);
  optics.update(split, powered, time, visibility);
  renderer.render(scene, camera);
  if (dirty) {
    overlay.style.display = split === 1 ? "block" : "none";
    if (split === 1) positionLabels();
    note.classList.toggle("upper", !view || !powered);
    dirty = false;
  }
  const caption = !powered ? "成像已关闭" : view ? "单点光路示意 · 结构与亮度非实测" :
    visibility < 0.2 ? "已离开示意视区 · 复位可返回正面" : "";
  if (note.textContent !== caption) note.textContent = caption;
}

addEventListener("resize", resize);
resize();
resetView(true);
error.hidden = true;
renderer.setAnimationLoop(frame);
