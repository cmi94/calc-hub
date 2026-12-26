import { pickUp } from "../career/turn";
import type Phaser from "phaser";
import { poster } from "../career/poster";
import {
  blueprint,
  furniture,
  placement,
  rewards,
  positionCost,
  home,
  garden,
  neighborhood,
  type HomeState,
} from "./engine";

const xOf = (i: number) => 60 + (i % 4) * 120;
const yOf = (i: number) => 115 + Math.floor(i / 4) * 86;
const cellAt = (x: number, y: number) =>
  x >= 0 && x < 480 && y >= 72 && y < 416 ? Math.floor(x / 120) + Math.floor((y - 72) / 86) * 4 : -1;

export function roomScene(
  scene: Phaser.Scene,
  read: () => { s: HomeState; choose: (n: number) => void; showGarden: boolean },
) {
  const { c, box, dot, person, shadow, plant, text, line, keys, spark, ink, finish } = poster(
    scene,
    480,
    520,
  );
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let state = read().s,
    now = 0,
    tick = 0,
    selected = -1,
    hover = -1,
    drag = false,
    dx = 0,
    dy = 0,
    last = -1,
    flash = -3000;
  let message = "",
    until = 0;
  let forecasts: ReturnType<typeof positionCost>[] = [];
  function hint(t: string) {
    message = t;
    until = now + 1300;
  }
  function select(i: number) {
    const { s } = read();
    if (s.placed || home.done(s)) return;
    const plan = blueprint(s);
    if (plan.tray[i] === undefined) return;
    selected = plan.tray[i];
    if (s.turn && s.turn.held !== selected) read().choose(pickUp + selected);
    forecasts = plan.leak < 0 ? s.room.map((_, cell) => positionCost(s, selected, cell)) : [];
    hover = plan.leak >= 0 ? plan.leak : plan.goal[0];
  }
  if (state.turn?.held !== undefined && !state.placed) select(blueprint(state).tray.indexOf(state.turn.held));
  function drop(cell: number) {
    const { s, choose } = read();
    if (cell < 0 || s.placed || home.done(s)) return;
    if (selected < 0) {
      hint("아래 물건을 먼저 골라요");
      return;
    }
    const plan = blueprint(s);
    if (plan.leak >= 0 && cell !== plan.leak) {
      hint("물이 새는 파란 칸에 공구를 놓아요");
      return;
    }
    if (s.room[cell] !== -1) {
      hint("이미 가구가 있어요. 빈 칸으로!");
      return;
    }
    if (!plan.tray.includes(selected)) return;
    choose(placement(selected, cell));
    flash = now;
    last = cell;
    selected = -1;
    hover = -1;
    message = "";
  }
  scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
    dx = p.x;
    dy = p.y;
    const live = read();
    if (live.showGarden && garden(live.s)) {
      drag = false;
      if (dx >= 60 && dx < 420 && dy >= 76 && dy < 436)
        live.choose(300 + Math.floor((dx - 60) / 120) + 3 * Math.floor((dy - 76) / 120));
      return;
    }
    const plan = blueprint(read().s);
    if (p.y >= 416 && p.y < 520) {
      select(Math.floor((p.x * plan.tray.length) / 480));
      drag = selected >= 0;
    } else if (selected >= 0) {
      drag = true;
      hover = cellAt(p.x, p.y);
    } else drop(cellAt(p.x, p.y));
  });
  scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
    dx = p.x;
    dy = p.y;
    if (drag) hover = cellAt(dx, dy);
  });
  scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
    if (drag) drop(cellAt(p.x, p.y));
    drag = false;
  });
  scene.input.on("pointerupoutside", () => {
    drag = false;
  });
  keys((e) => {
    const live = read();
    if (live.showGarden && garden(live.s)) {
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        if (!e.repeat) live.choose(299 + Number(e.key));
      }
      return;
    }
    if (/^[123]$/.test(e.key)) {
      select(Number(e.key) - 1);
      e.preventDefault();
      return;
    }
    if (e.key === "Escape") {
      selected = -1;
      hover = -1;
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      drop(hover);
      return;
    }
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    if (selected < 0) select(0);
    const moved =
      hover + ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 } as Record<string, number>)[e.key];
    const wrapsRow =
      (e.key === "ArrowLeft" || e.key === "ArrowRight") && Math.floor(moved / 4) !== Math.floor(hover / 4);
    if (moved >= 0 && moved < 16 && !wrapsRow) hover = moved;
  });
  function drawPiece(item: number, x: number, y: number, size = 1) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    shadow(0, 23, item === 0 ? 43 : 28);
    if (item === 0) {
      box(-38, -26, 76, 48, "#bf5347", 11, 3);
      box(-32, -21, 31, 25, "#ffab77", 6, 2);
      box(1, -21, 31, 25, "#ffcf99", 6, 2);
      box(-34, 0, 68, 19, "#eb7b64", 5, 2);
      for (const q of [-1, 1]) {
        box(q * 35 - 7, -10, 14, 30, "#ff8f72", 6, 2);
        box(q * 28 - 4, 19, 8, 6, ink, 1);
      }
      line(-24, -14, -10, -8, "#fff6c6", 3);
    } else if (item === 1) {
      dot(0, -10, 32, "#ffe67770");
      box(-18, 19, 36, 7, "#396663", 4, 2);
      line(0, 16, 0, -8, ink, 7);
      dot(0, -4, 10, "#fff5c7", 2);
      box(-16, -36, 32, 24, "#ffb83d", 6, 2.6);
      box(-23, -21, 46, 14, "#ffde75", 4, 2.6);
      line(12, -4, 12, 8, ink, 2);
      dot(12, 8, 3, ink);
    } else if (item === 2) plant(0, 25, 1.05, true);
    else if (item === 3) {
      line(-19, 20, 15, -16, ink, 18);
      line(-19, 20, 15, -16, "#bfd9e4", 12);
      dot(15, -16, 15, "#b9d7de", 3);
      dot(22, -23, 9, "#ebf1da");
      dot(-18, 19, 3, ink);
    } else if (item === 4) {
      box(-36, 3, 72, 21, "#974d36", 4, 2.5);
      box(-39, -1, 78, 11, "#f8bb70", 3, 2.5);
      box(-26, -11, 52, 14, "#345d70", 4, 2);
      box(6, -32, 21, 25, "#42817d", 3, 2);
      box(-21, -33, 47, 13, "#528e8e", 3, 2);
      line(-15, -19, -15, -10, ink, 2);
      dot(16, -19, 6, "#ffda66", 2);
      box(-25, -8, 29, 22, "#f6cf8b", 1, 2);
    } else if (item === 5) {
      box(-5, -17, 10, 42, "#92613d", 3, 2);
      dot(-13, -13, 21, "#509968", 2);
      dot(12, -15, 21, "#6bb267", 2);
      dot(-3, -25, 19, "#7ec877", 2);
      for (const d of [-1, 1]) {
        dot(d * 19, -12, 7, "#ffac3b", 1.7);
        dot(-d * 7, -22 + d * 10, 6, "#ffd453", 1.5);
      }
    } else if (item === 7) {
      line(-17, 24, 0, -35, ink, 5);
      line(17, 24, 0, -35, ink, 5);
      box(-27, -28, 54, 38, "#fff4d8", 3, 3);
      dot(12, -17, 6, "#fb9659");
      line(-19, 1, -8, -13, "#39697a", 5);
      line(-8, -13, 8, 3, "#39697a", 5);
    } else {
      box(-34, -33, 68, 59, "#9c5837", 4, 3);
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 6; i++) {
          const h = 16 + ((i + j) % 3) * 3;
          box(
            -27 + 9 * i,
            -6 + j * 25 - h,
            8,
            h,
            ["#6990ad", "#ffcd65", "#f1916a", "#71b89b"][(i + j) % 4],
            1,
            1,
          );
        }
        box(-31, -5 + j * 25, 62, 4, "#ffd796");
      }
    }
    c.restore();
  }
  return (time: number, delta: number) => {
    now = time;
    tick += delta;
    if (tick < 33 && !drag) return;
    tick = 0;
    const s = read().s;
    if (state.q !== s.q || state.round !== s.round || state.apt?.level !== s.apt?.level) {
      selected = -1;
      hover = -1;
      drag = false;
    }
    state = s;
    const plan = blueprint(s),
      phase = reduced ? 0 : time / 480;
    const season = s.q % 4;
    const sky = ["#fbc4af", "#ace5ea", "#f9bd77", "#b9d7e8"][season];
    const walls = ["#8f634d", "#9a6746", "#508675", "#554662"][(s.apt?.index ?? -1) + 1];
    box(0, 0, 480, 520, walls);
    box(0, 0, 480, 66, sky);
    dot(401, 23, 17, "#fff9c4");
    for (let i = 0; i < 8; i++) {
      const x = i * 63 - 6,
        h = 24 + ((i * 13 + season * 6) % 21);
      box(x, 66 - h, 55, h, ["#d77765", "#75868b", "#519d88", "#8f7cb4"][i % 4], 4);
      box(x - 2, 62 - h, 59, 7, "#fff0d9", 3);
      for (let j = 0; j < 3; j++) box(x + 7 + j * 15, 73 - h, 9, 12, "#fff1bd", 1);
    }
    for (let i = 0; i < 10; i++)
      dot((i * 67 + phase * 14) % 480, (i * 109 + phase * 6) % 63, 2.5, season === 3 ? "#fff" : "#fff3bc");
    box(0, 63, 480, 10, walls);
    for (let j = 0; j <= 4; j++) box(j * 120 - 4, 0, 8, 64, walls);
    plant(30, 67, 1.05, true);
    plant(447, 67, 1);
    s.gardens.forEach((id, i) => {
      const x = 110 + 100 * i;
      line(x - 18, 0, x - 18, 16, walls, 3);
      dot(x - 18, 20, 12, ["#f47576", "#8ad382", "#8aceec", "#ffb44c"][id], 2);
      text("✦", x - 18, 20, ink, 14);
    });
    for (let i = 0; i <= plan.level; i++)
      person(162 + i * 59, 68, ["#db825e", "#59999a", "#acc25a", "#c47389"][i], phase + i, i + 1, 0, 0.88);
    const cat = 72 + Math.sin(phase * 0.7) * 11;
    dot(cat, 48, 16, "#e79647", 2);
    for (const d of [-1, 1]) {
      dot(cat + 11 * d, 36, 6, "#efb668", 1.6);
      dot(cat + 6 * d, 47, 2, ink);
    }
    box(cat - 6, 51, 12, 6, "#fff5de", 3);
    // Distinguish the requested article from the optional location bonus.
    const preview = !s.placed && selected >= 0 && plan.leak < 0;
    const seats = plan.leak < 0 && !s.placed ? neighborhood(s)?.seats : undefined;
    for (let i = 0; i < 16; i++) {
      const x = xOf(i),
        y = yOf(i),
        deck = i >= 12 && plan.level >= 2;
      const bg = deck ? "#96c079" : i < 4 ? "#ffe7a0" : i % 3 ? "#edbc85" : "#edc392";
      box(x - 60, y - 43, 120, 86, bg, 0, 1.5, "#906439");
      for (let j = 0; j < 4; j++) {
        line(x - 58, y - 42 + j * 21, x + 58, y - 42 + j * 21, "#9764353d", 1.4);
        line(
          x - 48 + ((i + j) % 4) * 15,
          y - 33 + j * 21,
          x - 29 + ((i + j) % 4) * 15,
          y - 33 + j * 21,
          "#fff8da73",
          2,
        );
      }
      if (i < 4) {
        c.fillStyle = "#fffbea35";
        c.beginPath();
        c.moveTo(x - 54, y - 42);
        c.lineTo(x + 51, y - 42);
        c.lineTo(x + 20, y + 42);
        c.lineTo(x - 60, y + 42);
        c.fill();
      }
      if (s.room[i] >= 0)
        drawPiece(
          s.room[i],
          x,
          y + 4,
          !reduced && last === i && now - flash < 320
            ? 1 + Math.sin(((now - flash) * Math.PI) / 320) * 0.12
            : 1,
        );
      else if (!s.placed && plan.leak === i) {
        box(x - 53, y - 37, 106, 74, "#97c9d8", 10, 3, "#2b5478");
        line(x - 37, y - 27, x - 5, y - 27, ink, 14);
        line(x - 5, y - 27, x - 5, y - 17, ink, 14);
        line(x - 37, y - 27, x - 5, y - 27, "#b2c8d6", 8);
        line(x - 5, y - 27, x - 5, y - 17, "#b2c8d6", 8);
        dot(x - 5, y - 10 + ((phase * 15) % 20), 5, "#1d6eb4");
        text("수리", x, y + 21, "#143e57", 21);
      } else if (
        !s.placed &&
        plan.leak < 0 &&
        plan.goal.includes(i) &&
        (selected < 0 || selected === plan.wish)
      ) {
        c.save();
        c.setLineDash([9, 6]);
        box(x - 53, y - 36, 106, 72, "#fbffe674", 10, 3, "#427963");
        c.restore();
        text("✦", x, y, "#2c735d", 27);
      }
      if (i === hover && selected >= 0) {
        const valid = s.room[i] < 0 && (plan.leak < 0 || plan.leak === i);
        box(x - 55, y - 38, 110, 76, valid ? "#ccffec99" : "#ffd5c898", 9, 4, valid ? "#20594e" : "#b03e26");
        if (!drag) drawPiece(selected, x, y + 2, 0.9);
      }
      if (seats?.includes(i)) {
        dot(x - 38, y - 24, 16, "#672d88", 2);
        text("♥", x - 38, y - 23, "#fff5dc", 21);
      }
      if (preview && s.room[i] < 0 && forecasts[i]?.pair) {
        box(x + 2, y - 39, 53, 24, "#743616", 6);
        text("+" + rewards(s).pair, x + 28, y - 26, "#fff6bf", 17);
      }
    }
    box(0, 416, 480, 104, "#174747");
    if (s.placed || home.done(s)) {
      text(home.done(s) ? "달맞이동 정착 일지" : "배치 완료 · 이번 계절을 보내세요", 240, 448, "#ffda80", 24);
      text(
        "꾸민 자리 " + s.room.filter((i) => i >= 0).length + "곳    이웃의 별 " + s.love + "개",
        240,
        487,
        "#f8f4d9",
        22,
      );
    } else {
      const w = 480 / plan.tray.length;
      plan.tray.forEach((id, i) => {
        const x = (i + 0.5) * w;
        box(x - w / 2 + 5, 423, w - 10, 90, id === selected ? "#ffe38f" : "#fff6db", 11, 2, ink);
        drawPiece(id, x, 458, 0.9);
        text(i + 1 + " " + furniture[id], x, 498, ink, 20);
        if (id === plan.wish && plan.leak < 0) {
          const badge = x - w / 2 + 26;
          dot(badge, 444, 16, "#215b4b");
          text("✦", badge, 444, "#fffabd", 21);
        }
      });
    }
    if (!reduced && last !== -1) spark(xOf(last), yOf(last), (time - flash) / 450);
    if (drag && selected >= 0) {
      drawPiece(selected, Math.min(432, Math.max(48, dx)), dy - 44);
    }
    if (preview && hover >= 0 && s.room[hover] < 0 && forecasts[hover]) {
      const { match, neighbors, tip } = forecasts[hover];
      box(37, 8, 406, 47, ink, 11);
      text(
        [match ? "✦ 맞춤 배치" : "자유 배치", "인접 " + neighbors + "면", "예상 +" + tip + "만"].join(
          "  ·  ",
        ),
        240,
        32,
        "#ffdd96",
        20,
      );
    }
    if (message && time < until) {
      box(32, 9, 416, 47, ink, 9);
      text(message, 240, 32, "#fff3c7", 21);
    }
    const project = read().showGarden ? garden(s) : null;
    if (project) {
      box(0, 0, 480, 520, "#174b43");
      box(0, 0, 480, 66, "#143634");
      text(project.name, 240, 33, "#ffdb82", 27);
      const xx = (i: number) => 120 + (i % 3) * 120;
      const yy = (i: number) => 136 + Math.floor(i / 3) * 120;
      const source = project.path[0],
        goal = project.path.at(-1)!;
      const inlet = yy(source),
        outlet = yy(goal);
      line(22, inlet, 60, inlet, "#5bd9f7", 15);
      box(3, inlet - 23, 46, 46, "#77ddf1", 9, 2);
      text("물", 26, inlet, ink, 21);
      for (let i = 0; i < 9; i++) {
        const x = xx(i),
          y = yy(i),
          part = project.tiles[i];
        const running = project.wet.includes(i),
          active = project.front === i;
        box(x - 57, y - 57, 114, 114, active ? "#f77155" : part ? "#ffe7ad" : "#a8cc80", 12, 3);
        if (!part) {
          drawPiece([2, 5, 2, 5][project.id], x, y + 9, 1.2);
          continue;
        }
        const dirs = [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ];
        dirs.forEach(([dx, dy], d) => {
          if (part & (1 << d)) {
            line(x, y, x + dx * 59, y + dy * 59, ink, 30);
          }
        });
        dirs.forEach(([dx, dy], d) => {
          if (part & (1 << d)) {
            line(x, y, x + dx * 59, y + dy * 59, running ? "#53d7ef" : "#8f7760", 21);
            if (running) dot(x + dx * ((phase * 20) % 57), y + dy * ((phase * 20) % 57), 4, "#eafffa");
          } else if (project.target[i] & (1 << d)) {
            c.save();
            c.setLineDash([5, 7]);
            line(x, y, x + dx * 56, y + dy * 56, "#883321", 4);
            c.restore();
          }
        });
        dot(x, y, 22, active ? "#fff4d4" : running ? "#7aebfc" : "#ffce84", 2.5);
        text(String(i + 1), x, y, ink, 23);
        if (active) text("↻", x + 35, y - 35, ink, 29);
      }
      line(421, outlet, 462, outlet, project.complete ? "#5bd9f7" : "#977759", 9);
      if (project.complete) {
        plant(451, outlet + 4, 0.97, true);
        for (let i = 0; i < 6; i++) text("✦", 80 + i * 61, 65 + Math.sin(phase + i) * 5, "#ffdd7f", 22);
      } else text("싹", 454, outlet - 17, "#fff5da", 21);
      box(0, 448, 480, 72, "#113a38");
      text(project.complete ? "물길 완성!" : "수로를 눌러 돌려요 · 1~9번 키", 240, 473, "#fff5d7", 21);
      text(
        project.complete
          ? "우리 동네에 꽃이 피었어요"
          : "물이 닿은 칸 " + project.wet.length + " / " + project.path.length,
        240,
        502,
        "#8debd4",
        19,
      );
    }
    finish();
  };
}
