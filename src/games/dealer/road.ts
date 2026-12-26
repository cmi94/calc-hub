import type Phaser from "phaser";
import { catalog, rank, roadPlan, type State } from "./engine";

const laneX = [120, 240, 360];
const names = ["왼쪽", "가운데", "오른쪽"];
export const steerAccuracy = (level: number, coach: boolean) => 45 - level * 5 + (coach ? 12 : 0);
export function roadScene(scene: Phaser.Scene, state: State, finish: (misses: number) => void) {
  const g = scene.add.graphics();
  const canvas = scene.game.canvas;
  const level = rank(state),
    plan = roadPlan(state),
    coach = state.owned.includes(3);
  const eased = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const car = catalog[state.chosen!];
  const text = (x: number, y: number, size: number, color = "#fff7d7") =>
    scene.add
      .text(x, y, "", { fontFamily: "system-ui", fontSize: size + "px", fontStyle: "bold", color })
      .setOrigin(0.5);
  const guide = text(240, 23, 23);
  const status = text(240, 365, 20);
  const letter = text(240, 82, 23, "#112441");
  const feedback = text(240, 175, 25, "#ffeb92").setStroke("#132139", 7);
  let index = 0,
    x = 240,
    aim = x,
    flow = 0,
    fraction = 0,
    misses = 0,
    pending = false,
    started = false,
    done = false;
  let flash = 0,
    braking = false;
  const windowSize = steerAccuracy(level, coach);
  const say = (message: string) => {
    feedback.setText(message);
    flash = 680;
  };
  const box = (x: number, y: number, w: number, h: number, c: number, r = 0, alpha = 1) =>
    g.fillStyle(c, alpha).fillRoundedRect(x, y, w, h, r);
  function setGoal() {
    const gate = plan[index];
    canvas.dataset.step = String(index);
    canvas.dataset.lane = String(gate.lane);
    canvas.dataset.park = String(gate.park);
    guide.setText(
      index +
        1 +
        " / " +
        plan.length +
        "   " +
        names[gate.lane] +
        (gate.park ? " P칸에 맞추세요" : gate.slalom ? " 연속 코너! ↔" : " 민트색 문으로!"),
    );
    letter.setText(gate.park ? "P" : gate.slalom ? "↔" : "▲");
    canvas.setAttribute("aria-label", guide.text + " · 좌우 방향키로 조향, 주차 때 스페이스");
  }
  function pass() {
    pending = false;
    if (index === plan.length - 1) {
      done = true;
      canvas.dataset.step = "done";
      say(misses ? "도착! 수고하셨어요" : "완벽한 시승!");
      status.setText("손님이 차에서 내립니다");
      scene.time.delayedCall(430, () => finish(misses));
      return;
    }
    say(
      plan[index].slalom && plan[index + 1].slalom
        ? "연속 코너! 한 번 더!"
        : ["부드러워요!", "통과!", "조금만 더!", "운전 솜씨 좋은데요!"][index % 4],
    );
    index++;
    fraction = 0;
    setGoal();
  }
  function steer(target: number) {
    if (done) return;
    started = true;
    aim = Math.max(80, Math.min(400, target));
  }
  function stop() {
    if (!pending || done) return;
    if (Math.abs(x - laneX[plan[index].lane]) <= windowSize) pass();
    else say("먼저 주차칸에 맞춰요");
  }
  const point = (p: Phaser.Input.Pointer) => {
    if (p.y >= 337 && pending) {
      stop();
      return;
    }
    steer(p.x);
  };
  scene.input.on("pointerdown", point);
  scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (p.isDown && p.y < 337) steer(p.x);
  });
  const keys = (e: KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "Space"].includes(e.code)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.code === "Space") stop();
    else
      steer(
        laneX[Math.max(0, Math.min(2, Math.round((aim - 120) / 120) + (e.code === "ArrowLeft" ? -1 : 1)))],
      );
  };
  canvas.addEventListener("keydown", keys);
  scene.events.once("shutdown", () => canvas.removeEventListener("keydown", keys));
  setGoal();

  function scenery() {
    g.clear();
    box(0, 0, 480, 390, [0x207892, 0x276051, 0x3c2854][level]);
    box(54, 0, 372, 390, 0x172438);
    box(61, 0, 358, 390, level === 2 ? 0x2d2846 : 0x34465e);
    for (let i = -1; i < 8; i++) {
      const y = i * 56 + (flow % 56);
      for (const a of [180, 300]) box(a - 2, y, 4, 28, 0x94a8bb, 2);
      for (const a of [51, 420]) {
        box(a, y, 9, 28, level === 2 ? 0xe886d2 : 0xfcac62);
        box(a, y + 28, 9, 28, 0xffeac6);
      }
    }
    for (const side of [24, 456])
      for (let i = -1; i < 4; i++) {
        const y = i * 112 + (flow % 112) + (side === 24 ? 0 : 30);
        if (!level) {
          box(side - 20, y, 40, 4, 0x60b1be, 2);
          box(side - 4, y + 9, 24, 4, 0x60b1be, 2);
          box(side - 8, y + 34, 16, 32, 0xffb47f, 7);
          box(side - 8, y + 40, 16, 10, 0xffedbc);
        } else if (level === 1) {
          box(side - 7, y, 14, 65, 0x935a43, 4);
          for (const [dx, dy] of [
            [0, 0],
            [-10, 14],
            [10, 15],
            [0, 24],
          ]) {
            g.fillStyle(dy === 0 ? 0x9cda68 : 0x56b577).fillCircle(side + dx, y + dy, 16);
          }
        } else {
          box(side - 21, y, 42, 101, 0x211e40, 5);
          for (let j = 0; j < 4; j++)
            for (const dx of [-14, 2]) box(side + dx, y + j * 23 + 8, 12, 12, j % 2 ? 0x73639f : 0xffc964, 2);
        }
      }
  }
  function vehicle(time: number) {
    const y = 268 + (eased || pending ? 0 : Math.sin(time / 55) * 1.3);
    const width = [54, 60, 68, 61][state.chosen!];
    const l = x - width / 2;
    box(l - 5, y - 43, width + 10, 94, 0x0a1128, 15, 0.64);
    for (const a of [l - 3, l + width - 7]) {
      for (const b of [y - 28, y + 18]) box(a, b, 10, 17, 0x0a1325, 4);
      box(a - 2, y - 22, 15, 9, 0x16263a, 4);
    }
    box(l, y - 47, width, 90, 0x162135, 13);
    box(l + 2, y - 46, width - 4, 85, parseInt(car.paint.slice(1), 16), 12);
    box(l + 6, y - 45, width - 12, 5, 0xffffff, 3, 0.47);
    box(l + 5, y - 28, width - 10, 58, 0x1d2c46, 8);
    box(l + 9, y - 26, width - 18, 11, 0x44607d, 4);
    box(l + 10, y - 11, width - 20, state.chosen === 2 ? 36 : 28, parseInt(car.paint.slice(1), 16), 5);
    box(l + 12, y - 8, width - 28, 5, 0xffffff, 2, 0.34);
    if (state.chosen === 3) box(x - 4, y - 45, 8, 84, 0x7359b0, 2, 0.63);
    for (const a of [l + 6, l + width - 19]) {
      box(a, y - 45, 13, 7, 0xffffba, 3);
      box(a, y + 32, 13, 7, 0xff574f, 3);
      if (!eased && started && !done && !pending) box(a + 3, y + 48, 7, 7 + (flow % 17), 0x97f9ff, 4, 0.65);
      if (level === 2)
        g.fillStyle(0xfff8b7, 0.25).fillTriangle(a + 5, y - 46, a - 11, y - 99, a + 26, y - 99);
    }
  }
  return (time: number, delta: number) => {
    const dt = Math.min(55, delta);
    const gate = plan[index];
    const center = laneX[gate.lane];
    x += Math.sign(aim - x) * Math.min(Math.abs(aim - x), dt * 0.8);
    if (started && !pending && !done) {
      const duration = (eased ? 1460 : 1260) - level * 105 - (gate.slalom && !eased ? 140 : 0);
      fraction = Math.min(1, fraction + dt / duration);
      flow += (dt * 210) / duration;
      if (fraction === 1) {
        if (Math.abs(x - center) > windowSize) {
          misses++;
          fraction = 0.12;
          say(coach && misses === 1 ? "유진이 첫 감가를 막았어요!" : "접촉! 같은 문에 다시 맞춰요.");
        } else if (gate.park) {
          pending = true;
          canvas.dataset.park = "ready";
          say("아래 빨간 띠를 누르세요!");
        } else pass();
      }
    }
    scenery();
    const y = 78 + fraction * 190;
    for (const lane of laneX)
      if (lane !== laneX[gate.lane]) {
        box(lane - 20, y + 8, 40, 8, 0x172438, 3);
        g.fillStyle(0xff753e).fillTriangle(lane - 14, y + 9, lane, y - 23, lane + 14, y + 9);
        box(lane - 8, y - 6, 16, 6, 0xfff4cf, 2);
      }
    box(
      center - windowSize,
      y - (gate.park ? 49 : 22),
      windowSize * 2,
      gate.park ? 98 : 44,
      0x64f2bf,
      8,
      0.84,
    );
    for (const a of [center - windowSize - 4, center + windowSize - 4]) box(a, y - 26, 8, 52, 0xcaffee, 4);
    letter.setPosition(center, y).setVisible(!done && !pending);
    vehicle(time);
    box(0, 0, 480, 46, 0x101e33);
    braking = pending && !done;
    box(0, 338, 480, 52, braking ? 0xb23541 : 0x101e33);
    if (!done)
      status.setText(
        braking
          ? "■   주차 확정   ·   SPACE"
          : !started
            ? "차를 끌거나 ← → 키로 출발해요"
            : (coach ? "코치 동승   ·   " : "") + "접촉 " + misses + "회   ·   ←  조향  →",
      );
    flash -= dt;
    feedback.setVisible(flash > 0);
  };
}
