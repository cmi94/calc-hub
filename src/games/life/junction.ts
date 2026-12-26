import type Phaser from "phaser";
import type { StageProps } from "../PhaserStage";

export const junctionAt = (step: number) => [3, 6, 8, 10].includes(step);
export const junctionNames = ["첫 월급날", "개업식 전날", "장날 아침", "은퇴 기념일"];
export const junctionNumber = (step: number) => [3, 6, 8, 10].indexOf(step);
export const freight = [
  "막차에 못 실은 졸업 앨범",
  "밤새 만든 개업 화분",
  "비를 맞은 장터 천막",
  "고향으로 가는 낡은 피아노",
];
export const reportLine = (id: number, step: number) =>
  id === 1
    ? [
        "강변 막차를 타고 집에 와서 첫 월급 봉투를 열었다.",
        "손님 맞기 전에 강을 건너 문 앞을 쓸었다.",
        "장 보러 가던 이웃들과 지름길을 걸었다.",
        "강을 건너는 내내 첫 출근길이 떠올랐다.",
      ][junctionNumber(step)]
    : [
        "사진관 사장님이 웃으며 배달값을 건넸다.",
        "화분을 내리니 가게마다 흙냄새가 났다.",
        "천막 아래서 장꾼들과 따뜻한 국물을 마셨다.",
        "피아노에서 여덟 살 때 배운 멜로디가 울렸다.",
      ][junctionNumber(step)];
// Connect the engine to either depot. A siding adds a switch when the town grows.
export function stationSwitch(
  step: number,
  finish: (path: number) => void,
  onMove?: () => void,
): StageProps["create"] {
  return (scene, P) => {
    const canvas = scene.game.canvas;
    const n = junctionNumber(step),
      complex = n >= 2;
    const ink = 0x22354d;
    const sky = scene.add.graphics();
    const track = scene.add.graphics().setDepth(2);
    const train = scene.add.graphics().setDepth(4);
    const label = (x: number, y: number, s: string, size = 20) =>
      scene.add
        .text(x, y, s, {
          fontSize: size + "px",
          fontFamily: "sans-serif",
          fontStyle: "bold",
          color: "#ffefd1",
        })
        .setOrigin(0.5)
        .setDepth(3);
    sky.fillStyle(n < 2 ? 0x91d3d6 : 0x8d86ad).fillRect(0, 0, 480, 360);
    sky.fillStyle(0xffdd93).fillCircle(240, 54, 33);
    for (let j = 0; j < 15; j++) sky.fillStyle(0x578381).fillCircle(j * 36, 146, 43 + (j % 3) * 14);
    sky.fillStyle(0x6b977c).fillRect(0, 140, 480, 220);
    sky.fillStyle(ink).fillRoundedRect(8, 8, 464, 37, 7);
    label(240, 26, junctionNames[n] + " · " + freight[n], 18);
    const nodes = complex
      ? [
          [240, 272],
          [320, 222],
          [240, 170],
        ]
      : [
          [240, 272],
          [240, 184],
        ];
    const depot = [
      [92, 112],
      [388, 112],
    ];
    for (let i = 0; i < 2; i++) {
      const x = depot[i][0];
      sky.fillStyle(ink).fillRoundedRect(x - 88, 60, 176, 73, 6);
      sky.fillStyle(i ? 0xdb6952 : 0x2f8983).fillTriangle(x - 90, 64, x, 44, x + 90, 64);
      label(x, 84, i ? "장터 화물역" : "강변 급행역");
      label(x, 111, i ? "배달비 받기" : "지름길 열기", 17);
    }
    const points = [...nodes].reverse();
    const junction = points[0];
    const drawRail = (x: number, y: number, u: number, v: number, c: number) => {
      track.lineStyle(17, ink).lineBetween(x, y, u, v).lineStyle(9, c).lineBetween(x, y, u, v);
    };
    let at = 0,
      direction = -1,
      done = false;
    const tip = label(240, 337, "", 18);
    function paint() {
      track.clear();
      train.clear();
      depot.forEach(([x, y], i) =>
        drawRail(junction[0], junction[1], x, y + 20, i === direction ? 0xffdc69 : 0x947566),
      );
      for (let j = 0; j < nodes.length - 1; j++) {
        const [x, y] = nodes[j],
          [u, v] = nodes[j + 1];
        drawRail(x, y, u, v, j < at ? 0xffdc69 : 0xae8a71);
      }
      nodes.forEach(([x, y], i) => {
        if (i <= at) return;
        track
          .fillStyle(ink)
          .fillCircle(x, y, 26)
          .fillStyle(i === at + 1 ? 0xffda63 : 0xbbd3ba)
          .fillCircle(x, y, 21);
        track.fillStyle(ink).fillTriangle(x, y - 12, x - 10, y + 6, x + 10, y + 6);
      });
      const [x, y] = nodes[at];
      train
        .fillStyle(ink)
        .fillRoundedRect(x - 33, y - 24, 66, 46, 8)
        .fillStyle(0xd5483f)
        .fillRoundedRect(x - 30, y - 21, 60, 38, 6);
      train.fillStyle(0xa0e3dc).fillRect(x - 23, y - 15, 44, 13);
      for (const d of [-18, 18]) train.fillStyle(0xffecb1).fillCircle(x + d, y + 8, 5);
      train.fillStyle(ink).fillRoundedRect(8, 317, 464, 39, 8);
      // The footer rests on a separate layer above the train bed.
      tip
        .setDepth(5)
        .setText(at === nodes.length - 1 ? "역을 골라요 · ← 급행   화물 →" : "노란 신호를 눌러 전진 · ↑");
    }
    function stepTo(side: number) {
      if (done) return;
      if (side === -1) onMove?.();
      if (at < nodes.length - 1) {
        if (side !== -1) {
          tip.setText("먼저 노란 신호를 눌러 길을 이어요");
          return;
        }
        at++;
        paint();
        return;
      }
      if (side === -1) return;
      done = true;
      direction = side;
      paint();
      finish(1 + side);
    }
    scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      const goal = nodes[at + 1];
      if (goal && Math.hypot(p.x - goal[0], p.y - goal[1]) < 50) stepTo(-1);
      else if (p.y < 157) stepTo(p.x > 240 ? 1 : 0);
      else tip.setText(goal ? "기차 앞 노란 신호를 눌러요" : "위쪽 역 간판을 눌러요");
    });
    const key = (e: KeyboardEvent) => {
      if (!["ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.code)) return;
      e.preventDefault();
      if (!e.repeat) stepTo(e.code === "ArrowUp" ? -1 : Number(e.code === "ArrowRight"));
    };
    canvas.addEventListener("keydown", key);
    scene.events.once(P.Scenes.Events.SHUTDOWN, () => canvas.removeEventListener("keydown", key));
    paint();
  };
}
