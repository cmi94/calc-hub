import { watchGuide } from "../guide";
import * as Phaser from "phaser";
import { paintStreet, paintGuest } from "./art";
import { guestAge, indexOfGuest, need, type Shift } from "./engine";

// Side-on camera with a fixed pixel grid. Each location has its own moving landmark.
function landmark(c: CanvasRenderingContext2D, w: number, level: number, t: number) {
  const box = (x: number, y: number, a: number, b: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(Math.floor(x), Math.floor(y), a, b);
  };
  if (level === 1) {
    for (let x = 0; x < w; x += 15) {
      const y = 23 + Math.round(Math.sin(x / 32) * 3);
      box(x, y, 15, 1, "#452338");
      box(x + 5, y, 1, 3, "#452338");
      box(x + 3, y + 3, 5, 8, "#972f34");
      box(x + 2, y + 4, 7, 6, "#f75b37");
      box(x + 3, y + 4, 4, 5, "#ffc55c");
      box(x + 5, y + 11, 1, 3, "#c83942");
    }
  }
  if (level === 2) {
    box(0, 64, w, 4, "#393065");
    const x = Math.round(w + 280 - ((t * 32) % (w + 550)));
    for (let j = 0; j < 4; j++) {
      const a = x - j * 65;
      box(a, 43, 64, 21, "#4c4a6c");
      box(a + 1, 44, 62, 18, "#d9dfeb");
      box(a + 1, 57, 62, 3, "#27899f");
      for (let m = 0; m < 5; m++) {
        box(a + m * 12 + 3, 47, 9, 8, "#383e65");
        box(a + m * 12 + 4, 48, 7, 5, "#ffcb88");
      }
    }
  }
  if (level === 3) {
    box(0, 52, w, 23, "#494584");
    for (let x = 0; x < w; x += 6) {
      box(x, 52, 2, 9, "#332856");
      box(x, 54, 2, 2, "#ffb662");
      box(x + Math.round(Math.sin(t + x) * 2), 63 + (x % 11), 4, 1, x % 4 ? "#f29b92" : "#8a97e1");
    }
    box(0, 51, w, 3, "#332856");
    box(0, 51, w, 1, "#ffc176");
    for (let x = 0; x < w; x++) {
      const y = 32 + 17 * (1 - Math.pow(((x % 60) - 30) / 30, 2));
      box(x, y, 1, 1, "#ffca8d");
      if (x % 6 === 0) box(x, y + 1, 1, 51 - y, "#c37895");
    }
    for (let x = 0; x < w; x += 60) box(x - 1, 29, 3, 23, "#423564");
  }
}
export type StageBridge = {
  read: () => Shift;
  advance: (ms: number) => void;
  key: (n: number) => void;
  ready: () => void;
  paused: () => boolean;
};
export function mountStage(parent: HTMLDivElement, bridge: StageBridge) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const size = () => Math.max(160, Math.round(parent.clientWidth / (Math.max(1, parent.clientHeight) / 94)));
  class Street extends Phaser.Scene {
    private street!: Phaser.Textures.CanvasTexture;
    private frame!: Phaser.GameObjects.Image;
    private last = -Infinity;
    private line: { ticket: number; who: number; x: number; y: number; opacity: number; leaving: boolean }[] =
      [];
    private previous?: Shift;
    create() {
      this.street = this.textures.createCanvas("street", size(), 94)!;
      this.frame = this.add.image(0, 0, "street").setOrigin(0);
      // Phaser may emit a queued DOM key again during the same frame. One press, one action.
      const handled = new WeakSet<KeyboardEvent>();
      this.input.keyboard?.on("keydown", (ev: KeyboardEvent) => {
        if (handled.has(ev)) return;
        handled.add(ev);
        if (
          this.game.isPaused ||
          ev.repeat ||
          ev.altKey ||
          ev.ctrlKey ||
          ev.metaKey ||
          document.querySelector("[data-cart][open]") ||
          (ev.target instanceof Element && (!ev.target.isConnected || ev.target.closest("dialog"))) ||
          ev.target instanceof HTMLInputElement
        )
          return;
        if (/^[1-4]$/.test(ev.key)) bridge.key(Number(ev.key) - 1);
        if (ev.key === "Escape") bridge.key(-1);
      });
      bridge.ready();
    }
    update(time: number, delta: number) {
      bridge.advance(delta);
      if (time - this.last < 48) return;
      this.last = time;
      if (!parent.clientHeight) return;
      const w = size();
      if (this.street.width !== w) {
        this.scale.resize(w, 94);
        this.street.setSize(w, 94);
        this.frame.setTexture("street");
      }
      const s = bridge.read(),
        c = this.street.context,
        at = indexOfGuest(s),
        order = s.orders[at];
      const t = reduced.matches || bridge.paused() ? 0 : time / 1000;
      paintStreet(c, w, 94, t);
      landmark(c, w, s.shop.level, t);
      if (!s.opened || !order) {
        this.line = [];
        this.previous = undefined;
        this.street.refresh();
        return;
      }
      // Only draw visitors who have already joined the queue.
      if (this.previous?.shop.day !== s.shop.day || this.previous.shop.level !== s.shop.level) this.line = [];
      this.previous = s;
      const queue = s.orders.slice(at + 1);
      const slots = queue.length;
      const room = w / 2 - 56;
      const step = Math.min(27, (room - 6) / Math.max(1, slots - 1));
      this.line = this.line.filter((p) => p.ticket > s.orders[at].ticket);
      for (const o of queue)
        if (!this.line.some((row) => row.ticket === o.ticket))
          this.line.push({ ticket: o.ticket, who: o.who, x: -14, y: 88, opacity: 0, leaving: false });
      for (const p of this.line) {
        const pos = queue.findIndex((o) => o.ticket === p.ticket);
        p.leaving = pos < 0;
        const dest = p.leaving ? -18 : w / 2 - 60 - step * pos;
        p.x = reduced.matches ? dest : p.x + (dest - p.x) * (p.leaving ? 0.15 : 0.28);
        p.opacity = reduced.matches ? 1 : Math.min(1, p.opacity + 0.19);
        p.y = 91 - Math.max(0, pos) * 2;
      }
      this.line = this.line.filter((p) => !p.leaving || p.x > -14);
      for (const p of [...this.line].sort((a, b) => a.y - b.y)) {
        c.save();
        c.globalAlpha = p.opacity;
        c.translate(Math.round(p.x), p.y + Math.round(Math.sin(t * 8 + p.who)));
        const zoom = Math.min(0.76, Math.max(0.44, (step + 10) / 40));
        c.scale(p.leaving ? -zoom : zoom, zoom);
        paintGuest(c, 0, 0, t, p.who, false);
        c.restore();
      }
      const enter = reduced.matches ? 0 : Math.max(0, 1 - guestAge(s) / 300);
      paintGuest(c, w / 2 - 28 - Math.round(40 * enter), 94, t, order.who, !need(s));
      if (s.lastPack?.buyer === at && (s.elapsed - s.lastPack.at < 900 || !need(s))) {
        const slide = reduced.matches ? 0 : Math.max(0, 1 - (s.elapsed - s.lastPack.at) / 280);
        const x = Math.round(w / 2 - 19),
          y = Math.round(71 + slide * 25);
        c.fillStyle = "#402039";
        c.fillRect(x, y, 14, 19);
        c.fillStyle = "#edbd7b";
        c.fillRect(x + 1, y + 1, 12, 17);
        c.fillStyle = "#fff1c9";
        c.fillRect(x + 1, y + 1, 12, 3);
        c.fillStyle = "#a8552c";
        c.fillRect(x + 5, y + 8, 6, 4);
        c.fillRect(x + 3, y + 7, 2, 6);
        c.fillStyle = "#fff4c8";
        c.fillRect(x + 9, y + 9, 1, 1);
      }
      if (s.gifts[at] === 1) {
        const x = Math.round(w / 2 - 32),
          y = 21 + Math.round(Math.sin(t * 4) * 2);
        ["01100110", "11111111", "11111111", "01111110", "00111100", "00011000"].forEach((row, j) => {
          for (let k = 0; k < row.length; k++)
            if (row[k] === "1") {
              c.fillStyle = j === 1 && k === 1 ? "#fff7ef" : "#ff5159";
              c.fillRect(x + k, y + j, 1, 1);
            }
        });
      }
      if (s.festival) {
        for (let k = 1; k < 12; k++) {
          const x = Math.floor((k * w) / 12),
            y = 12 + ((k * 9) % 21);
          c.fillStyle = k % 2 ? "#fff2a7" : "#9ef7f7";
          c.fillRect(x, y, 1, 1);
          if (Math.cos(k + t * 2) > 0.45) {
            c.fillRect(x - 1, y, 3, 1);
            c.fillRect(x, y - 2, 1, 5);
          }
        }
      }
      this.street.refresh();
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: size(),
    height: 94,
    scene: Street,
    banner: false,
    pixelArt: true,
    roundPixels: true,
    audio: { noAudio: true },
    input: { touch: false, mouse: false },
    fps: { target: 60 },
    backgroundColor: "#494584",
  });
  const stopGuide = watchGuide(game);
  return () => {
    stopGuide();
    game.destroy(true);
  };
}
