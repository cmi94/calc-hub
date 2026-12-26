import type Phaser from "phaser";
import type { StageProps } from "../PhaserStage";
import {
  aim,
  cameraRun,
  captureState,
  composition,
  expose,
  tones,
  focusRadius,
  useTool,
  type Capture,
} from "./camera";
import { lever, leverProgress, type CameraEvent } from "./events";
import { cast } from "./story";

type Roll = {
  turn: number;
  route: number;
  wide: boolean;
  crew: boolean;
  event?: CameraEvent;
  revealed: boolean;
  initial?: Capture;
  light: { radius: number; speed: number };
  begin: () => void;
  report: (c: Capture) => void;
};
export function filmScene({
  turn,
  route,
  crew,
  begin,
  report,
  wide,
  event,
  revealed,
  initial,
  light,
}: Roll): StageProps["create"] {
  return (scene, P) => {
    const canvas = scene.game.canvas;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = cameraRun(turn, route, still, wide);
    run.radius = light.radius;
    run.speed = light.speed;
    if (initial) {
      run.phase = initial.phase;
      run.candidate = initial.candidate;
      run.precision = initial.stamp >= 4 ? 1 : 0;
      run.effect = initial.effect;
      run.tone = initial.stamp % 4;
      if (run.phase === "done") run.wash = 1;
    }
    let alive = true,
      pressed = false,
      focused = false;
    const held = new Set<string>();
    const picture = scene.add.graphics();
    picture.fillStyle(0x413350).fillRect(0, 0, 480, 300);
    const icons = scene.add.graphics().setDepth(4);
    const hud = scene.add.graphics().setDepth(6);
    const toolName = event
      ? scene.add
          .text(0, lever.y, event.tool, {
            fontFamily: "sans-serif",
            fontStyle: "bold",
            fontSize: "20px",
            color: "#392349",
          })
          .setOrigin(0.5)
          .setDepth(8)
          .setVisible(false)
      : null;
    let pulling = false,
      pull = 0;
    const labels = turn
      ? []
      : cast.map(({ name }, i) =>
          scene.add
            .text(85 + i * 155, 211, name, {
              fontFamily: "sans-serif",
              fontStyle: "bold",
              fontSize: "21px",
              color: "#fff4d5",
              backgroundColor: "#371d39",
              padding: { x: 13, y: 4 },
            })
            .setOrigin(0.5)
            .setDepth(7),
        );
    const caption = scene.add
      .text(240, 266, "", {
        fontFamily: "sans-serif",
        fontStyle: "bold",
        fontSize: "18px",
        color: "#fff4d5",
        backgroundColor: "#371d39",
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(9)
      .setVisible(false);
    const people: Phaser.GameObjects.Image[] = [];
    function svg(query: string, callback: (img: HTMLImageElement) => void) {
      const node = canvas.closest("section")!.querySelector(query)!;
      const img = new Image();
      img.onload = () => {
        if (alive && scene.sys.isActive()) callback(img);
      };
      img.src =
        "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(node));
    }
    svg('[data-backdrop="film"]', (img) => {
      scene.textures.addImage("town", img);
      scene.add.image(0, 0, "town").setOrigin(0).setDisplaySize(480, 300).setDepth(1);
    });
    svg("[data-cast]", (img) => {
      const sheet = scene.textures.addSpriteSheet("cast", img, { frameWidth: 320, frameHeight: 360 });
      if (!sheet) return;
      if (crew && turn === 4)
        scene.add
          .image((turn + route) % 2 ? 120 : 360, 165, "cast", 3 + ((route + 1) % 3))
          .setScale(0.4)
          .setDepth(2);
      for (const n of turn ? [route] : [0, 1, 2])
        people.push(
          scene.add
            .image(0, 0, "cast", n)
            .setDepth(3)
            .setScale(turn ? 0.73 : 0.52),
        );
    });
    let metered = false;
    function meter() {
      if (revealed) return false;
      revealed = true;
      begin();
      return true;
    }
    function input(x: number, y: number, down: boolean) {
      if (run.phase === "done") return;
      begin();
      focused = true;
      pressed = down;
      aim(run, { x, y }, down);
    }
    const preparing = () => run.phase === "eyes" || run.phase === "prop";
    scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      metered = meter();
      if (metered) {
        aim(run, { x: p.x, y: p.y }, false);
        return;
      }
      if (
        event &&
        preparing() &&
        !run.effect &&
        Math.abs(p.y - lever.y) <= 34 &&
        Math.abs(p.x - lever.start) <= 56
      ) {
        pulling = true;
        pressed = false;
        begin();
        return;
      }
      input(p.x, p.y, true);
    });
    scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (metered) return;
      if (pulling) {
        if (p.isDown) pull = leverProgress(p.x);
        return;
      }
      if (p.isDown) input(p.x, p.y, true);
    });
    const up = () => {
      metered = false;
      pressed = false;
      pulling = false;
      pull = 0;
    };
    scene.input
      .on("pointerup", (p: Phaser.Input.Pointer) => {
        if (event && pulling && leverProgress(p.x) >= 0.9) useTool(run, event.effect);
        up();
      })
      .on("pointerupoutside", up)
      .on("gameout", up);
    const blur = () => {
      held.clear();
      up();
    };
    const key = (e: KeyboardEvent) => {
      if (
        e.type === "keydown" &&
        !e.repeat &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Enter", "KeyF"].includes(e.code) &&
        meter()
      ) {
        e.preventDefault();
        if (!e.code.startsWith("Arrow")) return;
      }
      if (
        event &&
        e.code === "KeyF" &&
        e.type === "keydown" &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        if (useTool(run, event.effect)) begin();
        return;
      }
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Enter"].includes(e.code)) return;
      e.preventDefault();
      if (e.type === "keyup") {
        held.delete(e.code);
        return;
      }
      if (!held.has(e.code) && e.code.startsWith("Arrow")) {
        const x = run.reticle.x + (e.code === "ArrowLeft" ? -16 : e.code === "ArrowRight" ? 16 : 0);
        const y = run.reticle.y + (e.code === "ArrowUp" ? -16 : e.code === "ArrowDown" ? 16 : 0);
        aim(run, { x, y }, run.phase === "print");
      }
      held.add(e.code);
      begin();
      focused = true;
    };
    canvas.addEventListener("blur", blur);
    canvas.addEventListener("keydown", key);
    canvas.addEventListener("keyup", key);
    scene.events.once(P.Scenes.Events.SHUTDOWN, () => {
      alive = false;
      canvas.removeEventListener("blur", blur);
      canvas.removeEventListener("keydown", key);
      canvas.removeEventListener("keyup", key);
    });
    let last = "",
      prior = run.phase,
      elapsed = 0;
    return (time, dt) => {
      const down = pressed || held.has("Space") || held.has("Enter");
      const dx = Number(held.has("ArrowRight")) - Number(held.has("ArrowLeft")),
        dy = Number(held.has("ArrowDown")) - Number(held.has("ArrowUp"));
      if (dx || dy)
        aim(
          run,
          { x: run.reticle.x + dx * dt * 0.28, y: run.reticle.y + dy * dt * 0.28 },
          down || run.phase === "print",
        );
      expose(run, dt, down);
      const { heads, prop } = composition(run);
      if (prior !== run.phase) {
        elapsed = 0;
        if (run.phase === "print" || run.phase === "done") {
          if (!still) scene.cameras.main.flash(160, 255, 237, 208);
          people.forEach((v, n) => {
            if (!turn && n !== run.candidate) return;
            scene.tweens.add({ targets: v, angle: still ? 0 : -3, duration: 240, ease: "Sine.easeOut" });
          });
        }
        prior = run.phase;
      }
      elapsed += dt;
      const done = run.phase === "done",
        wash = run.phase === "print";
      const status = captureState(run);
      const tag = run.phase + run.misfire + (run.effect ?? "") + (done ? String(status.stamp) : "");
      if (tag !== last) {
        last = tag;
        report(status);
      }
      people.forEach((v, n) => {
        const chosen = turn > 0 || n === run.candidate;
        v.setPosition(heads[n].x, heads[n].y + (turn ? 28 : 12))
          .setFrame(
            (turn ? route : n) +
              (chosen && (done || wash || (run.phase === "eyes" && run.focus > 0.45)) ? 3 : 0),
          )
          .setAlpha(done && !chosen ? 0.42 : 1);
      });
      hud.clear();
      icons.clear();
      if (turn === 2 && route === 0) {
        icons.lineStyle(1, 0xc8dbff, 0.55);
        for (let i = 0; i < 58; i++) {
          const x = (i * 71) % 480,
            y = (i * 31 + (still ? 0 : time * 0.19)) % 330;
          icons.lineBetween(x, y, x - 7, y + 15);
        }
      }
      if (turn) {
        icons.fillStyle(0x281832, 0.23).fillEllipse(prop.x, prop.y + 32, 76, 12);
        icons
          .fillStyle(0xffdda5)
          .fillCircle(prop.x, prop.y, 32)
          .lineStyle(3, 0x512740)
          .strokeCircle(prop.x, prop.y, 32);
        const { x, y } = prop;
        if (route === 0) {
          icons
            .fillStyle(0x462948)
            .fillRoundedRect(x - 22, y - 13, 44, 29, 5)
            .fillRect(x - 8, y - 18, 16, 8);
          icons
            .fillStyle(0xff8393)
            .fillCircle(x, y, 12)
            .fillStyle(0x443252)
            .fillCircle(x, y, 9)
            .fillStyle(0xffefd6)
            .fillCircle(x - 3, y - 3, 3);
        } else if (route === 1) {
          icons
            .lineStyle(5, 0x36476d)
            .beginPath()
            .arc(x, y, 17, Math.PI, Math.PI * 2)
            .strokePath();
          for (const dx of [-16, 16]) icons.fillStyle(0x36476d).fillRoundedRect(x + dx - 6, y - 2, 12, 20, 4);
        } else {
          for (const d of [-1, 1])
            icons
              .fillStyle(0xfff7cb)
              .fillRect(x + 20 * d - (d === 1 ? 20 : 0), y - 15, 20, 31)
              .lineStyle(2, 0x437865)
              .strokeRect(x + 20 * d - (d === 1 ? 20 : 0), y - 15, 20, 31)
              .lineBetween(x + d * 5, y - 4, x + d * 16, y - 4)
              .lineBetween(x + d * 5, y + 3, x + d * 13, y + 3);
        }
      }
      toolName?.setVisible(revealed && preparing());
      if (wash || done) {
        caption.setX(240);
        if (run.tone >= 2) hud.fillStyle(run.tone === 2 ? 0xffad4b : 0x558dff, 0.22).fillRect(0, 0, 480, 300);
        const remaining = (1 - run.wash) * 480;
        if (wash) {
          const start = run.tone === 3 ? 0 : 480 - remaining;
          hud.fillStyle(0x421531, 0.79).fillRect(start, 0, remaining, 300);
          for (const x of [50, 430]) {
            hud.fillStyle(x === 50 ? 0xffcf6a : 0xbee7ff).fillCircle(x, 149, 27);
            hud
              .fillStyle(0x3f253e)
              .fillTriangle(
                x + (x === 50 ? 10 : -10),
                149,
                x + (x === 50 ? -7 : 7),
                138,
                x + (x === 50 ? -7 : 7),
                160,
              );
          }
          hud
            .fillStyle(0xfadcc6)
            .fillRoundedRect(20, 231, 440, 8, 4)
            .fillStyle(0xf46d83)
            .fillRoundedRect(20, 231, 440 * run.wash, 8, 4);
          caption.setText(run.tone ? "끝까지 밀어 주세요" : "햇살 →   인화   ← 달빛").setVisible(true);
        } else {
          hud.lineStyle(15, 0xffefd0).strokeRect(0, 0, 480, 300);
          if (turn)
            caption
              .setText((status.stamp >= 4 ? "★ " : "") + tones[run.tone] + " 필름 · " + cast[route].name)
              .setVisible(true);
          else labels.forEach((v, n) => v.setColor(n === run.candidate ? "#ffd47a" : "#baaeb9"));
          if (!still && elapsed < 900)
            for (let i = 0; i < 14; i++) {
              const angle = i * 2.4,
                r = elapsed * 0.124 + 24,
                p = heads[turn ? 0 : run.candidate];
              hud
                .fillStyle(0xffed99, 1 - elapsed / 920)
                .fillCircle(p.x + Math.sin(angle) * r, p.y + Math.cos(angle) * r, 4);
            }
        }
        return;
      }
      const list = run.phase === "prop" ? [prop] : heads;
      for (const [n, p] of list.entries()) {
        const active = run.focus > 0 && (turn || run.candidate === n);
        const radius = focusRadius(run) + (still ? 0 : 2 * Math.sin(time / 260));
        hud.lineStyle(5, 0x301a36, 0.42).strokeCircle(p.x, p.y, radius);
        hud.lineStyle(2, active ? 0x93ffdf : 0xffefc0).strokeCircle(p.x, p.y, radius);
        if (active)
          hud
            .lineStyle(7, 0x8cffe2)
            .beginPath()
            .arc(p.x, p.y, radius, -Math.PI / 2, Math.PI * (2 * run.focus - 0.5), false)
            .strokePath();
      }
      const pos = focused ? run.reticle : { x: 240, y: 148 };
      hud
        .lineStyle(3, 0xffffff)
        .lineBetween(pos.x - 11, pos.y, pos.x + 11, pos.y)
        .lineBetween(pos.x, pos.y - 11, pos.x, pos.y + 11);
      if (!revealed) {
        caption.setText("화면을 눌러 빛 확인").setVisible(true);
        return;
      }
      if (toolName && event) {
        const { start, end, y } = lever;
        const x = start + (end - start) * (run.effect ? 1 : pull);
        hud.fillStyle(0x341c3e, 0.93).fillRoundedRect(12, y - 28, 252, 56, 28);
        hud
          .fillStyle(run.effect ? 0x74f2be : 0xffebbb)
          .fillRoundedRect(62, y - 3, 128, 6, 3)
          .fillTriangle(185, y - 12, 202, y, 185, y + 12);
        hud.fillStyle(run.effect ? 0x74f2be : 0xffc87f).fillRoundedRect(x - 49, y - 22, 98, 44, 22);
        toolName.setX(x).setText((run.effect ? "✓ " : "") + event.tool);
        caption.setX(372).setY(y);
      }
      caption
        .setText(!turn ? "눈높이에 꾹" : run.phase === "prop" ? "① 소품에 초점" : "얼굴을 따라 꾹")
        .setVisible(true);
    };
  };
}
