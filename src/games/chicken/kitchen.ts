import type Phaser from "phaser";
import { colorAt, kitchenSteps, rush, tier, type State } from "./engine";

const columns = [83, 240, 397],
  rows = [112, 236, 358];
const ink = 0x4d2527,
  vanilla = 0xffefc8,
  chili = 0xc93d2e,
  basil = 0x17634f;
export function doneness(ms: number, helper: boolean, slow: boolean) {
  const heat = ms / (slow ? 1.55 : 1);
  const hold = helper ? 1400 : 0;
  return Math.min(1, (heat - Math.max(0, Math.min(hold, heat - 1200))) / 2400);
}
export function kitchenScene(
  scene: Phaser.Scene,
  s: State,
  load: () => void,
  finish: (heat: number, errors: number) => void,
) {
  const canvas = scene.game.canvas;
  const g = scene.add.graphics(),
    ticket = s.ticket!;
  const steps = kitchenSteps(s),
    level = tier(s),
    assistant = s.gear.includes(3);
  const slow = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const queue = rush(s, ticket).regulars;
  const guests = Math.min(queue, 3),
    customer = (s.seed + s.log.length * 7 + level) % guests;
  const from: Record<string, number> = { raw: 6, fry: 7, chili: 3, garlic: 3, stamp: 5, serve: 8 };
  const goal: Record<string, number> = { raw: 7, fry: 8, chili: 8, garlic: 8, stamp: 8, serve: customer };
  const tasks: Record<string, string> = {
    raw: "닭다리를 튀김 바구니에 담아요",
    fry: "초록 구간에 집어 상자로!",
    chili: "빨간 양념을 상자에 뿌려요",
    garlic: "마늘 조각을 상자에 올려요",
    stamp: "막차 스티커를 상자에 붙여요",
    serve: "‘여기!’ 손님에게 상자를 건네요",
  };
  const text = (x: number, y: number, size: number, color = "#fff1cb") =>
    scene.add
      .text(x, y, "", {
        fontFamily: "system-ui",
        fontSize: size + "px",
        fontStyle: "bold",
        color,
      })
      .setOrigin(0.5);
  const top = text(240, 24, 22);
  const reaction = text(240, 182, 20, "#552730");
  const buttons = [text(83, 429, 20), text(240, 429, 20), text(397, 429, 20)];
  const marker = text(columns[customer], 67, 19).setText("여기!");
  const menu = text(240, 243, 19, "#fff1ce");
  const addon = text(83, 274, 16, "#592935").setText(ticket.recipe === 1 ? "양념" : "마늘");
  const sticker = text(397, 274, 16, "#592935").setText("봉인");
  const bottom = text(240, 470, 17);
  let index = s.kitchen === "cook" ? 1 : 0,
    errors = 0,
    elapsed = 0,
    heat = 0,
    feedback = 0,
    done = false;
  let step: string = steps[index],
    carry = false,
    keyPos = 6,
    x = 0,
    y = 0;
  const keyGuide = "스페이스로 집기 → 방향키 이동 → 스페이스 놓기";
  const box = (x: number, y: number, w: number, h: number, c: number, r = 0, a = 1) =>
    g.fillStyle(c, a).fillRoundedRect(x, y, w, h, r);
  const disk = (x: number, y: number, r: number, c: number, a = 1) => g.fillStyle(c, a).fillCircle(x, y, r);
  const ox = (i: number) => columns[i % 3],
    oy = (i: number) => rows[Math.floor(i / 3)];
  function current() {
    step = steps[index];
    keyPos = from[step];
    x = ox(keyPos);
    y = oy(keyPos);
    canvas.dataset.step = step;
    canvas.dataset.from = String(from[step]);
    canvas.dataset.goal = String(goal[step]);
    canvas.setAttribute("aria-label", tasks[step] + " · " + keyGuide);
    top.setText(index + 1 + "/" + steps.length + "   " + tasks[step]);
    bottom.setText("노란 칸에서 민트색 칸으로 끌어 놓아요");
  }
  function say(value: string) {
    reaction.setText(value);
    feedback = 1200;
  }
  function pick(px: number, py: number) {
    if (done || carry) return;
    if (Math.abs(px - ox(from[step])) > 67 || Math.abs(py - oy(from[step])) > 58) {
      say("노란 테두리 안쪽을 집으세요!");
      return;
    }
    carry = true;
    x = px;
    y = py;
    canvas.dataset.holding = "true";
    bottom.setText("민트색 테두리 안에서 놓아요");
  }
  function release(px: number, py: number) {
    if (done || !carry) return;
    carry = false;
    canvas.dataset.holding = "false";
    const to = goal[step];
    if (Math.abs(px - ox(to)) > 70 || Math.abs(py - oy(to)) > 63) {
      if (
        step === "serve" &&
        Math.abs(py - rows[0]) < 60 &&
        columns.slice(0, guests).some((c) => Math.abs(px - c) < 68)
      ) {
        errors++;
        say(
          assistant && errors === 1 ? "솔이 첫 실수를 수습했어요!" : "“제 건 아직이에요.” 손 든 분을 찾아요!",
        );
      } else say("민트색 칸 한가운데 놓아 봐요!");
      current();
      return;
    }
    if (step === "raw") {
      done = true;
      load();
      return;
    }
    if (step === "serve") {
      done = true;
      canvas.dataset.step = "done";
      marker.setText("♥");
      say("“바로 이거예요! 잘 먹겠습니다.”");
      top.setText("첫 상자 전달 완료!");
      bottom.setText("나머지 주문을 정리해요");
      scene.time.delayedCall(520, () => finish(heat, errors));
      return;
    }
    if (step === "fry") {
      say(
        colorAt(heat) === "gold"
          ? "바삭! 오늘은 마리당 팁 천 원!"
          : colorAt(heat) === "dark"
            ? "앗, 색이 진해요! 다음엔 한 박자 빨리"
            : "조금 빨랐어요. 내일은 한 박자 뒤에!",
      );
    } else if (step !== "raw")
      say(step === "stamp" ? "막차 포장 완료!" : step === "chili" ? "매콤한 향이 솔솔!" : "마늘 토핑 듬뿍!");
    index++;
    current();
  }
  scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => pick(p.x, p.y));
  scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (carry) {
      x = p.x;
      y = p.y;
    }
  });
  scene.input.on("pointerup", (p: Phaser.Input.Pointer) => release(p.x, p.y));
  scene.input.on("pointerupoutside", () => release(-1, -1));
  const keys = (e: KeyboardEvent) => {
    if (
      done ||
      !["Space", "Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Escape"].includes(e.code)
    )
      return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.code === "Space" || e.code === "Enter") {
      if (carry) release(x, y);
      else pick(x, y);
    } else if (e.code === "Escape") release(-100, -100);
    else if (carry) {
      if (e.code === "ArrowLeft" && keyPos % 3 > 0) keyPos--;
      if (e.code === "ArrowRight" && keyPos % 3 < 2) keyPos++;
      if (e.code === "ArrowDown" && keyPos < 6) keyPos += 3;
      if (e.code === "ArrowUp" && keyPos >= 3) keyPos -= 3;
      x = ox(keyPos);
      y = oy(keyPos);
      bottom.setText("스페이스로 놓기 · Esc로 돌려놓기");
    } else say("스페이스로 먼저 집어요!");
  };
  canvas.addEventListener("keydown", keys);
  scene.events.once("shutdown", () => canvas.removeEventListener("keydown", keys));
  current();
  buttons[0].setText("재료");
  buttons[1].setText("튀김솥");
  buttons[2].setText("포장 상자");
  function guest(id: number, px: number, py: number, active: boolean, help = false) {
    const shade = [0x663739, 0x392835, 0x814832, 0x523331][id % 4];
    const shirt = [0xab4853, 0x277268, 0x684b8b, 0x335a9e][id % 4];
    box(px - 38, py + 10, 76, 39, help ? vanilla : shirt, 18);
    if (active) {
      box(px + 28, py - 7, 16, 42, shirt, 8);
      disk(px + 36, py - 8, 10, 0xfab87a);
    }
    box(px - 32, py - 32, 64, 60, shade, 22);
    box(px - 27, py - 20, 54, 46, 0xffc48c, 20);
    for (const x of [-18, -6, 6, 18]) disk(px + x, py - 20, 11, shade);
    for (const dx of [-11, 11]) {
      if (done && active) g.lineStyle(3, ink).strokeCircle(px + dx, py + 4, 4);
      else box(px + dx - 2, py - 2, 5, 9, ink, 3);
      disk(px + dx * 1.6, py + 10, 4, 0xf18169);
      if (id % 4 === 2) g.lineStyle(2, ink).strokeCircle(px + dx, py + 2, 10);
    }
    if (active && heat > 0.65 && !done) box(px - 5, py + 14, 10, 3, ink, 2);
    else
      g.lineStyle(3, ink)
        .beginPath()
        .arc(px, py + 9, 7, 0.15 * Math.PI, 0.85 * Math.PI)
        .strokePath();
    if (help) {
      box(px - 29, py - 37, 58, 19, 0xfffcf1, 8);
      disk(px, py - 34, 15, 0xfefbf4);
    } else if (id % 4 === 0) box(px - 34, py - 27, 68, 10, 0xffdd78, 4);
  }
  function leg(px: number, py: number, raw = false) {
    box(px + 7, py - 32, 14, 34, ink, 7);
    box(px + 10, py - 32, 8, 34, vanilla, 4);
    disk(px + 12, py - 32, 8, vanilla);
    disk(px + 21, py - 27, 7, vanilla);
    const shade = raw ? 0xffbd91 : heat < 0.35 ? 0xf8ca68 : heat <= 0.65 ? 0xf9961f : 0x994119;
    for (const [dx, dy, r] of [
      [-13, 10, 23],
      [5, 0, 21],
      [-1, 19, 16],
    ])
      disk(px + dx, py + dy, r + 4, ink);
    for (const [dx, dy, r] of [
      [-13, 10, 23],
      [5, 0, 21],
      [-1, 19, 16],
    ])
      disk(px + dx, py + dy, r, shade);
    for (const [dx, dy] of [
      [-16, 0],
      [7, -8],
      [-12, 17],
      [7, 12],
    ])
      disk(px + dx, py + dy, 4, 0xffecaf);
  }
  function carton(px: number, py: number, packed: boolean) {
    box(px - 52, py - 37, 104, 82, ink, 10);
    box(px - 49, py - 34, 98, 76, 0xffce91, 8);
    box(px - 40, py - 27, 80, 58, 0xc88549, 7);
    if (packed) {
      box(px - 48, py - 34, 96, 66, 0xfff2c7, 7);
      box(px - 48, py + 8, 96, 18, chili);
      disk(px, py - 9, 19, chili);
      disk(px + 4, py - 8, 11, vanilla);
      disk(px + 6, py - 10, 3, ink);
      if (level === 2) disk(px + 33, py - 22, 12, basil);
    }
  }
  function garnish(type: string, px: number, py: number) {
    if (type === "garlic") {
      for (const i of [-1, 1, 0]) {
        disk(px + 18 * i, py, 16, 0xffefba);
        box(px + 18 * i - 5, py - 24, 10, 26, 0xffefba, 5);
      }
    } else if (type === "chili") {
      box(px - 17, py - 14, 34, 40, chili, 9);
      box(px - 7, py - 29, 14, 20, chili, 4);
      box(px - 16, py - 5, 32, 15, vanilla, 4);
    } else {
      disk(px, py, 25, basil);
      disk(px, py, 16, 0xffe48f);
      disk(px, py, 9, basil);
    }
  }
  return (ms: number, dt: number) => {
    if (step === "fry" && !carry) {
      elapsed += dt;
      heat = doneness(elapsed, assistant, slow);
    }
    const gold = colorAt(heat) === "gold";
    if (canvas.dataset.color !== colorAt(heat)) canvas.dataset.color = colorAt(heat);
    feedback -= dt;
    if (feedback <= 0 && !done)
      reaction.setText(
        step === "fry"
          ? gold
            ? "노릇해요! 지금 집어요!"
            : heat < 0.35
              ? "보글보글… 조금 더!"
              : "진해졌어요. 얼른 건져요!"
          : step === "serve"
            ? "“제 상자 여기로 부탁해요!”"
            : assistant
              ? "솔이 온도를 살피고 있어요"
              : "첫 상자 맛이 오늘 장사를 결정해요",
      );
    const bounce = slow ? 0 : Math.sin(ms / 220) * 3;
    g.clear();
    box(0, 0, 480, 490, [0x753340, 0x285060, 0x3c2a57][level]);
    for (let i = 0; i < 14; i++) {
      box(i * 36, 50, 27, 100, 0x241f34, 2, 0.5);
      disk(i * 36 + 12, 84, 6, 0xffca6f, 0.6);
    }
    for (let i = 0; i < Math.min(10, Math.max(0, queue - 3)); i++) {
      const px = 24 + i * 48;
      disk(px, 128 + Math.sin(i) * 12, 19, 0x321e32);
      disk(px, 136 + Math.sin(i) * 12, 14, 0xd38c65);
    }
    for (let i = 0; i < guests; i++)
      guest((s.seed + s.log.length + i) % 4, columns[i], 117 + (i === customer ? bounce : 0), i === customer);
    for (let i = 0; i < 12; i++) box(i * 40, 42, 40, 22, i % 2 ? vanilla : chili, 8);
    box(0, 0, 480, 45, ink);
    box(columns[customer] - 37, 51 + bounce, 74, 30, basil, 12);
    marker.setY(66 + bounce);
    box(0, 162, 480, 286, 0xd79054);
    for (let i = 0; i < 7; i++) box(0, 163 + i * 42, 480, 3, 0xa55232, 1, 0.45);
    box(0, 162, 480, 40, 0xffe0a0);
    box(145, 216, 190, 52, ink, 9);
    if (step === "fry") {
      menu.setText("");
      box(155, 231, 170, 19, 0xf4c280, 6);
      box(215, 231, 51, 19, 0x40ce9c);
      // Bracket the valid interval with shape markers even without colour.
      for (const edge of [0.35, 0.65]) {
        disk(155 + 170 * edge, 225, 4, vanilla);
        disk(155 + 170 * edge, 256, 4, vanilla);
      }
      box(152 + heat * 170, 223, 6, 35, 0xffffff, 3);
    } else menu.setText("대기 " + queue + "명 · " + ticket.batch + "마리");
    addon.setVisible(!!ticket.recipe && index < 3);
    sticker.setVisible(level === 2 && step !== "serve");
    if (assistant && !ticket.recipe) guest(1, 83, 241, false, true);
    if (ticket.recipe && index < 3 && !(carry && step === steps[2]))
      garnish(ticket.recipe === 1 ? "chili" : "garlic", 83, 234);
    if (level === 2 && step !== "serve" && !(carry && step === "stamp")) garnish("stamp", 397, 234);
    box(25, 315, 116, 88, ink, 15);
    box(28, 318, 110, 82, vanilla, 14);
    if (step === "raw" && !carry) leg(83, 358, true);
    box(173, 331, 134, 77, ink, 24);
    box(179, 336, 122, 66, 0x663c3d, 21);
    g.fillStyle(ink).fillEllipse(240, 336, 140, 71);
    g.fillStyle(0xffb631).fillEllipse(240, 336, 130, 59);
    if (step === "fry" && !carry) leg(240, 334 + bounce);
    if (step === "fry")
      for (let i = 0; i < 20; i++)
        disk(
          240 + Math.sin(i * 3.9) * 48,
          352 - ((i * 17 + (slow ? 0 : ms / 19)) % 45),
          3 + (i % 4),
          0xfffabb,
          0.8,
        );
    if (step !== "serve" || (!carry && !done)) {
      carton(397, 358, step === "serve");
      if (index >= 2 && step !== "serve") leg(397, 358);
    }
    box(0, 411, 480, 78, ink);
    if (!done) {
      const src = from[step],
        dst = goal[step];
      if (!carry) g.lineStyle(5, 0xffffad).strokeRoundedRect(ox(src) - 66, oy(src) - 54, 132, 108, 16);
      const size = 61 + bounce;
      // Keep the guest's speech bubble above the drop target.
      const targetTop = step === "serve" ? 86 : oy(dst) - 49;
      g.lineStyle(4, 0x78ffd3).strokeRoundedRect(
        ox(dst) - size,
        targetTop,
        size * 2,
        step === "serve" ? 73 : 98,
        16,
      );
      const gx = ox(dst) - size + 10,
        gy = targetTop + 10;
      disk(gx, gy, 15, 0x12483c);
      g.lineStyle(4, vanilla)
        .lineBetween(gx - 6, gy - 6, gx + 5, gy + 5)
        .lineBetween(gx - 4, gy + 5, gx + 5, gy + 5)
        .lineBetween(gx + 5, gy - 4, gx + 5, gy + 5);
      if (carry) {
        disk(x, y + 17, 43, 0x45192a, 0.19);
        if (step === "serve") carton(x, y, true);
        else if (step === "raw" || step === "fry") leg(x, y, step === "raw");
        else garnish(step, x, y);
      }
    } else
      for (let i = 0; i < 18; i++)
        disk(columns[customer] + Math.sin(i * 31) * 66, 105 + Math.cos(i * 31) * 52, 4, 0xffdf70);
  };
}
