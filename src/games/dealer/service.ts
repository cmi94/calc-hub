import type Phaser from "phaser";
import { catalog, serviceOrder, stations, type State } from "./engine";

export const instructions = [
  "유리의 얼룩을 문질러 지워요. 키보드는 얼룩 번호를 눌러요.",
  "공기 주입 버튼을 누르다가 바늘이 초록 구간에 오면 떼세요. 스페이스로도 가능해요.",
  "전구 옆 기호와 같은 기호의 단자까지 끌어요. 키보드는 전구 번호, 단자 번호 순서예요.",
];
export const dialCenter = (s: State) => [0.39, 0.55, 0.71][(s.seed + s.log.length) % 3];
export const dialRadius = (s: State) => (s.owned.includes(1) ? 0.18 : 0.115);

export function serviceScene(scene: Phaser.Scene, s: State, finish: (pass: boolean) => void) {
  const mode = serviceOrder(s)[s.service!.step];
  const canvas = scene.game.canvas;
  const g = scene.add.graphics();
  const paint = parseInt(catalog[s.chosen!].paint.slice(1), 16);
  const label = (x: number, y: number, size = 20, color = "#fff9da") =>
    scene.add
      .text(x, y, "", { fontFamily: "system-ui", fontSize: size + "px", fontStyle: "bold", color })
      .setOrigin(0.5);
  const title = label(240, 22, 23).setText(stations[mode]),
    footer = label(240, 319, 20);
  const nodes = Array.from({ length: 6 }, (_, i) =>
    label(0, 0, 22)
      .setStroke("#1c2941", 4)
      .setText(String(i + 1)),
  );
  const ink = 0x132338;
  const rect = (x: number, y: number, w: number, h: number, c: number, r = 8) =>
    g.fillStyle(c).fillRoundedRect(x, y, w, h, r);
  const disk = (x: number, y: number, r: number, c: number) => g.fillStyle(c).fillCircle(x, y, r);
  const line = (x: number, y: number, u: number, v: number, c: number, t = 7) =>
    g.lineStyle(t, c).lineBetween(x, y, u, v);
  const offset = ((s.seed + s.log.length) % 2) + 1;
  const slots = [90, 240, 390];
  const colors = [0xff845e, 0xffda58, 0x4fefe3];
  const target = (i: number) => (i + offset) % 3;
  const marks = Array.from({ length: 6 }, (_, i) => ({
    x: slots[i % 3] + ((s.seed + 13 * i) % 39) - 19,
    y: (i < 3 ? 125 : 213) + ((s.seed % 3) - 1) * 11,
  }));
  const checked = new Set<number>();
  const radius = dialRadius(s),
    center = dialCenter(s);
  let active = -1,
    done = false,
    gauge = 0,
    cursorX = 0,
    cursorY = 0;
  function end(pass: boolean) {
    if (done) return;
    done = true;
    footer.setText(pass ? "손질 완료!  시세 +9만원" : "다음엔 초록 구간에서 멈춰요");
    scene.time.delayedCall(340, () => finish(pass));
  }
  function clear(i: number) {
    checked.add(i);
    if (checked.size === 6) end(true);
  }
  function wire(i: number) {
    if (active < 0 || done) return;
    if (i === target(active)) checked.add(active);
    else title.setText("기호가 달라요. 선을 다시 이어요!");
    active = -1;
    if (checked.size === 3) end(true);
  }
  function wipe(x: number, y: number) {
    cursorX = x;
    cursorY = y;
    for (const [i, p] of marks.entries()) if (Math.hypot(x - p.x, y - p.y) < 49) clear(i);
  }
  function press(x: number, y: number) {
    if (done) return;
    cursorX = x;
    cursorY = y;
    if (mode === 0) {
      active = 1;
      wipe(x, y);
    }
    if (mode === 1 && y > 210) active = 1;
    if (mode === 2 && y < 173) active = slots.findIndex((cx) => Math.abs(cx - x) < 65);
  }
  function release(x: number, y: number) {
    if (active < 0 || done) return;
    if (mode === 1) end(Math.abs(gauge - center) <= radius);
    if (mode === 2 && y > 177) wire(slots.findIndex((cx) => Math.abs(cx - x) < 66));
    active = -1;
  }
  scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => press(p.x, p.y));
  scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (active < 0 || !p.isDown || done) return;
    if (mode === 0) wipe(p.x, p.y);
    cursorX = p.x;
    cursorY = p.y;
  });
  scene.input.on("pointerup", (p: Phaser.Input.Pointer) => release(p.x, p.y));
  scene.input.on("pointerupoutside", () => release(-100, -100));
  function key(e: KeyboardEvent) {
    if (done || !(e.code === "Space" || /^[1-6]$/.test(e.key))) return;
    e.preventDefault();
    if (e.repeat) return;
    if (mode === 1 && e.code === "Space") {
      if (e.type === "keydown") press(240, 260);
      else release(240, 260);
    }
    if (e.type !== "keydown" || e.code === "Space") return;
    const i = Number(e.key) - 1;
    if (mode === 0) clear(i);
    if (mode === 2) {
      if (i < 3) {
        active = i;
        cursorX = slots[i];
        cursorY = 175;
      } else wire(i - 3);
    }
  }
  canvas.addEventListener("keydown", key);
  canvas.addEventListener("keyup", key);
  scene.events.once("shutdown", () => {
    canvas.removeEventListener("keydown", key);
    canvas.removeEventListener("keyup", key);
  });
  return (time: number, delta: number) => {
    g.clear();
    rect(0, 0, 480, 344, ink);
    rect(0, 45, 480, 250, 0x354e69);
    for (let j = 0; j < 480; j += 60) rect(j + 8, 52, 43, 235, 0x3c5976);
    nodes.forEach((n) => n.setVisible(false));
    if (mode === 0) {
      rect(14, 68, 452, 215, ink, 38);
      rect(18, 72, 444, 207, paint, 34);
      rect(32, 79, 416, 180, 0x143650, 26);
      rect(39, 86, 402, 169, 0x6ea4b9, 19);
      for (let i = 0; i < 3; i++) line(44 + i * 136, 227, 120 + i * 136, 114, 0x93c5d2, 11);
      line(82, 247, 226, 227, ink, 6);
      line(252, 247, 399, 227, ink, 6);
      for (const [i, p] of marks.entries()) {
        if (checked.has(i)) continue;
        disk(p.x, p.y, 25, 0x86513e);
        disk(p.x - 24, p.y - 9, 8, 0xb77f51);
        disk(p.x + 18, p.y + 7, 14, 0xa96742);
        nodes[i].setVisible(true).setPosition(p.x, p.y);
      }
      if (active >= 0) rect(cursorX - 35, cursorY - 18, 70, 36, 0xffd15e);
      if (!done) footer.setText("닦은 얼룩 " + checked.size + " / 6    ·    쓱쓱 문질러요");
    } else if (mode === 1) {
      if (active >= 0 && !done) {
        gauge = Math.min(1, gauge + Math.min(delta, 65) / 2300);
        if (gauge === 1) end(false);
      }
      disk(110, 137, 72, ink);
      disk(110, 137, 53, 0x657b91);
      disk(110, 137, 37, ink);
      disk(110, 137, 15, paint);
      for (let i = 0; i < 6; i++)
        disk(110 + 28 * Math.cos((i * Math.PI) / 3), 137 + 28 * Math.sin((i * Math.PI) / 3), 6, 0xe0e8ef);
      line(152, 169, 192, 199, 0x172439, 12);
      line(192, 199, 416, 199, 0x172439, 12);
      rect(194, 81, 270, 93, ink, 15);
      rect(204, 105, 246, 42, 0xaf5545);
      rect(204 + 246 * (center - radius), 105, 246 * radius * 2, 42, 0x60e7ae, 4);
      rect(201 + 246 * gauge, 92, 6, 70, 0xfff8db, 2);
      rect(89, 226, 302, 57, active >= 0 ? 0x148a78 : 0x2b7398);
      nodes[0]
        .setVisible(true)
        .setPosition(240, 255)
        .setText(active >= 0 ? "초록에서 떼기" : "공기 주입 · 꾹 누르기");
      if (!done) footer.setText("초록 구간에서 손을 떼면 성공!");
    } else {
      rect(29, 55, 422, 227, ink, 22);
      rect(38, 150, 404, 40, paint);
      if (active >= 0) line(slots[active], 101, cursorX, cursorY, colors[active]);
      slots.forEach((x, i) => {
        if (checked.has(i)) line(x, 100, slots[target(i)], 235, colors[i]);
        disk(x, 100, 36, checked.has(i) ? 0xffffff : 0x415477);
        disk(x, 100, 30, colors[i]);
        rect(x - 13, 127, 26, 12, 0xcbd4e8);
        const y = slots[target(i)];
        rect(y - 33, 208, 66, 57, colors[i]);
        for (const [cx, cy] of [[x + 49, 100], [y + 49, 236]]) {
          disk(cx, cy, 16, ink);
          if (i === 0) g.fillStyle(0xffffff).fillTriangle(cx, cy - 11, cx - 10, cy + 8, cx + 10, cy + 8);
          if (i === 1) disk(cx, cy, 9, 0xffffff);
          if (i === 2) rect(cx - 8, cy - 8, 16, 16, 0xffffff, 1);
        }
        nodes[i].setVisible(true).setPosition(x, 99);
        nodes[3 + target(i)].setVisible(true).setPosition(y, 236);
      });
      if (!done) footer.setText("같은 기호를 이어요    ·    " + checked.size + " / 3");
    }
  };
}
