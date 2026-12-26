import type Phaser from "phaser";
import { guests, hats, toppings, type State, type Action } from "./engine";

const row = [80, 240, 400];
const ink = 0x47242b,
  cream = 0xfff2cc;
const cap = [0xc72c40, 0x17754e, 0x3758ae];
const fill = [0xf6ba27, 0xd53e2c, 0xffe5a0];
export function counterScene(scene: Phaser.Scene, read: () => { s: State; act: (a: Action) => void }) {
  const canvas = scene.game.canvas,
    g = scene.add.graphics();
  const line = guests(read().s);
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const text = (x: number, y: number, sz: number, color = "#fff6da") =>
    scene.add
      .text(x, y, "", { fontFamily: "system-ui", fontSize: sz + "px", fontStyle: "bold", color })
      .setOrigin(0.5);
  const top = text(240, 23, 23),
    tip = text(240, 225, 19, "#582533");
  const square = (x: number, y: number, w: number, h: number, c: number, r = 5) =>
    g.fillStyle(c).fillRoundedRect(x, y, w, h, r);
  const disk = (x: number, y: number, r: number, c: number) => g.fillStyle(c).fillCircle(x, y, r);
  for (let i = 0; i < 3; i++) {
    text(row[i], 182, 18).setText(i + 4 + " " + hats[i]);
    text(row[i], 348, 19).setText(i + 1 + " " + toppings[i]);
  }
  let chosen = -1,
    x = 0,
    y = 0,
    last = -1,
    locked = false;
  function choose(i: number) {
    chosen = i;
    x = row[i];
    y = 292;
  }
  function serve(customer: number) {
    const { s, act } = read();
    if (!s.counter || chosen === -1 || locked) return;
    locked = true;
    act({ kind: "top", customer, flavor: chosen, step: s.counter.step });
    chosen = -1;
  }
  scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
    if (p.y >= 250) choose(Math.min(2, Math.max(0, Math.floor(p.x / 160))));
  });
  scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (chosen >= 0 && p.isDown) {
      x = p.x;
      y = p.y;
    }
  });
  scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
    if (p.y >= 45 && p.y < 204) serve(Math.min(2, Math.max(0, Math.floor(p.x / 160))));
    else chosen = -1;
  });
  scene.input.on("pointerupoutside", () => {
    chosen = -1;
  });
  function key(e: KeyboardEvent) {
    if (!/^[1-6]$/.test(e.key)) return;
    e.preventDefault();
    if (e.repeat) return;
    const k = Number(e.key) - 1;
    if (k < 3) choose(k);
    else serve(k - 3);
  }
  canvas.addEventListener("keydown", key);
  scene.events.once("shutdown", () => canvas.removeEventListener("keydown", key));
  function bottle(i: number, cx: number, cy: number) {
    square(cx - 24, cy - 24, 48, 57, ink, 12);
    square(cx - 20, cy - 20, 40, 49, fill[i], 9);
    square(cx - 10, cy - 36, 20, 16, ink);
    square(cx - 15, cy - 32, 30, 11, fill[i]);
    disk(cx, cy + 4, 14, cream);
    if (i === 0) disk(cx, cy + 4, 9, 0xea9525);
    if (i === 1) g.fillStyle(fill[1]).fillTriangle(cx, cy - 6, cx - 8, cy + 10, cx + 8, cy + 10);
    if (i === 2) square(cx - 8, cy - 4, 16, 16, 0xe4932e, 2);
  }
  return (time: number) => {
    const progress = read().s.counter;
    if (!progress) return;
    const { step, combo } = progress;
    const target = line[step];
    if (step !== last) {
      last = step;
      locked = false;
      const words = hats[target.customer] + "  “" + toppings[target.flavor] + " 부탁해요!”";
      top.setText(words);
      canvas.setAttribute("aria-label", words + " · 1 꿀 2 매콤 3 치즈 · 4 빨강 5 초록 6 파랑");
      canvas.dataset.step = String(step);
    }
    tip.setText(
      chosen >= 0
        ? toppings[chosen] + " · 주문한 손님에게 주세요"
        : step === 0
          ? "주문에 맞는 소스를 모자 쓴 손님에게!"
          : combo === 0
            ? "“저는 그걸 안 시켰어요!”"
            : combo >= 3
              ? "“손이 정말 빠르네요!” " + combo + "연속"
              : "“딱 제가 원한 맛이에요!”",
    );
    g.clear();
    square(0, 0, 480, 370, ink);
    square(0, 46, 480, 132, 0x633944);
    for (let j = 0; j < 12; j++) square(j * 40, 45, 40, 26, j % 2 ? 0xd6543b : cream, 7);
    square(0, 204, 480, 41, 0xffe2a4);
    for (let i = 0; i < 3; i++) {
      const cx = row[i],
        cy = 118 + (still ? 0 : Math.sin(time / 235 + i * 5) * 3);
      square(cx - 48, cy + 18, 96, 28, cap[i], 12);
      disk(cx, cy - 7, 41, ink);
      disk(cx, cy, 33, 0xffca94);
      square(cx - 40, cy - 40, 80, 26, cap[i], 11);
      square(cx - 44, cy - 23, 88, 11, cap[i]);
      for (const dir of [-1, 1]) {
        disk(cx + dir * 13, cy + 1, 4, ink);
        disk(cx + dir * 22, cy + 12, 5, 0xfa8263);
      }
      square(cx - 6, cy + 13, 12, 5, ink, 3);
      if (i === 1) for (const dir of [-1, 1]) g.lineStyle(2, ink).strokeCircle(cx + dir * 13, cy + 1, 11);
      square(cx - 63, cy + 45, 126, 39, cap[i], 9);
      square(cx - 62, 252, 124, 77, chosen === i ? 0xffc54f : cream, 12);
      if (chosen !== i) bottle(i, cx, 291);
    }
    if (chosen >= 0) bottle(chosen, x, y);
  };
}
