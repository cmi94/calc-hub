import type Phaser from "phaser";
import { packingList, sides, type State } from "./engine";

// Each item is committed independently so a half-packed order survives a reload.
export function packingScene(scene: Phaser.Scene, read: () => { s: State; submit: (item: number) => void }) {
  const g = scene.add.graphics(),
    canvas = scene.game.canvas;
  const first = read().s,
    group = first.pack!.route === "club";
  const items = packingList(first, first.pack!.route);
  const ink = 0x46272d,
    cream = 0xfff1c8;
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const box = (x: number, y: number, w: number, h: number, c: number, r = 6) =>
    g.fillStyle(c).fillRoundedRect(x, y, w, h, r);
  const circle = (x: number, y: number, r: number, c: number) => g.fillStyle(c).fillCircle(x, y, r);
  const text = (x: number, y: number, size: number) =>
    scene.add
      .text(x, y, "", { fontFamily: "system-ui", fontStyle: "bold", fontSize: size + "px", color: "#fff2cc" })
      .setOrigin(0.5);
  const line = text(240, 24, 23),
    note = text(240, 224, 19);
  sides.forEach((name, i) => text(80 + i * 160, 352, 20).setText(i + 1 + "  " + name));
  let selected = -1,
    x = 0,
    y = 0,
    last = "",
    keyMode = false,
    flash = 0,
    message = "";
  const tx = (i: number) => 80 + i * 160;
  function choose(i: number, key: boolean) {
    selected = i;
    keyMode = key;
    x = tx(i);
    y = 293;
  }
  function submit() {
    if (selected < 0) return;
    const { s, submit } = read();
    if (!s.pack) return;
    const right = items[s.pack.step] === selected;
    flash = 900;
    message = right ? "쏙! 다음 것도 부탁해요." : "“이건 빼 주세요!” 위에 적힌 걸 담아요.";
    submit(selected);
    selected = -1;
  }
  scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
    if (p.y < 248) return;
    choose(Math.max(0, Math.min(2, Math.floor(p.x / 160))), false);
  });
  scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (selected >= 0 && !keyMode && p.isDown) {
      x = p.x;
      y = p.y;
    }
  });
  scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
    if (p.y > 70 && p.y < 210 && p.x > 91 && p.x < 389) submit();
    else selected = -1;
  });
  scene.input.on("pointerupoutside", () => {
    selected = -1;
  });
  function key(e: KeyboardEvent) {
    if (!["1", "2", "3", "Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.key === "Escape") selected = -1;
    else if (e.key === "Enter" || e.key === " ") submit();
    else choose(Number(e.key) - 1, true);
  }
  canvas.addEventListener("keydown", key);
  scene.events.once("shutdown", () => canvas.removeEventListener("keydown", key));
  function drawFood(id: number, x: number, y: number) {
    if (id === 0) {
      box(x - 36, y - 22, 72, 48, ink, 10);
      box(x - 32, y - 18, 64, 38, 0xfacd83, 8);
      for (let i = 0; i < 6; i++)
        box(x - 27 + (i % 3) * 19, y - 15 + Math.floor(i / 3) * 17, 15, 15, 0xffffed, 3);
    } else if (id === 1) {
      box(x - 20, y - 32, 40, 65, ink, 10);
      box(x - 17, y - 29, 34, 59, 0xafdbde, 8);
      box(x - 17, y - 23, 34, 46, 0x148896, 5);
      circle(x, y, 12, cream);
      circle(x + 5, y - 5, 4, 0xe79e48);
    } else {
      box(x - 21, y - 20, 42, 50, ink, 8);
      box(x - 16, y - 16, 32, 42, 0xe64730, 6);
      box(x - 12, y - 33, 24, 16, 0xffc262);
      box(x - 15, y - 6, 30, 15, cream);
    }
  }
  return (time: number, dt: number) => {
    const pack = read().s.pack;
    if (!pack) return;
    const step = pack.step,
      goal = items[step];
    const identity = step + "-" + pack.errors;
    if (last !== identity) {
      line.setText(step + 1 + " / " + items.length + "   " + sides[goal] + " · 상자에 담아요");
      canvas.dataset.step = identity;
      canvas.dataset.item = String(goal);
      canvas.setAttribute("aria-label", line.text + " · 1 치킨무, 2 탄산, 3 소스 · Enter로 담기");
      last = identity;
    }
    flash -= dt;
    note.setText(
      flash > 0
        ? message
        : selected < 0
          ? "아래 물건을 가운데 상자에 끌어 놓아요"
          : keyMode
            ? sides[selected] + " 선택 · Enter로 담기"
            : "상자 안에서 손을 떼세요",
    );
    const bob = still ? 0 : Math.sin(time / 180) * 3;
    g.clear();
    box(0, 0, 480, 378, group ? 0x74314a : 0x145167, 0);
    for (let i = 0; i < 9; i++) {
      const a = 4 + 56 * i;
      box(a, 50, 47, 136, 0x392a43);
      for (let j = 0; j < 3; j++) box(a + 8, 58 + 35 * j, 30, 19, j === 1 ? 0xffc252 : 0xcf6044);
    }
    box(0, 151, 480, 96, 0xe9a367);
    for (const a of [51, 429]) {
      const py = 122 + bob;
      box(a - 34, py + 8, 68, 58, group ? 0xe75145 : 0x238c90, 15);
      circle(a, py - 12, 37, ink);
      circle(a, py - 7, 30, 0xffbe85);
      box(a - 34, py - 34, 68, 18, group ? ink : 0x2fa9c0, 9);
      for (const k of [-1, 1]) {
        circle(a + 11 * k, py - 4, 4, ink);
        circle(a + 20 * k, py + 4, 4, 0xf8775a);
      }
      box(a - 6, py + 7, 12, 5, ink, 3);
    }
    box(98, 66, 284, 132, ink, 12);
    box(104, 72, 272, 118, 0xf5c98b, 10);
    box(115, 83, 250, 95, 0xbb6b3b, 9);
    const w = 250 / items.length;
    for (let i = 0; i < items.length; i++) {
      const a = 115 + w * (i + 0.5);
      if (i < step) drawFood(items[i], a, 131);
      else
        g.lineStyle(i === step ? 5 : 2, i === step ? 0x84f5c4 : 0xeab285).strokeRoundedRect(
          a - w / 2 + 2,
          93,
          w - 4,
          74,
          7,
        );
    }
    box(0, 202, 480, 42, ink, 0);
    for (let i = 0; i < 3; i++) {
      box(tx(i) - 70, 251, 140, 79, selected === i ? 0xffcf62 : cream, 10);
      if (selected !== i || keyMode) drawFood(i, tx(i), 290);
    }
    if (selected >= 0 && !keyMode) drawFood(selected, x, y);
  };
}
