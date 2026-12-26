import { afterEach, expect, it, vi } from "vitest";
import type Phaser from "phaser";
import { games, recentKey, type Slug } from "./catalog";
import { watchGuide } from "./guide";
import { eraseProgress, resetContents } from "./resetGame";
import { career } from "./career/engine";
import { home } from "./home/engine";

const saves: Record<Slug, string[]> = {
  bungeoppang: ["dgy:night-bus:v1"],
  career: [career.legacyKey, career.key],
  home: [home.legacyKey, home.key],
  dealer: ["dagyesan.dealer.v1"],
  chicken: ["dagyesan.chicken.v1"],
  life: ["dagyesan.life.v1"],
  love: ["dagyesan.love.v1"],
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
  document.body.replaceChildren();
});

it.each(games.map((g) => g.slug))("%s의 진행만 삭제하고 다른 저장과 재도전 지표는 유지한다", (slug) => {
  const keys = [...Object.values(saves).flat(), recentKey, "dgy:replay:v1:" + slug, "calculator-draft"];
  for (const key of keys) localStorage.setItem(key, "keep");
  sessionStorage.setItem("dgy:library-filter:v1", "타이쿤");
  const erase = vi.spyOn(Storage.prototype, "removeItem");
  expect(resetContents(slug)).toBeTruthy();
  expect(eraseProgress(slug)).toBe("cleared");
  expect(erase.mock.calls.map(([key]) => key)).toEqual(saves[slug]);
  for (const key of keys) expect(localStorage.getItem(key)).toBe(saves[slug].includes(key) ? null : "keep");
  expect(sessionStorage.getItem("dgy:library-filter:v1")).toBe("타이쿤");
});

it("예전 기록을 지울 수 없으면 현재 기록이 사라지지 않는다", () => {
  localStorage.setItem(career.key, "current");
  localStorage.setItem(career.legacyKey, "old");
  vi.spyOn(Storage.prototype, "removeItem").mockImplementationOnce(() => {
    throw new DOMException("denied", "SecurityError");
  });
  expect(eraseProgress("career")).toBe("blocked");
  expect(localStorage.getItem(career.key)).toBe("current");
  expect(localStorage.getItem(career.legacyKey)).toBe("old");
});

it("저장소를 읽지도 쓸 수도 없으면 임시 진행 안내가 필요하다", () => {
  vi.stubGlobal("localStorage", undefined);
  expect(eraseProgress("home")).toBe("temporary");
});

function makeBoard(paused = false) {
  const board = {
    isPaused: paused,
    pause: vi.fn(() => {
      board.isPaused = true;
    }),
    resume: vi.fn(() => {
      board.isPaused = false;
    }),
  };
  const help = document.createElement("dialog"),
    reset = document.createElement("dialog");
  help.setAttribute("data-game-guide", "");
  reset.setAttribute("data-game-reset-dialog", "");
  document.body.append(help, reset);
  const stop = watchGuide(board as unknown as Phaser.Game);
  function toggle(d: HTMLDialogElement, open: boolean) {
    d.open = open;
    d.dispatchEvent(new Event(open ? "guideopen" : "close"));
  }
  return { board, help, reset, stop, toggle };
}

it("초기화 창과 조작법 창이 모두 닫힐 때만 장면을 재개한다", () => {
  const { board, help, reset, stop, toggle } = makeBoard();
  toggle(reset, true);
  expect(board.isPaused).toBe(true);
  toggle(help, true);
  toggle(reset, false);
  expect(board.resume).not.toHaveBeenCalled();
  toggle(help, false);
  expect(board.resume).toHaveBeenCalledTimes(1);
  stop();
  toggle(reset, true);
  expect(board.pause).toHaveBeenCalledTimes(1);
});

it("이미 일시정지한 게임은 취소해도 일시정지를 유지한다", () => {
  const { board, reset, stop, toggle } = makeBoard(true);
  toggle(reset, true);
  toggle(reset, false);
  expect(board.resume).not.toHaveBeenCalled();
  expect(board.isPaused).toBe(true);
  stop();
});
