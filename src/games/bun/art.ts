export function paintStreet(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const mid = Math.floor(w / 2),
    ink = "#242548",
    slate = "#424779";
  const frost = "#e4ecff",
    ice = "#aebfea",
    shade = "#808fc9",
    gold = "#ffda8f";
  const rect = (x: number, y: number, a: number, b: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), a, b);
  };
  function disk(x: number, y: number, radius: number, color: string) {
    for (let i = -radius; i <= radius; i++) {
      const d = Math.round(Math.sqrt(radius * radius - i * i));
      rect(x - d, y + i, 2 * d + 1, 1, color);
    }
  }
  function lampGlow(x: number, y: number) {
    for (const r of [18, 12, 8]) disk(x, y, r, "#ffbf6724");
  }
  let seed = 938;
  function pick(n: number) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed * n) / 2147483647);
  }
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  // Blue hour above the hill and the red beacon on the ridge.
  ["#454780", "#555996", "#6669a8", "#7979b7", "#9686bf", "#bc94c3", "#e6a8bc", "#f3beb6"].forEach(
    (color, i) => rect(0, i * 6, w, 6, color),
  );
  for (let i = 0; i < w / 8; i++) rect(pick(w), 7 + pick(24), 1, 1, "#e5dbff");
  const moon = mid - 9;
  disk(moon, 18, 14, "#ffe7b314");
  disk(moon, 18, 9, "#ffe8bd33");
  disk(moon, 18, 6, "#fff3ce");
  rect(moon - 3, 15, 2, 1, "#f8dbb9");
  rect(moon + 1, 19, 3, 2, "#f8dbb9");
  for (let i = 0; i < w / 26; i++) {
    const x = pick(w),
      y = 23 + pick(14);
    rect(x, y, 12 + pick(20), 1, "#ffc9cb6b");
    rect(x + 6, y - 1, 7 + pick(8), 1, "#ffc9cb54");
  }
  const tower = mid + 19;
  for (let i = 0; i < w; i += 3) {
    const y = Math.floor(43 - 8 * Math.cos((i - tower) / 26) + Math.sin(i / 6));
    rect(i, y, 3, 62 - y, "#7c74aa");
  }
  rect(tower - 1, 22, 3, 14, "#7c74aa");
  rect(tower, 13, 1, 16, "#665d91");
  rect(tower - 3, 20, 7, 4, "#645c91");
  rect(tower - 2, 21, 5, 1, "#ffd8a5");
  rect(tower, 12, 1, 2, "#ff928e");
  for (let x = -3; x < w; ) {
    const a = 9 + pick(14),
      y = 39 + pick(15);
    rect(x, y, a, 65 - y, "#555589");
    rect(x, y, 4, 65 - y, slate);
    rect(x + 3, y - 2, 4, 2, "#555589");
    rect(x, y, a, 1, "#999aca");
    for (let j = x + 5; j < x + a - 1; j += 4)
      for (let k = y + 3; k < 62; k += 5) rect(j, k, 2, 2, pick(4) ? "#7678aa" : "#ffc990");
    x += a - 1;
  }
  rect(0, 64, w, h - 64, "#a4b4e0");
  rect(0, 68, w, 6, "#7587be");
  rect(0, 74, w, 2, shade);
  rect(0, 76, w, h - 76, "#c6d6f4");
  for (let i = 0; i < w / 2; i++) {
    const y = 65 + pick(h - 65);
    rect(pick(w), y, 1 + pick(7), 1, y < 76 ? "#acbeeb" : pick(2) ? ice : frost);
  }
  // Sagging wires, drawn in pixel steps instead of antialiased strokes.
  const pole = w - 25;
  for (let x = 0; x < w; x++) {
    const u = (x - 7) / (pole - 7);
    const y = 3 + 5 * u + 10 * u * (1 - u);
    rect(x, y, 1, 1, "#38385f");
    rect(x, y + 2 + 5 * u * (1 - u), 1, 1, "#414066");
  }
  rect(pole, 8, 3, 59, ink);
  rect(pole + 1, 10, 1, 56, slate);
  for (const y of [10, 14]) {
    rect(pole - 7, y, 16, 2, ink);
    for (const a of [-5, 5]) rect(pole + a, y - 2, 2, 2, slate);
  }
  // Warm shop windows, shelves, a striped valance and uneven snow on the eaves.
  function shop(x: number, y: number, width: number, paint: string) {
    rect(x, y, width, 68 - y, ink);
    rect(x + 2, y, width - 4, 65 - y, slate);
    const glass = y + 18;
    for (let k = x + 4; k < x + width - 9; k += 12) {
      rect(k - 1, glass - 1, 12, 65 - glass, ink);
      rect(k, glass, 10, 62 - glass, "#ef925f");
      rect(k, glass + 1, 10, 57 - glass, gold);
      rect(k + 1, glass + 1, 8, 2, "#ffefba");
      rect(k + 1, glass + 4, 2, 4, "#fff3ce88");
      for (let j = 0; j < 3; j++) {
        const size = 2 + pick(3);
        rect(k + 1 + j * 3, 60 - size, 2, size, ["#af5955", "#77608a", "#c06e50"][pick(3)]);
      }
      rect(k, 60, 10, 1, "#974862");
      rect(k + 3, 68, 7, 1, "#ffdcaa88");
      rect(k, 70 + pick(3), 5, 1, "#ffb59380");
    }
    rect(x - 1, y + 1, width + 2, 12, ink);
    rect(x, y + 2, width, 10, paint);
    for (let k = 0; k < width; k += 5) {
      const light = k % 10 === 0;
      rect(x + k, y + 13, 5, 3, light ? "#ffdcac" : "#ef7459");
      rect(x + k, y + 16, 5, 1, light ? "#c18578" : "#ae4654");
    }
    rect(x - 2, y - 2, width + 4, 3, ice);
    rect(x - 2, y - 3, width + 4, 2, frost);
    for (let k = 0; k < width; k += 8) {
      rect(x + k, y - 4, 4 + pick(5), 1, frost);
      rect(x + k + 2, y, 2, 1 + pick(3), ice);
    }
    rect(x - 1, 66, width + 1, 2, ice);
    rect(x + 1, 65, 9, 1, frost);
  }
  const edge = Math.max(36, mid - 63);
  function house(x: number, y: number) {
    rect(x, y, 50, 67 - y, ink);
    rect(x + 1, y, 48, 65 - y, slate);
    rect(x + 35, y - 9, 7, 9, ink);
    rect(x + 34, y - 10, 9, 2, ice);
    rect(x - 1, y - 2, 52, 5, ink);
    rect(x - 1, y - 4, 52, 3, ice);
    rect(x, y - 5, 50, 2, frost);
    for (let j = 0; j < 3; j++) {
      const a = x + 4 + j * 15;
      rect(a, y + 6, 12, 11, ink);
      rect(a + 1, y + 7, 10, 9, j === 1 ? "#fdbe83" : "#6976a9");
      rect(a + 1, y + 7, 10, 2, j === 1 ? "#dc8864" : shade);
      rect(a + 5, y + 7, 1, 9, ink);
      rect(a - 1, y + 17, 14, 1, ice);
    }
    rect(x + 5, 49, 14, 16, ink);
    rect(x + 7, 50, 10, 15, "#555589");
    rect(x + 14, 56, 2, 1, gold);
    rect(x + 21, 53, 28, 12, ink);
    for (let i = 0; i < 6; i++) rect(x + 22 + i * 5, 53, 3, 12, "#38385f");
    rect(x + 20, 52, 30, 2, ice);
    rect(x, 65, 50, 2, ice);
  }
  if (edge > 50) {
    house(edge - 100, 24);
    house(w - edge + 50, 28);
    if (edge > 100) {
      shop(edge - 150, 34, 50, "#983f57");
      shop(w - edge + 100, 32, 50, "#276378");
    }
  }
  shop(edge - 50, 29, 50, "#276378");
  shop(w - edge, 33, 50, "#983f57");
  // Hand-lettered 문구점.
  const letters = [
    [62, 34, 62, 0, 127, 4, 32, 63],
    [62, 2, 2, 2, 127, 8, 8, 8],
    [121, 17, 43, 69, 0, 63, 33, 63],
  ];
  letters.forEach((rows, i) =>
    rows.forEach((bits, j) => {
      for (let k = 0; k < 7; k++) if (bits & (64 >> k)) rect(edge - 31 + i * 9 + k, 32 + j, 1, 1, "#fff3ca");
    }),
  );
  // Noodle bowl emblem.
  const bowl = w - edge + 13;
  for (const dx of [-4, 0, 4]) {
    rect(bowl + dx, 36, 1, 2, gold);
    rect(bowl + dx + 1, 38, 1, 1, gold);
  }
  rect(bowl - 7, 40, 15, 1, "#fff3ca");
  rect(bowl - 5, 41, 11, 2, "#fff3ca");
  rect(bowl - 3, 43, 7, 1, gold);
  // Street lamp and a pool of reflected light.
  const post = edge + 4;
  rect(post, 24, 3, 55, ink);
  rect(post + 2, 25, 1, 52, "#66638a");
  rect(post - 2, 73, 7, 6, ink);
  rect(post - 3, 78, 9, 2, slate);
  rect(post, 22, 12, 2, ink);
  rect(post + 10, 23, 2, 4, ink);
  rect(post + 6, 26, 10, 3, ink);
  rect(post + 8, 25, 6, 1, ice);
  rect(post + 7, 29, 8, 4, gold);
  rect(post + 8, 29, 6, 3, "#fff9d3");
  lampGlow(post + 11, 31);
  rect(post + 1, 80, 22, 1, "#fff0c480");
  rect(post + 4, 81, 15, 1, "#fff0c4aa");
  rect(post + 8, 83, 6, 1, "#fff0c480");
  seed = 821;
  for (let i = 0; i < w * 0.43; i++) {
    const layer = i % 3;
    const x = pick(w) + Math.sin(t * 0.65 + i) * (2 + layer);
    const y = (pick(h) + (4 + layer * 4 + pick(3)) * t) % h;
    rect(x, y, i % 13 ? 1 : 2, i % 17 ? 1 : 2, ["#d5e3ff75", "#f0f6ffb0", "#ffffff"][layer]);
  }
  c.restore();
}
export function paintGuest(
  c: CanvasRenderingContext2D,
  x: number,
  bottom: number,
  t: number,
  variant: number,
  happy: boolean,
) {
  const ink = "#281d36",
    snow = "#fff9dc",
    gold = "#ffcd65";
  const red = ["#9b3051", "#e94a52", "#ff8263"];
  const mint = ["#205976", "#22999f", "#6ad7c4"];
  const plum = ["#583b85", "#9066cb", "#ce9ef4"];
  const honey = ["#aa512d", "#ef962c", "#ffce53"];
  const blue = ["#2e3469", "#4669a4", "#73a7d3"];
  const wool = ["#be826c", "#f5cd9e", snow];
  const [hat, scarf, coat, hair, glint] = (
    [
      [red, mint, honey, "#49273a", "#814345"],
      [mint, honey, blue, "#332139", "#634056"],
      [plum, red, mint, "#673638", "#a35646"],
      [honey, mint, red, "#f09842", "#ffcc7c"],
    ] as const
  )[variant];
  const cat = variant === 3,
    blink = (t + variant * 0.85 + 1.3) % 3.7 < 0.13;
  const lift = happy ? Math.round(1.5 + 1.5 * Math.sin(t * 13)) : +(Math.sin(t * 3 + variant) > 0.25);
  c.save();
  c.translate(Math.round(x), Math.round(bottom) - 55);
  const p = (color: string, a: number, b: number, w = 1, h = 1) => {
    c.fillStyle = color;
    c.fillRect(a, b, w, h);
  };
  const pair = (color: string, a: number, b: number, w = 1, h = 1) => {
    p(color, a, b, w, h);
    p(color, 1 - a - w, b, w, h);
  };
  const rows = (color: string, y: number, half: number[], xx = 0) =>
    half.forEach((w, i) => p(color, xx - w, y + i, 2 * w + 1));

  // Quilt seams and mitten cuffs at the counter.
  rows(ink, 40, [11, 14, 16, 17, 18, 19, 20, 20, 21, 21, 21, 21, 21, 21, 21]);
  rows(coat[0], 42, [13, 15, 16, 17, 18, 18, 19, 19, 19, 19, 19]);
  rows(coat[1], 45, [14, 16, 17, 18, 18, 18, 18, 18, 18]);
  pair(coat[2], 12, 46, 4, 2);
  pair(coat[0], 11, 49, 2, 5);
  p(coat[0], -1, 48, 3, 6);
  p(gold, 0, 52, 2, 2);
  for (const d of [-1, 1]) {
    const h = happy ? 45 - lift : 47,
      a = d * 16;
    rows(ink, h, [2, 4, 5, 5, 5, 4, 3, 2], a);
    rows(scarf[0], h + 1, [2, 3, 4, 4, 3, 2], a);
    rows(scarf[1], h + 1, [1, 3, 3, 3, 2], a);
    p(scarf[2], a - 2, h + 2, 3, 2);
    p(scarf[2], a - 2, h + 6, 5);
  }
  c.translate(0, -lift);
  // Scarf behind the chin, folded end over the coat.
  rows(ink, 37, [13, 15, 16, 17, 18, 18, 18, 17, 16, 14, 12, 8]);
  rows(scarf[0], 39, [14, 15, 16, 16, 16, 15, 14, 12, 8]);
  p(ink, 5, 45, 9, 10);
  p(scarf[0], 6, 45, 7, 9);
  p(scarf[1], 7, 47, 5, 6);
  p(snow, 7, 50, 5, 1);
  p(scarf[2], 7, 52, 5, 1);
  rows(scarf[1], 40, [13, 15, 16, 15, 14, 12, 8]);
  rows(scarf[2], 41, [14, 15, 11]);
  pair(scarf[0], 10, 42, 2, 4);
  pair(snow, 7, 42, 1, 4);
  p(scarf[2], -4, 45, 8);
  if (variant === 2) {
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const a = (16 - i) * d,
          b = 34 + 4 * i;
        rows(ink, b, [2, 3, 3, 3, 2, 1], a);
        rows(hair, b + 1, [1, 2, 2, 1], a);
        p(glint, a - 1, b + 1, 2);
        if (i === 2) p(gold, a - 2, b + 3, 5, 2);
      }
  }
  // Rounded head silhouette and tapered bangs.
  rows(
    ink,
    15,
    [
      14, 16, 17, 18, 18, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 18, 18, 17, 16, 14, 12, 10,
      7,
    ],
  );
  rows(hair, 17, [15, 16, 17, 17, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 17, 17, 16, 15, 13, 11, 8]);
  if (cat) {
    rows(glint, 21, [14, 15, 16, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 16, 16, 15, 14, 12, 10, 7]);
    for (const d of [-1, 1]) {
      for (let i = 0; i < 15; i++) {
        const a = d * (17 - Math.floor(i / 4));
        const r = Math.min(i >> 1, 18 - Math.abs(a));
        p(ink, a - 1 - r, 6 + i, 3 + 2 * r);
        if (i > 1) p(hair, a - r, 6 + i, 1 + 2 * r);
        if (i > 4) p("#df6b5c", a - r + 2, 6 + i, 2 * r - 3);
      }
    }
    pair(hair, 14, 26, 4, 2);
    pair(hair, 15, 29, 3, 1);
    rows(snow, 30, [2, 3, 5, 11, 14, 15, 14, 12, 10, 8, 5]);
    pair("#ae512c", 5, 22, 3, 3);
    p("#ae512c", -1, 22, 3, 4);
    pair(ink, 17, 34, 5);
    pair(ink, 18, 37, 3);
  } else {
    const skin = variant === 1 ? "#ffc695" : "#ffdaae";
    rows("#d97659", 21, [12, 13, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 14, 13, 11, 10, 7]);
    rows(skin, 23, [11, 12, 13, 13, 14, 14, 14, 14, 14, 14, 14, 14, 14, 13, 12, 11, 9, 6]);
    pair(ink, 16, 29, 3, 6);
    pair("#eb8b71", 16, 30, 2, 4);
    pair(skin, 16, 30, 2, 2);
    pair(glint, 16, 23, 1, 4);
    if (variant === 0) {
      pair(hair, 10, 21, 5, 5);
      pair(hair, 12, 25, 2, 3);
      p(hair, -12, 21, 24, 2);
      p(hair, -8, 23, 5, 2);
      p(hair, -4, 24, 4, 2);
      p(hair, 2, 22, 6, 3);
      p(glint, -7, 23, 3);
      p(glint, 4, 23, 2);
    } else if (variant === 1) {
      p(hair, -14, 21, 14, 3);
      p(hair, -13, 24, 8);
      p(hair, 5, 21, 9, 3);
      p(hair, 9, 24, 5);
      p(glint, -11, 22, 4);
    } else {
      pair(hair, 4, 22, 11, 2);
      pair(hair, 8, 24, 6);
      pair(hair, 11, 25, 3, 2);
      pair(glint, 7, 23, 4);
      p(gold, -14, 25, 3, 2);
    }
    pair("#a25547", 6, 26, 4);
  }
  pair("#fc8b78", 9, 33, 5, 2);
  pair("#ffb794", 10, 33, 2);
  if (variant === 1) {
    pair("#4b344a", 2, 28, 1, 5);
    pair("#4b344a", 12, 28, 1, 5);
    pair("#4b344a", 3, 27, 9);
    pair("#4b344a", 4, 34, 7);
    pair("#4b344a", 3, 33);
    pair("#4b344a", 11, 33);
    p("#4b344a", -2, 30, 5);
    pair(snow, 10, 28, 2);
  }
  if (happy) {
    pair(ink, 5, 29, 5, 2);
    pair(ink, 4, 30, 2, 2);
    pair(ink, 9, 30, 2, 2);
    rows(ink, 35, [3, 3, 2, 1]);
    p("#ff7066", -1, 37, 3);
  } else {
    if (blink) pair(ink, 5, 31, 5);
    else {
      pair(ink, 5, 28, 4, 5);
      pair(snow, 6, 28, 2, 2);
      pair("#834244", 6, 32, 2);
    }
    if (cat) {
      p("#a1424e", -1, 33, 3, 2);
      p(ink, 0, 35);
      pair(ink, 1, 36, 3);
      pair(ink, 4, 35);
    } else {
      p(ink, -2, 36, 5);
      pair(ink, 3, 35);
    }
  }
  // Pompoms, contrast stitches and turned-up ribbed brim.
  const bobble = (a: number) => {
    rows(ink, 0, [2, 4, 5, 5, 6, 6, 5, 5, 4, 2], a);
    rows(wool[1], 1, [2, 3, 4, 5, 5, 4, 3, 2], a);
    rows(snow, 1, [1, 3, 4, 4, 3, 2], a - 1);
    p(snow, a + 3, 5, 2);
  };
  if (variant === 2) {
    bobble(-12);
    bobble(12);
  } else bobble(variant === 1 ? -4 : 0);
  const k = cat ? 5 : 0;
  rows(
    ink,
    6,
    [6, 10, 13, 15, 16, 17, 18, 18, 19, 19, 19, 19].map((v) => v - k),
  );
  rows(
    hat[0],
    7,
    [6, 10, 12, 14, 15, 16, 17, 17, 17, 17].map((v) => v - k),
  );
  rows(
    hat[1],
    7,
    [5, 9, 11, 13, 14, 15, 16, 16, 16].map((v) => v - k),
    -1,
  );
  p(hat[2], -9 + k, 9, 7 - k, 2);
  p(hat[2], -13 + k, 11, 4, 2);
  for (let a = -12 + k; a <= 12 - k; a += 6) {
    p(snow, a, 12);
    p(snow, a - 1, 13, 3);
    p(snow, a, 14);
    p(hat[0], a + 2, 13, 2);
  }
  const brim = variant === 1 ? wool : hat;
  rows(
    ink,
    15,
    [18, 20, 20, 20, 20, 20, 19, 17].map((v) => v - k),
  );
  rows(
    brim[0],
    16,
    [17, 18, 18, 18, 18, 17].map((v) => v - k),
  );
  p(brim[1], -18 + k, 17, 34 - 2 * k, 4);
  p(brim[2], -17 + k, 16, 32 - 2 * k);
  for (let a = -16 + k; a < 16 - k; a += 4) {
    p(brim[0], a, 18, 1, 3);
    p(brim[2], a + 1, 17, 2, 2);
  }
  p("#875045", 8 - k, 17, 7, 5);
  p(snow, 8 - k, 16, 6, 5);
  p(red[1], 9 - k, 18, 4);
  p(red[1], 10 - k, 17, 2, 3);
  c.restore();
}
export function pastry(
  el: HTMLCanvasElement,
  stage: "empty" | "oiled" | "cooking" | "ready" | "burn",
  menu = 0,
  grams = 0,
) {
  const c = el.getContext("2d")!;
  c.clearRect(0, 0, 58, 34);
  const [dark, rim, side, base, sun, spark] = {
    empty: ["#161422", "#726174", "#1b1927", "#373140", "#514757", "#756373"],
    oiled: ["#231c28", "#b58751", "#372833", "#634532", "#f2b346", "#fff6a4"],
    cooking: ["#663e38", "#bd815a", "#e6ae77", "#ffe5ad", "#fff2d7", "#fffbdb"],
    ready: ["#662e24", "#a44118", "#df7420", "#ffa933", "#ffd968", "#fff1b2"],
    burn: ["#150f22", "#2e1b27", "#512c2a", "#734134", "#9a5240", "#db8451"],
  }[stage];
  const box = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  function shape(col: string, points: number[][]) {
    c.fillStyle = col;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
  }
  const outline = [
    [4, 12],
    [7, 12],
    [7, 9],
    [11, 9],
    [11, 7],
    [17, 7],
    [17, 5],
    [23, 5],
    [23, 2],
    [31, 2],
    [31, 4],
    [36, 4],
    [36, 7],
    [40, 7],
    [40, 10],
    [44, 10],
    [44, 12],
    [47, 12],
    [47, 10],
    [51, 10],
    [51, 7],
    [56, 7],
    [56, 12],
    [54, 12],
    [54, 16],
    [52, 16],
    [52, 19],
    [54, 19],
    [54, 23],
    [56, 23],
    [56, 28],
    [51, 28],
    [51, 26],
    [47, 26],
    [47, 23],
    [44, 23],
    [44, 25],
    [40, 25],
    [40, 27],
    [36, 27],
    [36, 29],
    [31, 29],
    [31, 32],
    [22, 32],
    [22, 30],
    [15, 30],
    [15, 28],
    [10, 28],
    [10, 25],
    [6, 25],
    [6, 22],
    [3, 22],
    [3, 19],
    [1, 19],
    [1, 15],
    [4, 15],
  ];
  shape(dark, outline);
  c.save();
  c.translate(2, 2);
  c.scale(0.93, 0.88);
  shape(side, outline);
  c.restore();
  box(10, 11, 30, 12, base);
  box(7, 13, 35, 8, base);
  box(12, 9, 25, 15, base);
  box(16, 7, 18, 18, base);
  box(5, 16, 8, 4, base);
  box(19, 7, 14, 2, sun);
  box(14, 9, 12, 2, sun);
  box(10, 11, 6, 2, sun);
  box(8, 13, 4, 2, spark);
  box(18, 9, 6, 1, spark);
  box(12, 14, 4, 5, dark);
  box(13, 14, 2, 2, spark);
  box(7, 20, 4, 1, rim);
  box(11, 21, 3, 1, rim);
  box(14, 20, 1, 1, rim);
  box(16, 19, 3, 2, side);
  for (let i = 0; i < 10; i++)
    box(20 + (i < 5 ? Math.floor(i / 2) : Math.floor((10 - i) / 2)), 8 + i * 2, 2, 2, rim);
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 3; j++) {
      const x = 25 + j * 6 + (k % 2) * 3,
        y = 11 + k * 5;
      if (x > 38) continue;
      box(x, y, 2, 2, sun);
      box(x + 2, y + 1, 2, 3, side);
      box(x, y + 3, 2, 1, rim);
    }
  box(23, 23, 7, 2, side);
  box(23, 21, 4, 2, rim);
  box(22, 25, 4, 2, rim);
  box(46, 15, 3, 6, base);
  box(48, 13, 3, 3, sun);
  box(50, 11, 3, 2, base);
  box(48, 20, 3, 2, base);
  box(50, 22, 3, 2, rim);
  if (stage === "oiled") {
    for (const [x, y] of [
      [14, 19],
      [25, 8],
      [35, 16],
      [46, 13],
    ]) {
      box(x - 3, y, 7, 2, "#df8a30");
      box(x - 1, y - 1, 3, 4, "#fff9b1");
      box(x, y - 3, 1, 8, "#ffef84");
    }
  }
  if (stage === "cooking") {
    // The open mould shows a spoonful before the player turns the fish.
    const [edge, filling, glint] = [
      ["#5c1b37", "#a43a50", "#f59383"],
      ["#b87428", "#ffca41", "#fffad3"],
      ["#68335e", "#c778ab", "#fada7f"],
      ["#bc5b16", "#ff922e", "#fff696"],
      ["#94351d", "#f4562e", "#ffda70"],
    ][menu];
    const radius = grams === 20 ? 13 : grams === 15 ? 10 : 7;
    box(18, 10, 22, 14, base);
    box(21, 8, 15, 18, base);
    if (grams) {
      box(29 - radius, 13, radius * 2, 8, edge);
      box(32 - radius, 11, radius * 2 - 6, 12, edge);
      box(30 - radius, 14, radius * 2 - 2, 6, filling);
      box(33 - radius, 12, radius * 2 - 8, 9, filling);
      for (let i = 0; i < grams / 5; i++) {
        box(32 - radius + i * 5, 14 + (i % 2) * 3, 3, 2, glint);
        box(33 - radius + i * 5, 16 + (i % 2) * 3, 2, 1, menu === 4 ? "#507a3a" : edge);
      }
    } else {
      box(20, 13, 17, 8, side);
      box(22, 11, 13, 12, side);
      box(22, 14, 13, 6, sun);
      box(24, 13, 9, 8, sun);
      box(27, 13, 3, 8, rim);
      box(24, 16, 9, 2, rim);
    }
  }
  if (stage === "burn") {
    box(10, 13, 2, 2, dark);
    box(14, 13, 2, 2, dark);
    box(12, 15, 2, 2, dark);
    box(10, 17, 2, 2, dark);
    box(14, 17, 2, 2, dark);
  }
}
