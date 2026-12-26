import { dispatch } from "./turn";
import type Phaser from "phaser";
import { career, fee, order, stationNames, pressJob, walkAction, workEvent, type Career } from "./engine";
import { poster } from "./poster";

const xOf = (n: number) => (n % 5) * 100 + 50;
const yOf = (n: number) => Math.floor(n / 5) * 104 + 140;
const coords = (x: number, y: number) =>
  x < 0 || x >= 500 || y < 88 || y >= 400 ? -1 : Math.floor(x / 100) + Math.floor((y - 88) / 104) * 5;

export function officeScene(scene: Phaser.Scene, read: () => { s: Career; choose: (id: number) => void }) {
  const { c, box, dot, person, shadow, plant, text, line, keys, spark, ink, finish } = poster(
    scene,
    500,
    400,
  );
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let state = read().s,
    x = xOf(state.work.cell),
    y = yOf(state.work.cell);
  let tick = 0,
    arrival = -2000,
    pointer = -1,
    waiting = -1,
    last = -1;
  const path: number[] = [];
  const gridX = (i: number) => 231 + ((i - 1) % 3) * 100;
  const gridY = (i: number) => 118 + Math.floor((i - 1) / 3) * 101;
  let pressed = 0;
  function mark(p: Phaser.Input.Pointer) {
    const { s, choose } = read();
    const job = pressJob(s);
    if (!job) return false;
    if (job.complete) return true;
    const i =
      Array.from({ length: 9 }, (_, i) => i + 1).find(
        (i) => Math.hypot(gridX(i) - p.x, gridY(i) - p.y) < 43,
      ) ?? 0;
    if (i && pressed !== i) choose(200 + i);
    pressed = i;
    return true;
  }
  function go(cell: number) {
    const s = read().s;
    if (
      career.done(s) ||
      cell < 0 ||
      cell > 14 ||
      cell === (path.at(-1) ?? waiting) ||
      order(s).target < 0 ||
      path.length >= 10
    )
      return;
    path.push(cell);
  }
  let signing = false;
  scene.input.on("pointerup", () => {
    signing = false;
  });
  scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
    const live = read();
    signing = !!live.s.turn && !live.s.turn.started;
    if (signing) {
      if (p.x >= 52 && p.x <= 448 && p.y >= 128 && p.y <= 328) live.choose(dispatch);
      return;
    }
    pressed = 0;
    if (mark(p)) return;
    pointer = coords(p.x, p.y);
    go(pointer);
  });
  scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (signing || (p.isDown && mark(p))) return;
    const cell = coords(p.x, p.y);
    if (p.isDown && cell !== pointer) {
      go(cell);
      pointer = cell;
    }
  });
  keys((e) => {
    const live = read();
    if (live.s.turn && !live.s.turn.started) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) live.choose(dispatch);
      }
      return;
    }
    if (/^[1-9]$/.test(e.key) && pressJob(read().s)) {
      e.preventDefault();
      if (!e.repeat) read().choose(200 + Number(e.key));
      return;
    }
    const step: Record<string, number> = {
      ArrowUp: -5,
      ArrowDown: 5,
      ArrowLeft: -1,
      ArrowRight: 1,
      w: -5,
      s: 5,
      a: -1,
      d: 1,
    };
    if (!(e.key in step)) return;
    e.preventDefault();
    const at = path.at(-1) ?? (waiting >= 0 ? waiting : read().s.work.cell);
    const dx = step[e.key];
    if ((dx === 1 && at % 5 === 4) || (dx === -1 && at % 5 === 0)) return;
    go(at + dx);
  });
  function station(id: number, xx: number, yy: number, active: boolean, alt: boolean, phase: number) {
    c.save();
    c.translate(xx, yy);
    if (active || alt) {
      box(-45, -46, 90, 96, active ? "#ffe692" : "#c4f0d6", 14, 4, active ? "#dd6829" : "#23705f");
      const yy = -37 + Math.sin(phase * 3) * 3;
      line(-10, yy - 5, 0, yy + 3, ink, 6);
      line(10, yy - 5, 0, yy + 3, ink, 6);
    }
    shadow(0, 17, 32);
    if (id === 2 || id === 3 || id === 6) {
      person(
        0,
        18,
        id === 2 ? "#d26655" : id === 6 ? "#e1ab2d" : "#62ae91",
        phase,
        id === 2 ? (state.rank % 4) + 1 : id === 6 ? 3 : 2,
        0,
        0.74,
      );
      if (id === 2) {
        box(-32, 3, 25, 18, "#f8bd70", 2, 2);
        box(-22, 4, 5, 10, "#fff2bd");
      }
      if (id === 6) {
        box(-27, -2, 54, 19, "#636482", 3, 2);
        for (let i = -1; i < 2; i++) dot(i * 15, 7, 5, "#e6f3f1", 2);
      }
    } else {
      box(-32, 0, 64, 19, "#aa6b43", 3, 2.4);
      box(-36, -4, 72, 13, "#ecae65", 4, 2.4);
      if (id === 0) {
        for (let i = 0; i < 4; i++) box(-23 + (i % 2) * 5, -13 - i * 5, 42, 14, "#fff9e6", 2, 1.7);
        for (let i = -1; i < 2; i++) line(-13, -23 + i * 3, 8, -23 + i * 3, "#a9b5d0", 1.2);
      } else if (id === 1) {
        box(-19, -31, 38, 28, "#efecdf", 3, 2);
        box(-28, -22, 56, 25, "#4a5878", 4, 2);
        box(-22, -17, 44, 11, "#9eafbb", 2);
        dot(15, -12, 3, Math.sin(phase * 4) > 0 ? "#eefa80" : "#54ddaf");
        box(-17, -8, 34, 14 + Math.sin(phase * 2) * 4, "#fff5d9", 2, 1.6);
        line(-9, -3, 9, -3, "#5378bd", 2);
      } else if (id === 7) {
        box(-18, -11, 36, 10, "#b64d48", 2, 2);
        dot(0, -19, 11, "#a85f3b", 2);
      } else {
        box(-18, -24, 36, 26, id === 4 ? "#ec6354" : "#447dcc", 6, 3);
        box(-12, -30, 24, 9, ink, 2);
        box(-7, -16, 14, 10, "#f9edd7", 2);
      }
    }
    const label = stationNames[id];
    box(-38, 21, 76, 28, active ? "#ad3925" : alt ? "#13665a" : ink, 7);
    text(label, 0, 35, "#fff8e9", 20);
    c.restore();
  }
  return (time: number, delta: number) => {
    const { s, choose } = read();
    const bundle = order(s);
    const reset = state.year !== s.year || state.round !== s.round;
    if (reset) {
      path.length = 0;
      waiting = -1;
      x = xOf(s.work.cell);
      y = yOf(s.work.cell);
      arrival = -2000;
    }
    state = s;
    if (s.work.cell === waiting) waiting = -1;
    if (bundle.target === -1 || career.done(s)) path.length = 0;
    tick += delta;
    if (path.length && waiting < 0) {
      const cell = path[0];
      const dx = xOf(cell) - x,
        dy = yOf(cell) - y,
        dist = Math.hypot(dx, dy);
      const speed = reduced ? 1000 : delta * 1.15;
      if (dist <= speed) {
        x = xOf(cell);
        y = yOf(cell);
        path.shift();
        if (cell !== s.work.cell) {
          waiting = cell;
          choose(walkAction(s, cell));
          arrival = time;
        }
      } else {
        x += (speed * dx) / dist;
        y += (speed * dy) / dist;
      }
    }
    if (tick < 32 && last === s.work.cell && !path.length) return;
    last = s.work.cell;
    tick = 0;
    const phase = reduced ? 0 : time / 370;
    const rank = s.rank;
    const wall = ["#8eabab", "#b85140", "#206376", "#586189", "#364065", "#be8145"][rank];
    const tile = ["#f1c58d", "#f8d8a0", "#bfe0d9", "#c4cdda", "#d1c7de", "#ffd899"][rank];
    box(0, 0, 500, 400, wall);
    for (let i = 0; i < 5; i++) {
      const x = i * 100 + 8;
      box(x, 5, 84, 66, "#f7ddb3", 5, 3);
      box(x + 5, 10, 74, 55, rank === 4 ? "#53619a" : "#a9deeb", 1);
      for (let j = 0; j < 4; j++) {
        const h = 12 + ((j * 7 + i * 7) % 23);
        box(x + 6 + j * 18, 64 - h, 17, h, rank === 4 ? "#384773" : "#77b9cb");
        for (let l = 0; l < 2; l++)
          box(x + 8 + j * 18, 67 - h + l * 6, 5, 4, rank === 4 ? "#ffdf77" : "#cdedec");
      }
      box(x + 39, 7, 6, 58, "#f7ddb3");
    }
    if (rank === 1) for (let i = 0; i < 20; i++) box(i * 25, 0, 25, 19, i % 2 ? "#ffdf99" : "#e86b55", 6, 1);
    if (rank === 4) {
      const jet = ((phase * 16) % 570) - 30;
      line(jet - 18, 24, jet + 18, 24, "#f4ece4", 5);
      line(jet - 5, 12, jet + 5, 24, "#f4ece4", 4);
    }
    box(0, 72, 500, 16, "#915432", 0, 2);
    box(0, 72, 500, 5, "#efb771");
    for (let i = 0; i < Math.min(rank + 1, 5); i++)
      person(
        241 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 68,
        77,
        ["#bd5a61", "#408b95", "#e3ad43", "#4b7957", "#d3724c"][i],
        phase + i,
        i + 1,
        0,
        0.8,
      );
    plant(38, 77, 1.1, true);
    plant(463, 77, 1.1);
    for (let i = 0; i < 15; i++) {
      const a = xOf(i) - 50,
        b = yOf(i) - 52;
      box(a, b, 100, 104, tile);
      if (i % 2) box(a, b, 100, 104, "#fff7ee35");
      for (let k = 0; k < 4; k++) {
        line(a, b + 26 * k, a + 100, b + 26 * k, "#9952362b", 1.5);
        line(a + 9 + (k % 2) * 21, b + 7 + 26 * k, a + 39 + (k % 2) * 21, b + 7 + 26 * k, "#fff6db42", 2);
      }
      box(a, b, 100, 104, "#ffffff00", 0, 1.5, "#75453c3d");
    }
    const target = bundle.target;
    if (target >= 0 && !career.done(s)) {
      const cell = bundle.stations[target];
      c.save();
      c.setLineDash([4, 11]);
      c.lineDashOffset = -phase * 6;
      // Movement costs the sum of both axes, including a single tap across rows.
      const from = s.work.cell;
      const elbow = (cell % 5) + Math.floor(from / 5) * 5;
      const corner = bundle.stations.includes(elbow) ? (from % 5) + Math.floor(cell / 5) * 5 : elbow;
      c.beginPath();
      c.moveTo(xOf(from), yOf(from) + 10);
      c.lineTo(xOf(corner), yOf(corner) + 10);
      c.lineTo(xOf(cell), yOf(cell) + 10);
      c.lineWidth = 4;
      c.strokeStyle = "#ad3925";
      c.stroke();
      c.restore();
    }
    bundle.stations.forEach((n, id) =>
      station(
        id,
        xOf(n),
        yOf(n),
        id === target,
        (id === 3 && target === 0) || (id === 6 && target === 1),
        phase,
      ),
    );
    const event = workEvent(s, bundle);
    if (event?.open) {
      const xx = xOf(event.cell),
        yy = yOf(event.cell);
      box(xx - 44, yy - 43, 88, 86, "#eddcff", 13, 4, "#642d88");
      box(xx - 27, yy - 30, 54, 33, "#fff7de", 5, 2, "#642d88");
      line(xx - 25, yy - 27, xx, yy - 9, "#642d88", 3);
      line(xx + 25, yy - 27, xx, yy - 9, "#642d88", 3);
      text(event.card.label, xx, yy + 21, "#521f70", 21);
    }
    if (path.length) dot(xOf(path[0]), yOf(path[0]), 9, "#fff9d9", 3);
    const held = s.work.step;
    const workerX =
      x + (bundle.stations.includes(s.work.cell) && !path.length ? (s.work.cell % 5 === 4 ? -29 : 29) : 0);
    person(workerX, y + 18, "#3b599e", phase, 0, path.length ? Math.sin(phase * 7) * 4 : 0, 1.02);
    if (held && target >= 0) {
      const color = bundle.recipe[1] === 4 ? "#d76251" : "#3b89bb";
      box(workerX - 13, y - 7, 26, 19, held > 1 ? color : "#fffded", 2, 2);
      line(workerX - 7, y - 2, workerX + 6, y - 2, "#fff", 3);
    }
    if (s.work.helper && time - arrival < 500 && held === 1) {
      const p = (time - arrival) / 500;
      box(43 + (x - 50) * p, 120 + (y - 120) * p - Math.sin(p * Math.PI) * 70, 24, 18, "#fff", 3, 1.8);
    }
    if (!reduced) spark(x, y, (time - arrival) / 430);
    const print = pressJob(s);
    if (print) {
      box(0, 0, 500, 400, "#332336ae");
      box(13, 10, 474, 381, "#563c47", 17, 3);
      box(23, 20, 454, 357, "#fff2ca", 10, 3);
      box(25, 22, 135, 353, "#c3483e", 7);
      for (let i = 0; i < 9; i++) box(151, 32 + i * 40, 22, 8, "#584358", 3, 2);
      text("견본", 92, 59, "#fff9d0", 26);
      box(38, 94, 108, 108, "#ffe1a8", 9, 2);
      let prev = -1;
      for (const point of print.points) {
        const x = gridX(point) * 0.35 - 24,
          y = gridY(point) * 0.35 + 71;
        if (prev >= 0) line(gridX(prev) * 0.35 - 24, gridY(prev) * 0.35 + 71, x, y, ink, 5);
        dot(x, y, 4, ink);
        prev = point;
      }
      person(92, 318, "#f3cc67", phase, print.id, 0, 1.2);
      text(print.complete ? "서명 완료" : s.work.marks + " / " + print.points.length, 91, 350, "#fffad2", 19);
      text(print.complete ? "한정판 표지 완성!" : "점 잇기 · 터치 또는 숫자키", 327, 54, ink, 20);
      const marked = print.points.slice(0, s.work.marks);
      const shade = ["#bc4535", "#227363", "#435286", "#bc6635", "#6c5299", "#ab3e63"][print.id];
      for (let i = 1; i < marked.length; i++) {
        const a = marked[i - 1],
          b = marked[i];
        line(gridX(a), gridY(a), gridX(b), gridY(b), shade, print.complete ? 12 : 8);
      }
      for (let i = 1; i <= 9; i++) {
        const x = gridX(i),
          y = gridY(i);
        if (print.complete) {
          if (marked.includes(i)) dot(x, y, 8, shade);
          continue;
        }
        dot(x, y + 5, 32, "#b79162", 2);
        dot(x, y, 32, marked.at(-1) === i ? shade : marked.includes(i) ? "#f2ad77" : "#fffdf0", 3);
        text(String(i), x, y, marked.at(-1) === i ? "#fff" : ink, 27);
      }
      if (print.complete) for (let i = 0; i < 5; i++) text("✦", 210 + i * 59, 353, "#c68c31", 19);
    } else if (target === -1 || career.done(s)) {
      box(82, 151, 336, 76, ink, 15, 3, "#fff2ac");
      text(
        career.done(s) ? "모눈문구 · 인사 발령" : "납품 완료   +" + fee(s) + "만",
        250,
        174,
        "#ffda71",
        25,
      );
      text(
        career.done(s) ? "한 해 한 해, 고생 많았어요" : "아래에서 올해의 결정 내리기",
        250,
        204,
        "#fff9df",
        19,
      );
    }
    if (s.turn && !s.turn.started) {
      box(0, 0, 500, 400, "#261c3299");
      box(52, 128, 396, 200, "#fff1d0", 16, 4, ink);
      box(68, 143, 364, 40, ink, 6);
      text("모눈문구  ·  작업 지시서", 250, 164, "#fff5dc", 22);
      text(bundle.title, 250, 215, ink, 29);
      box(95, 250, 310, 56, "#ac3d2b", 12, 2, ink);
      text("주문서 받기  ↵", 250, 278, "#fffbed", 24);
    }
    finish();
  };
}
