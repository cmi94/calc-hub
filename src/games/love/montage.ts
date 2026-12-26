import type Phaser from "phaser";
import type { StageProps } from "../PhaserStage";

export const editing = (turn: number) => turn === 2 || turn === 4 || turn === 6;
const people = ["첫 웃음", "녹음한 숨", "접은 편지"];
const places = ["빗속 우산", "빈 객석", "옥상 불빛"];
const paired = ["맞잡은 손", "발소리 둘", "둘의 그림자"];
export function frames(turn: number, route: number) {
  const k = (turn - 2) / 2;
  return [people[route], places[k], paired[k]];
}
// The last shot determines who receives the print. Keep first and last to reconstruct the actual strip.
export function joinFilm(first: number, last: number) {
  return first === last || first < 0 || last < 0 || first > 2 || last > 2 ? 0 : 1 + first * 3 + last;
}
export const printFor = ["상대의 개인 소장본", "극장의 기록 영화", "둘만의 초대장"];
export const recipient = (id: number) => (id - 1) % 3;
export function playback(turn: number, route: number, id: number) {
  const labels = frames(turn, route);
  return labels[Math.floor((id - 1) / 3)] + " → " + labels[recipient(id)] + " · " + printFor[recipient(id)];
}
export function response(route: number, id: number) {
  return [
    [
      "“그 웃음 사진, 지갑에 넣어 뒀어요.”",
      "“아무 말 안 하는 동안 내 숨도 들리네요.”",
      "“접은 종이를 펴면 당신 글씨가 있어요.”",
    ][route],
    "“몇 년 뒤 여기 온 누군가가 우리 여름을 보겠네요.”",
    "“초대장에 내 이름 옆으로 당신 이름도 적었어요.”",
  ][recipient(id)];
}
export function montage(turn: number, route: number, complete: (code: number) => void): StageProps["create"] {
  return (scene, P) => {
    const canvas = scene.game.canvas,
      names = frames(turn, route);
    const ink = 0x241d3b,
      peach = 0xffdcaf;
    const back = scene.add.graphics();
    back.fillStyle(ink).fillRect(0, 0, 480, 300);
    for (let x = 6; x < 475; x += 20)
      for (const y of [37, 155]) back.fillStyle(0xf3c996).fillRoundedRect(x, y, 10, 6, 1);
    const text = (x: number, y: number, s: string, sz = 18) =>
      scene.add
        .text(x, y, s, { fontFamily: "sans-serif", fontStyle: "bold", fontSize: sz + "px", color: "#fff2d8" })
        .setOrigin(0.5);
    const title = text(240, 20, "첫 컷을 위쪽 필름으로 끌어 올려요", 19);
    const slots = [149, 331];
    slots.forEach((x, i) => {
      back.lineStyle(2, peach).strokeRoundedRect(x - 74, 50, 148, 99, 8);
      text(x, 98, i ? "끝 장면" : "시작 장면", 20);
    });
    text(240, 99, "→", 24);
    const strip = names.map((name, i) => {
      const x = 84 + 156 * i;
      const a = scene.add.container(x, 224);
      const g = scene.add.graphics();
      a.add(g);
      g.fillStyle([0xac4857, 0x486898, 0x3f7875][i]).fillRoundedRect(-71, -49, 142, 98, 8);
      g.fillStyle([0xffb678, 0xa5badd, 0xf9a69c][i]).fillRoundedRect(-65, -43, 130, 59, 5);
      if (i === 1) {
        g.fillStyle(0xfff1c4).fillCircle(34, -26, 14);
        for (let j = 0; j < 6; j++)
          g.fillStyle(ink).fillRect(-65 + j * 22, -5 - (j % 3) * 6, 22, 21 + (j % 3) * 6);
        for (let j = 0; j < 6; j++) g.fillStyle(peach).fillRect(-60 + j * 22, 1, 5, 7);
      } else {
        for (const offset of i === 0 ? [0] : [-17, 17]) {
          g.fillStyle(ink)
            .fillCircle(offset, -20, 17)
            .fillRoundedRect(offset - 16, -7, 32, 23, 8);
          g.fillStyle(peach).fillCircle(offset, -17, 13);
          for (const d of [-5, 5]) g.fillStyle(ink).fillCircle(offset + d, -17, 1.8);
          g.lineStyle(2, ink)
            .lineBetween(offset - 4, -12, offset, -10)
            .lineBetween(offset, -10, offset + 4, -12);
        }
      }
      a.add(text(0, 32, i + 1 + " " + name, 17));
      return a;
    });
    const status = text(240, 286, "맨 끝 장면에 따라 받을 사람이 달라져요", 16);
    let first = -1,
      active = -1,
      done = false;
    function put(i: number) {
      if (done || first === i || i < 0 || i > 2) return;
      strip[i].setPosition(slots[Number(first >= 0)], 100);
      if (first < 0) {
        first = i;
        title.setText("이제 마지막 한 컷을 올려요");
        status.setText("1 소장본 · 2 극장 기록 · 3 초대장");
      } else {
        done = true;
        title.setText(printFor[i] + " 완성");
        status.setText(names[first] + " → " + names[i]);
        strip[3 - first - i].setAlpha(0.28);
        complete(joinFilm(first, i));
      }
    }
    scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (done || p.y < 162) return;
      const i = Math.min(2, Math.max(0, Math.floor(p.x / 160)));
      if (i !== first) {
        active = i;
        strip[i].setDepth(4);
      }
    });
    scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (active >= 0) strip[active].setPosition(p.x, p.y);
    });
    const reset = () => {
      if (active >= 0) strip[active].setPosition(84 + 156 * active, 224);
      active = -1;
    };
    scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      const n = active;
      reset();
      if (p.y < 164) put(n);
    });
    scene.input.on("pointerupoutside", reset);
    const key = (e: KeyboardEvent) => {
      if (/^[123]$/.test(e.key) && !e.repeat) {
        e.preventDefault();
        reset();
        put(Number(e.key) - 1);
      }
    };
    canvas.addEventListener("keydown", key);
    scene.events.once(P.Scenes.Events.SHUTDOWN, () => canvas.removeEventListener("keydown", key));
  };
}
