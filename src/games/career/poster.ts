import type Phaser from "phaser";

// Paint the small props to a scene-owned texture. Phaser supplies the clock,
// input conversion, scaling and texture lifetime on desktop and touch screens.
export function poster(scene: Phaser.Scene, width: number, height: number) {
  const texture = scene.textures.createCanvas("illustration", width * 2, height * 2)!;
  // A speech bubble can wrap and move the stage without resizing it. Refresh
  // Phaser's page-to-world transform before it reads each new gesture.
  const refresh = () => scene.scale.updateBounds();
  const canvas = scene.game.canvas;
  for (const type of ["mousedown", "touchstart", "pointerdown"]) {
    canvas.addEventListener(type, refresh, { capture: true, passive: true });
    scene.events.once("shutdown", () => canvas.removeEventListener(type, refresh, true));
  }
  scene.add.image(0, 0, "illustration").setScale(0.5).setOrigin(0);
  const c = texture.context;
  c.scale(2, 2);
  const ink = "#28263e";
  function box(x: number, y: number, w: number, h: number, color: string, r = 0, edge = 0, line = ink) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
    if (edge) {
      c.lineWidth = edge;
      c.strokeStyle = line;
      c.stroke();
    }
  }
  function dot(x: number, y: number, r: number, color: string, edge = 0) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    if (edge) {
      c.lineWidth = edge;
      c.strokeStyle = ink;
      c.stroke();
    }
  }
  function shadow(x: number, y: number, w = 30) {
    c.beginPath();
    c.ellipse(x, y, w, 7, 0, 0, Math.PI * 2);
    c.fillStyle = "#59393148";
    c.fill();
  }
  function line(x: number, y: number, x2: number, y2: number, color: string, w = 3) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.lineCap = "round";
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function text(str: string, x: number, y: number, color = ink, size = 20) {
    c.font = "900 " + size + "px 'Malgun Gothic','Apple SD Gothic Neo',sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(str, x, y);
  }
  function person(x: number, y: number, shirt: string, phase: number, variant = 0, walk = 0, scale = 1) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    shadow(0, 0, 24);
    c.translate(0, Math.round(Math.sin(phase) * 1.3));
    const hair = ["#383147", "#944b30", "#424479", "#d97b36", "#5c4444", "#454259"][variant % 6];
    for (const d of [-1, 1]) {
      box(7 * d - 5, -13, 11, 13 + Math.round(walk * d), ink, 3);
      box(7 * d - 5, -5 + Math.round(walk * d), 11, 4, "#f7eccc", 2);
      dot(14 * d, -19 + Math.round(walk * d), 6, "#ffcf9e", 2);
    }
    box(-14, -34, 28, 24, shirt, 7, 3);
    line(-6, -33, 0, -25, "#fff6e6", 3);
    line(6, -33, 0, -25, "#fff6e6", 3);
    box(-3, -24, 7, 9, "#fff4cd", 1, 1.3);
    line(-1, -21, 2, -21, "#6388b9", 1.5);
    if (variant % 3 === 1) dot(-16, -59, 11, hair, 2.5);
    if (variant % 3 === 2) {
      dot(-21, -43, 9, hair, 2);
      dot(21, -43, 9, hair, 2);
    }
    box(-22, -66, 44, 36, hair, 14, 3);
    box(-20, -56, 40, 27, "#ffdaae", 11, 2.7);
    box(-19, -62, 37, 12, hair, 6);
    box(-19, -58, 10, 13, hair, 5);
    box(-5, -59, 8, 12, hair, 3);
    for (const d of [-1, 1]) {
      box(d * 8 - 2, -45, 4, 7, ink, 2);
      box(d * 14 - 3, -39, 7, 4, "#f39172", 2);
      if (variant === 4) {
        box(9 * d - 7, -48, 14, 11, "#fff1dc55", 3, 1.7);
        line(-2, -44, 2, -44, ink, 1.6);
      }
    }
    line(-2, -35, 2, -35, "#924a41", 1.5);
    if (variant === 3) {
      box(-23, -70, 45, 14, "#ffc451", 8, 2);
      box(-26, -59, 52, 5, "#eda642", 2, 1.5);
    }
    if (variant === 0) {
      line(-13, -60, -6, -61, "#746b87", 3);
      line(-11, -56, -8, -57, "#746b87", 2);
    }
    c.restore();
  }
  function plant(x: number, y: number, scale = 1, flower = false) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    line(0, -12, 0, -47, "#27665b", 4);
    for (let i = 0; i < 4; i++) {
      const d = i % 2 ? 1 : -1;
      line(0, -19 - i * 5, d * 13, -28 - i * 5, "#357a5f", 5);
      dot(d * 12, -29 - i * 5, 9, i % 2 ? "#68b36f" : "#7cc982", 1.8);
    }
    dot(0, -47, 9, "#a9d976", 2);
    if (flower) {
      for (const d of [-1, 1]) {
        dot(d * 10, -44 + d * 4, 6, "#f99174", 1.5);
        dot(d * 10, -44 + d * 4, 2, "#ffe28a");
      }
    }
    box(-13, -20, 26, 20, "#be654b", 3, 2.5);
    box(-16, -23, 32, 7, "#f69c70", 2, 2);
    c.restore();
  }
  function keys(key: (e: KeyboardEvent) => void) {
    const el = scene.game.canvas;
    el.addEventListener("keydown", key);
    scene.events.once("shutdown", () => el.removeEventListener("keydown", key));
  }
  function spark(x: number, y: number, t: number) {
    if (t < 0 || t > 1) return;
    c.save();
    c.globalAlpha = 1 - t;
    for (let i = 0; i < 11; i++) {
      const a = (Math.PI * 2 * i) / 11,
        r = 19 + 52 * t;
      box(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r - 30 * t,
        6,
        9,
        ["#ffd047", "#fb6b58", "#49ceb5", "#fff"][i % 4],
        1,
      );
    }
    c.restore();
  }
  return {
    c,
    box,
    dot,
    line,
    person,
    shadow,
    plant,
    text,
    keys,
    spark,
    ink,
    finish: () => texture.refresh(),
  };
}
