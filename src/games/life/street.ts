import type Phaser from "phaser";
import type { StageProps } from "../PhaserStage";
import {
  moveOne,
  nearest,
  walker,
  walkStatus,
  px,
  py,
  doorLetters,
  signboards,
  type Plan,
  type Tile,
  type StepReport,
} from "./walk";
type Setting = {
  plan: Plan;
  locked: boolean[];
  people: number;
  town: number;
  owned: boolean;
  mentor: boolean;
  begin: () => void;
  initial?: StepReport;
  revealed?: boolean;
  report: (m: StepReport) => void;
};
const ink = 0x283850;
export function streetScene(opt: Setting): StageProps["create"] {
  return (scene, P) => {
    const { plan: p, report } = opt,
      step = p.step,
      hero = opt.initial ? { ...opt.initial } : walker(),
      canvas = scene.game.canvas;
    const dusk = step > 7 || step === 1,
      summer = step > 2 && step < 7;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bg = scene.add.graphics();
    const fx = scene.add.graphics().setDepth(2);
    const player = scene.add.graphics().setDepth(4);
    const tones = [0xc95b40, 0x318677, 0x535f91, 0xbf5669, 0x85613c];
    const square = (x: number, y: number, w: number, h: number, c: number) =>
      bg.fillStyle(c).fillRect(x, y, w, h);
    const dot = (x: number, y: number, r: number, c: number) => bg.fillStyle(c).fillCircle(x, y, r);
    square(0, 0, 480, 360, dusk ? 0x77759b : summer ? 0x77c1dd : 0x91dbcf);
    dot(dusk ? 110 : 365, 32, 22, 0xffdfa1);
    for (let i = 0; i < 9; i++) {
      const x = i * 61,
        y = 32 + ((i * 17) % 26);
      dot(x, y, 24, dusk ? 0x51517c : 0x61aca6);
      dot(x + 19, y, 12, 0xffedbf);
      if (opt.town === 2 || summer) {
        square(x - 15, y - 14, 33, 68, dusk ? 0x4d476b : 0x579098);
        for (let k = 0; k < 3; k++) square(x - 9 + k * 8, y - 6, 5, 7, 0xffcf84);
      }
    }
    square(0, 66, 480, 294, dusk ? 0x878977 : step === 2 ? 0xd2eee5 : 0x9ebf70);
    square(0, 101, 480, 100, dusk ? 0xc29779 : 0xf3d8a2);
    square(0, 274, 480, 86, dusk ? 0xd5ac8f : 0xffdfac);
    for (let i = 0; i < 122; i++) {
      const x = (i * 37) % 480,
        y = 106 + ((i * 53) % 250);
      square(x, y, 3 + (i % 6), 3, i % 2 ? 0xe5bb85 : 0xffefcd);
    }
    function tree(x: number, y: number) {
      square(x - 4, y - 24, 8, 30, 0x805842);
      dot(x, y - 28, 21, 0x367456);
      dot(x - 6, y - 37, 15, step > 9 ? 0xe78653 : 0x67a74f);
      dot(x + 6, y - 43, 9, step > 9 ? 0xf3b45d : 0xa8c958);
    }
    for (const x of [10, 468]) {
      tree(x, 188);
      tree(x - 3, 352);
    }
    if (step === 0) for (const x of [153, 323]) tree(x, 94);
    const text = (x: number, y: number, label: string, c = "#fff5c6", size = 22) =>
      scene.add
        .text(x, y, label, { fontFamily: "sans-serif", fontStyle: "bold", fontSize: size + "px", color: c })
        .setOrigin(0.5)
        .setDepth(3);
    const signs = signboards(step, opt.owned);
    let revealed = !!opt.revealed;
    const marker = p.event ? text(px(p.star), 238, "★", "#fff6a7", 34).setVisible(revealed) : null;
    for (const [i, d] of p.doors.entries()) {
      const x = px(d.x),
        c = opt.locked[i] ? 0x746f69 : tones[(step + i) % 5],
        w = p.doors.length === 5 ? 78 : 86;
      square(x - w / 2, 45, w, 56, ink);
      square(x - w / 2 + 3, 51, w - 6, 47, 0xffde9e);
      square(x - 15, 65, 30, 36, ink);
      square(x - 11, 67, 22, 34, dusk ? 0xffd06d : 0x8f6044);
      for (const h of [-1, 1]) {
        square(x + h * 26 - 6, 72, 12, 17, ink);
        square(x + h * 26 - 5, 74, 10, 13, dusk ? 0xfdaf66 : 0x75b9c4);
      }
      if (step === 0 || step === 1 || step === 12) {
        // Harbour, market and a ridge of tiled roofs return on the last day.
        const home = step === 0 ? i : opt.town;
        if (home === 0) {
          square(x + 24, 11, 11, 28, 0xffefcf);
          square(x + 24, 24, 11, 7, 0xc85140);
          square(x + 21, 9, 17, 5, ink);
          square(x + 25, 3, 9, 6, 0xffbf62);
        } else if (home === 1) {
          for (let n = 0; n < 6; n++) square(x - 33 + 11 * n, 26, 11, 12, n % 2 ? 0xffdb83 : 0xe35b46);
        } else {
          bg.fillStyle(ink).fillTriangle(x - 42, 37, x, 12, x + 42, 37);
          square(x - 46, 32, 92, 5, ink);
          square(x - 46, 28, 6, 5, ink);
          square(x + 40, 28, 6, 5, ink);
        }
      }
      if (step === 2) {
        square(x - 23, 18, 46, 25, 0xb4674e);
        square(x - 25, 15, 50, 7, 0xfffbee);
        for (let z = -1; z < 2; z++) square(x + z * 14 - 4, 25, 8, 8, 0x92c1c8);
      }
      if (summer) {
        for (let z = -1; z < 2; z++) {
          const roof = 8 + (((z + i + step) * 17) % 24);
          square(x - 13 + z * 26, roof, 25, 42 - roof, tones[(i + step + z) % 5]);
          for (let f = 0; f < 3; f++) square(x - 9 + z * 26 + f * 6, roof + 5, 4, 5, 0xffffb8);
        }
      }
      if (step >= 6 && step < 12) {
        bg.fillStyle(ink).fillTriangle(x - 41, 40, x, 9, x + 41, 40);
        dot(x, 25, 11, 0xffe2a7);
        square(x - 1, 17, 2, 9, ink);
        square(x - 1, 24, 7, 2, ink);
      }
      square(x - w / 2 - 2, 39, w + 4, 22, c);
      for (let j = 0; j < 7; j++) {
        const ax = x - w / 2 + ((j + 0.5) * w) / 7;
        dot(ax, 60, w / 14, j % 2 ? 0xfff0cc : c);
      }
      dot(x, 48, 19, ink);
      dot(x, 48, 16, c);
      text(x, 48, doorLetters[i]);
      square(x - 32, 102, 64, 24, ink);
      text(x, 114, signs[i], "#fff8da", 18);
      if (opt.locked[i]) {
        square(x - 9, 80, 18, 12, ink);
        square(x - 5, 74, 10, 8, ink);
        square(x - 3, 76, 6, 5, 0xffcf95);
      }
      if (opt.owned && i === 2) {
        square(x + 22, 12, 3, 28, ink);
        bg.fillStyle(0xffdc64).fillTriangle(x + 23, 12, x + 43, 18, x + 23, 24);
      }
    }
    square(0, 203, 480, 70, p.rails ? 0x745352 : 0x328398);
    square(0, 209, 480, 57, p.rails ? 0x4f4651 : 0x54b4bf);
    for (let x = 0; x < 480; x += 16) {
      if (p.rails) square(x, 211, 7, 56, 0x976758);
      else square(x, 219 + (x % 33), 10, 3, 0xa7e7cf);
    }
    if (p.rails) for (const y of [220, 254]) square(0, y, 480, 4, 0xc2c9ba);
    const bridges = p.shortcuts ? [p.bridge, p.alternate] : [p.bridge];
    bridges.forEach((c) => {
      const x = px(c);
      square(x - 29, 193, 58, 90, 0x673d37);
      for (let j = 0; j < 10; j++) square(x - 26, 196 + j * 8.5, 52, 7, j % 2 ? 0xf7bf6c : 0xe5a859);
      for (const side of [-26, 26]) for (const h of [190, 264]) square(x + side - 4, h, 8, 16, 0x5e4137);
    });
    // Fish boats, workplace utility lines, school pennants and the late-night festival.
    if (!p.rails && step < 3) {
      const x = p.bridge < 4 ? 362 : 80;
      bg.fillStyle(0x893e37)
        .fillTriangle(x - 41, 250, x + 40, 250, x + 19, 265)
        .fillRect(x - 18, 250, 39, 14);
      square(x - 3, 199, 4, 54, ink);
      bg.fillStyle(0xfff4cf)
        .fillTriangle(x - 5, 203, x - 32, 245, x - 5, 245)
        .fillStyle(0xe9583e)
        .fillTriangle(x + 3, 208, x + 25, 245, x + 3, 245);
    }
    if (step === 2 || step >= 9) {
      for (let j = 0; j < 16; j++) {
        const x = j * 32,
          y = 4 + Math.sin(x * 0.022) * 6;
        bg.lineStyle(1.6, ink).lineBetween(x, y, x + 32, 4 + Math.sin((x + 32) * 0.022) * 6);
        if (step === 2) bg.fillStyle(tones[j % 5]).fillTriangle(x, y, x + 18, y, x + 8, y + 15);
        else {
          dot(x, y + 5, 6, 0xdf6446);
          dot(x, y + 4, 4, 0xffdc81);
        }
      }
    }
    if (summer) {
      square(21, 47, 4, 123, ink);
      square(453, 47, 4, 123, ink);
      for (let i = 0; i < 3; i++) bg.lineStyle(1.4, ink).lineBetween(0, 3 + i * 5, 480, 11 + i * 5);
    }
    if (step === 7 || step === 8)
      for (let x = 0; x < 9; x++) {
        if (p.doors.some((d) => d.x === x)) continue;
        square(px(x) - 7, 130, 14, 4, 0x996349);
        square(px(x) - 1, 115, 3, 15, ink);
        dot(px(x), 111, 6, 0xffe58b);
      }
    const actor = (
      g: Phaser.GameObjects.Graphics,
      x: number,
      y: number,
      c: number,
      main: boolean,
      stride = 0,
    ) => {
      const k = main && step < 2 ? 0.86 : main ? 1.12 : 0.84;
      g.fillStyle(0x25344b, 0.25).fillEllipse(x, y + 2, 37 * k, 12 * k);
      const rect = (xx: number, yy: number, w: number, h: number, color: number) =>
        g.fillStyle(color).fillRect(x + xx * k, y + yy * k, w * k, h * k);
      const round = (xx: number, yy: number, r: number, color: number) =>
        g.fillStyle(color).fillCircle(x + xx * k, y + yy * k, r * k);
      rect(-11, -11, 9, 12 + stride, ink);
      rect(2, -11, 9, 12 - stride, ink);
      rect(-13, -27, 26, 18, ink);
      rect(-11, -26, 22, 15, c);
      rect(-16, -22, 5, 10, 0xffc187);
      rect(11, -22, 5, 10, 0xffc187);
      round(0, -36, 17, ink);
      round(0, -35, 15, 0xffce98);
      rect(-13, -46, 26, 8, main && step > 9 ? 0xaaa9b3 : 0x52363a);
      rect(-7, -36, 3, 5, ink);
      rect(5, -36, 3, 5, ink);
      rect(-3, -28, 6, 2, 0xaf5540);
      if (!main) {
        if (c === tones[1]) {
          rect(-15, -50, 30, 7, 0xffd44e);
          round(0, -51, 7, 0xffe076);
        }
        if (c === tones[2]) {
          rect(-13, -38, 11, 7, ink);
          rect(1, -38, 11, 7, ink);
          rect(-10, -37, 6, 4, 0x91c4d4);
          rect(4, -37, 6, 4, 0x91c4d4);
        }
        if (c === tones[3]) {
          round(-13, -43, 7, 0x954a37);
          round(13, -43, 7, 0x954a37);
        }
        if (c === tones[4]) {
          rect(-14, -28, 27, 5, 0xff7646);
          rect(4, -24, 5, 13, 0xff7646);
        }
      }
      if (main) {
        round(0, -47, 13, 0xcd342c);
        rect(-16, -48, 32, 6, 0xde4437);
        rect(-9, -53, 8, 4, 0xffb64b);
        rect(-8, -19, 17, 8, 0x86533f);
        rect(-5, -19, 10, 3, 0xe59a50);
        if (hero.carrying && !hero.given) {
          rect(6, -27, 16, 16, 0xa75532);
          rect(7, -26, 14, 13, 0xffd762);
          rect(12, -26, 3, 13, 0xe28539);
        }
      }
    };
    let goal: Tile | null = null,
      clock = 0,
      speed = 0,
      pathX = px(hero.x),
      pathY = py(hero.y),
      train = false;
    function go(t: Tile) {
      if (t.x === hero.x && t.y === hero.y) return;
      revealed = true;
      marker?.setVisible(true);
      opt.begin();
      goal = t;
      speed = 0;
      hero.blocked = "";
      report(walkStatus(hero));
    }
    const point = (v: Phaser.Input.Pointer) => {
      const t = nearest(v.x, v.y);
      if (v.y < 116) {
        const door = p.doors.find((d) => Math.abs(px(d.x) - v.x) <= 44);
        if (door) t.x = door.x;
      }
      if (p.need && !hero.carrying && Math.abs(v.x - px(p.pickup.x)) < 32 && v.y > 280)
        Object.assign(t, p.pickup);
      if (
        p.relay &&
        hero.carrying &&
        !hero.given &&
        Math.abs(v.x - px(p.friend.x)) < 31 &&
        v.y > 122 &&
        v.y < 211
      )
        Object.assign(t, p.friend);
      if (!hero.letter && Math.abs(v.x - px(p.letter.x)) < 30 && v.y >= 120 && v.y <= 172)
        Object.assign(t, p.letter);
      go(t);
    };
    scene.input.on("pointerdown", point);
    scene.input.on("pointermove", (v: Phaser.Input.Pointer) => {
      if (v.isDown) point(v);
    });
    const keys: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      KeyW: [0, -1],
      KeyS: [0, 1],
      KeyA: [-1, 0],
      KeyD: [1, 0],
    };
    const key = (e: KeyboardEvent) => {
      const d = keys[e.code];
      if (!d) return;
      e.preventDefault();
      go({ x: hero.x + d[0], y: hero.y + d[1] });
    };
    canvas.addEventListener("keydown", key);
    scene.events.once(P.Scenes.Events.SHUTDOWN, () => canvas.removeEventListener("keydown", key));
    return (time, dt) => {
      clock += dt;
      speed -= dt;
      const tx = clock % 3600;
      train = p.rails && tx < 950;
      if (goal && speed <= 0) {
        speed = p.stride;
        if (!moveOne(hero, p, goal, train) && !hero.blocked.startsWith("기차")) goal = null;
        if (goal?.x === hero.x && goal.y === hero.y) goal = null;
        report(walkStatus(hero));
      }
      const k = still ? 1 : Math.min(1, dt / 41);
      pathX += (px(hero.x) - pathX) * k;
      pathY += (py(hero.y) - pathY) * k;
      fx.clear();
      player.clear();
      const bob = still ? 0 : Math.sin(time / 244) * 3;
      if (step === 2 || step > 8) {
        for (let i = 0; i < 28; i++) {
          const x = (i * 59 + (still ? 0 : time * 0.02)) % 480,
            y = (i * 31 + (still ? 0 : time * 0.05)) % 360;
          fx.fillStyle(step === 2 ? 0xffffff : 0xffde9f, 0.75).fillCircle(x, y, 1 + (i % 3));
        }
      }
      if (!p.rails) {
        for (let i = 0; i < 15; i++) {
          const x = ((31 * i + (still ? 0 : time * 0.04)) % 490) - 10;
          if (!bridges.some((v) => Math.abs(px(v) - x) < 42))
            fx.fillStyle(0xc6f9e6, 0.7).fillRect(x, 213 + ((i * 7) % 52), 6 + (i % 8), 2);
        }
      }
      if (train) {
        const x = (tx / 950) * 815 - 320;
        for (let j = 0; j < 3; j++) {
          const xx = x + j * 102;
          fx.fillStyle(ink)
            .fillRoundedRect(xx, 197, 101, 59, 9)
            .fillStyle(0xffefe0)
            .fillRoundedRect(xx + 2, 200, 97, 49, 7);
          fx.fillStyle(0xdb523c).fillRect(xx + 2, 234, 97, 8);
          for (let b = 0; b < 4; b++) fx.fillStyle(0x507996).fillRoundedRect(xx + 7 + b * 23, 206, 16, 21, 3);
        }
      }
      if (marker && revealed) {
        const x = px(p.star);
        fx.fillStyle(0x223955)
          .fillRoundedRect(x - 22, 192, 44, 94, 7)
          .fillStyle(0x8bdeca)
          .fillRoundedRect(x - 18, 194, 36, 90, 6);
        for (const y of [202, 210, 265, 273]) {
          fx.lineStyle(3, 0x286779).lineBetween(x - 13, y, x + 13, y);
        }
        fx.fillStyle(0x235460).fillCircle(x, 238, 21);
        marker
          .setY(238 + bob)
          .setText(hero.crossing === "star" ? "✓" : "★")
          .setColor(hero.crossing === "ordinary" ? "#85aaaa" : "#fff6a7");
      }
      bridges.forEach((b) => {
        const x = px(b),
          y = 237 + bob;
        fx.fillStyle(ink, 0.9)
          .fillCircle(x, y, 20)
          .fillStyle(train ? 0xff6454 : 0xffdb5b);
        if (train) fx.fillRect(x - 10, y - 3, 20, 6);
        else fx.fillTriangle(x, y - 14, x - 13, y + 4, x + 13, y + 4).fillRect(x - 5, y + 2, 10, 10);
      });
      if (!hero.letter) {
        const x = px(p.letter.x),
          y = py(p.letter.y) + bob;
        fx.fillStyle(0xa8355e)
          .fillRoundedRect(x - 18, y - 13, 36, 26, 4)
          .fillStyle(0xff9eab)
          .fillRect(x - 15, y - 10, 30, 20)
          .fillStyle(0xffeded)
          .fillTriangle(x - 15, y - 10, x, y + 3, x + 15, y - 10);
      }
      if (p.need && !hero.carrying) {
        const x = px(p.pickup.x),
          y = py(p.pickup.y) - 15 + bob;
        fx.fillStyle(0x8b492a)
          .fillRoundedRect(x - 20, y - 18, 40, 36, 4)
          .fillStyle(0xffcf34)
          .fillRect(x - 17, y - 15, 34, 30)
          .fillStyle(0xe66526)
          .fillRect(x - 4, y - 15, 8, 30)
          .fillRect(x - 17, y - 7, 34, 5);
      }
      if (p.relay && hero.carrying && !hero.given) {
        const x = px(p.friend.x),
          y = py(p.friend.y);
        actor(fx, x, y, 0x9788cb, false);
        fx.fillStyle(ink).fillRect(x + 16, y - 68, 3, 56);
        for (let z = 0; z < 8; z++)
          fx.fillStyle([0, 2, 5, 7].includes(z) ? ink : 0xffffff).fillRect(
            x + 18 + (z % 4) * 6,
            y - 68 + Math.floor(z / 4) * 8,
            6,
            8,
          );
      }
      if (hero.gate >= 0)
        fx.lineStyle(5, opt.locked[hero.gate] ? 0xff9989 : 0xffec7b).strokeCircle(px(hero.x), 48, 22 + bob);
      if (goal) fx.lineStyle(3, ink, 0.55).strokeEllipse(px(goal.x), py(goal.y), 38, 15);
      for (let j = 0; j < Math.min(4, opt.people); j++) {
        const dx = (j % 2 ? -1 : 1) * (30 + 26 * Math.floor(j / 2));
        actor(
          fx,
          Math.min(463, Math.max(17, pathX + dx)),
          pathY + 13 + (j % 2) * 6,
          tones[(j + 1) % 5],
          false,
          goal ? bob : 0,
        );
      }
      actor(player, pathX, pathY, 0xffae34, true, goal ? bob : 0);
      if (opt.mentor) player.fillStyle(0xffec96).fillCircle(pathX + 10, pathY - 18, 4);
    };
  };
}
