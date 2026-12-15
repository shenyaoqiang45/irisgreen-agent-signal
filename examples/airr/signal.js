import { CanvasTexture, SRGBColorSpace } from "three";

export function canvas(width, height) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  return element.getContext("2d");
}

export function texture(ctx) {
  const map = new CanvasTexture(ctx.canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

const TAU = Math.PI * 2;

function iris(ctx, time) {
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 84; i++) {
    const angle = TAU * i / 84 + time * 0.1;
    const twist = angle * 3 - time * 0.72;
    const radius = 108 + 10 * Math.sin(twist);
    ctx.beginPath();
    ctx.ellipse(
      radius * Math.cos(angle), radius * Math.sin(angle),
      83 + 8 * Math.cos(twist), 35 + 9 * Math.sin(twist),
      angle + 0.96 + 0.58 * Math.cos(twist), 0, TAU,
    );
    ctx.stroke();
  }
}

function wave(ctx, time) {
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 23; i++) {
    const offset = i / 22;
    ctx.beginPath();
    for (let x = -250; x <= 250; x += 3) {
      const phase = x / 60 + time * 1.7 + offset * 3;
      const y = 88 * Math.sin(phase) + 36 * Math.cos(phase * 1.6 - time * 2.5) + offset * 84 - 42;
      ctx.lineTo(x, y * Math.cos(x * Math.PI / 500));
    }
    ctx.stroke();
  }
}

function check(ctx, time) {
  for (let i = 0; i < 100; i++) {
    const angle = TAU * i / 100;
    const end = 156 + 10 * Math.sin(angle * 4 + time * 2);
    ctx.beginPath();
    ctx.moveTo(130 * Math.cos(angle), 130 * Math.sin(angle));
    ctx.lineTo(end * Math.cos(angle), end * Math.sin(angle));
    ctx.stroke();
  }
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(-67, -2);
  ctx.lineTo(-18, 47);
  ctx.lineTo(68, -46);
  ctx.stroke();
}

const signals = [
  { draw: iris, text: "AI READY" },
  { draw: wave, text: "THINKING" },
  { draw: check, text: "TASK DONE" },
];

// The source screen and aerial plane share the same 2D artwork, including the simulated bloom.
export function createSignal() {
  const ink = canvas(640, 480);
  const output = canvas(640, 480);
  const map = texture(output);
  const gradient = ink.createLinearGradient(-135, -165, 120, 165);
  gradient.addColorStop(0, "#caff8c");
  gradient.addColorStop(0.48, "#50ff81");
  gradient.addColorStop(1, "#04ee9b");

  function draw(index, time) {
    const signal = signals[index];
    ink.clearRect(0, 0, 640, 480);
    ink.save();
    ink.strokeStyle = gradient;
    ink.lineWidth = 2.5;
    ink.lineCap = ink.lineJoin = "round";
    ink.translate(320, 195);
    signal.draw(ink, time);
    ink.restore();
    ink.fillStyle = "#96ffb4";
    ink.font = "600 43px 'Segoe UI', sans-serif";
    ink.letterSpacing = "10px";
    ink.textAlign = "center";
    ink.fillText(signal.text, 325, 439);

    output.clearRect(0, 0, 640, 480);
    output.globalAlpha = 0.75;
    output.filter = "blur(13px)";
    output.drawImage(ink.canvas, 0, 0);
    output.globalAlpha = 0.55;
    output.filter = "blur(3px)";
    output.drawImage(ink.canvas, 0, 0);
    output.filter = "none";
    output.globalAlpha = 1;
    output.drawImage(ink.canvas, 0, 0);
    map.needsUpdate = true;
  }
  return { map, draw };
}
