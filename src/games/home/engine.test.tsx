import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Game from "./Game";
import { budget, decisions, equity, home, offer, upgrades, won } from "./engine";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("달맞이동", () => {
  it("첫 입주의 계약금, 이사비, 관리비, 상환액이 예고와 일치한다", () => {
    const first = home.create(1);
    const quote = offer(first, 0, 0);
    expect(quote.due).toBe(2160 + 80);
    expect(quote.payment).toEqual({ principal: 210, interest: 50, fees: 55, total: 315 });
    const move = home.advance(first, quote.action);
    expect(move.q).toBe(0);
    expect(move.cash).toBe(110);
    expect(equity(move)).toBe(2270);
    const after = home.advance(move, 0);
    expect(after.apt?.balance).toBe(5040 - 210);
    expect(after.cash).toBe(275);
    expect(budget(after).bill.interest).toBe(48);
    expect(home.advance(after, 10)).toBe(after);
  });
  it("계약, 거주와 설치가 새 공간과 새 활동을 연다", () => {
    let s = home.create(1);
    expect(home.advance(s, 14)).toBe(s);
    expect(home.advance(s, 8)).toBe(s);
    expect(decisions(s)).toHaveLength(3);
    for (const action of [10, 0, 1, 8, 4, 8, 5, 4, 8, 6, 4, 6, 5, 6, 4, 6]) {
      const next = home.advance(s, action);
      expect(next).not.toBe(s);
      if (action === 8) {
        const index = s.apt!.level;
        expect(s.cash - next.cash).toBe(upgrades[index].price);
        expect(next.apt?.level).toBe(index + 1);
        expect(decisions(next)[index + 4].title).toBe(upgrades[index].action);
      }
      if (action === 6) {
        expect(next.meetings).toBe(s.meetings + 1);
        expect(home.advance(next, 6)).toBe(next);
        const unprepared = home.advance({ ...s, lastAction: 0 }, 6);
        expect(next.cash - unprepared.cash).toBe(110);
      }
      s = next;
    }
    expect(won(s)).toBe(true);
    expect(s.cash).toBe(6224);
    expect(s.meetings).toBe(4);
    expect(home.score(s)).toBe(377);
    expect(home.advance(s, 0)).toBe(s);
  });
  it("추가 상환 시 원금과 현금이 같은 만큼 줄고 이자를 이중 차감하지 않는다", () => {
    const s = [10, 1, 1].reduce(home.advance, home.create(1));
    const extra = home.advance(s, 3),
      normal = home.advance(s, 0);
    expect(normal.apt!.balance - extra.apt!.balance).toBe(500);
    expect(normal.cash - extra.cash).toBe(500);
    expect(equity(extra)).toBe(equity(normal));
  });
  it("고양이는 한 계절에 한 번만 방문하며 집을 구한 뒤에 함께 산다", () => {
    let state = home.create(1);
    for (let q = 0; q < 4; q++) {
      const met = home.advance(state, 9);
      expect(home.advance(met, 9)).toBe(met);
      expect(met.q).toBe(q);
      expect(home.score(met)).toBe(home.score(state));
      state = home.advance(met, 0);
    }
    expect(home.advance(state, 9)).toBe(state);
    expect([10, 9, 0, 9].reduce(home.advance, state).friendship).toBe(6);
  });
  it("거주지·시장과 이력은 복원되며 마지막 활동만 결산한다", () => {
    const onStart = vi.fn(),
      onFinish = vi.fn();
    const mount = () => render(<Game onStart={onStart} onFinish={onFinish} />);
    const click = (query: string) => fireEvent.click(document.querySelector(query)!);
    mount();
    click("[data-buy]");
    cleanup();
    mount();
    expect(document.querySelector("[data-upgrade]")).not.toBeNull();
    for (let i = 0; i < 12; i++) click('[data-action="0"]');
    expect(onStart).toHaveBeenCalledOnce();
    expect(onFinish).toHaveBeenCalledOnce();
    cleanup();
    mount();
    expect(onFinish).toHaveBeenCalledOnce();
    click('[data-replay="new"]');
    click('[data-action="1"]');
    expect(onStart).toHaveBeenCalledTimes(2);
  });
});
