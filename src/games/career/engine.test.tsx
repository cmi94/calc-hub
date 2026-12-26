import { cleanup, renderHook, act } from "@testing-library/react";
import { it, expect, afterEach, vi } from "vitest";
import {
  career,
  jobs,
  order,
  offices,
  options,
  fee,
  problem,
  perfect,
  urgent,
  pressJob,
  deliveryForecast,
  type Career,
} from "./engine";
import { useJourney } from "./useJourney";
afterEach(() => {
  cleanup();
  localStorage.clear();
});
function deliver(s: Career, auto = false) {
  while (order(s).target !== -1) {
    const { stations, target } = order(s);
    const task =
      auto && target === 0 && stations[3] !== undefined
        ? 3
        : auto && target === 1 && stations[6] !== undefined
          ? 6
          : target;
    const next = career.advance(s, 100 + stations[task]);
    expect(next.work.step).toBeGreaterThan(s.work.step);
    s = next;
  }
  return s;
}
it("남은 이동 거리로 우수 납품이 불가능해지는 즉시 예고를 바꾼다", () => {
  let s = career.create(1);
  expect(deliveryForecast(s)).toMatchObject({ needed: 9, left: 11, canStar: true });
  for (let i = 0; i < 11; i++) {
    s = career.advance(s, 100 + (i % 2 ? 7 : 8));
    expect(deliveryForecast(s).canStar).toBe(i < 2);
  }
  expect(deliveryForecast(s)).toMatchObject({ left: 0, canStar: false, bonusPossible: true });
  expect(perfect(deliver(s))).toBe(false);
});
it("지름길 안내는 진의 대리 조달과 인쇄를 겸하는 제본기까지 고려한다", () => {
  for (let rank = 1; rank <= 4; rank++) {
    const state = { ...career.create(2), rank };
    const { stations } = order(state);
    const direct = deliver(state);
    const delegated = deliver(state, true);
    const station = (s: Career) => {
      while (order(s).target >= 0) {
        const id = order(s).target;
        s = career.advance(s, 100 + stations[rank >= 3 && id === 1 ? 6 : id]);
      }
      return s;
    };
    const forecast = deliveryForecast(state);
    expect(forecast.needed).toBe(
      Math.min(direct.work.steps, delegated.work.steps, station(state).work.steps),
    );
    expect(forecast.canStar).toBe(true);
  }
});
it.each([1, 3, 5, 7, 9, 11])("별책은 납품 뒤 건너뛰거나 점을 이어 한 번만 받는다 %i", (year) => {
  const start = { ...career.create(1), year };
  expect(pressJob(start)).toBeNull();
  let s = deliver(start);
  const job = pressJob(s)!;
  expect(job.id).toBe(Math.floor(year / 2));
  const old = career.score(s);
  expect(career.advance(s, 2).year).toBe(year + 1);
  s = career.advance(s, 209);
  expect(s.work.misprint).toBe(true);
  expect(s.work.marks).toBe(0);
  for (const point of job.points) s = career.advance(s, 200 + point);
  expect(career.score(s)).toBe(old + 8);
  expect(career.advance(s, 201)).toBe(s);
  expect(career.advance(s, 2).plates).toEqual([job.id]);
});
it.each(["0001211221", "1001202201", "2001201201", "01033332"])(
  "납품하고 승진하며 부서마다 새 설비와 사건을 만난다 %s",
  (path) => {
    let s = career.create(1);
    const sites = new Set([offices[0].name]);
    for (const digit of path) {
      expect(career.advance(s, Number(digit))).toBe(s);
      const receipt = deliver(s);
      const n = career.advance(receipt, Number(digit));
      expect(n.year).toBe(s.year + 1);
      expect(n.income - s.income).toBe(
        jobs[s.rank].salary + fee(receipt) + options(receipt)[Number(digit)].bonus,
      );
      expect(n.stamina).toBeGreaterThanOrEqual(0);
      if (n.rank > s.rank && n.rank < 5) {
        expect(order(n).stations.length).toBeGreaterThan(order(s).stations.length);
        expect(options(n)[3].title).toBe(offices[n.rank].project);
        expect(offices[n.rank].staff).toBeGreaterThan(offices[s.rank].staff);
      }
      sites.add(offices[n.rank].name);
      s = n;
    }
    expect(sites.size).toBe(6);
    expect(career.done(s)).toBe(true);
    expect(career.advance(s, 100)).toBe(s);
  },
);
it("인쇄 순서 오류는 만회할 수 있지만 우수 수당은 사라진다", () => {
  const s = career.create(1);
  const mistake = career.advance(s, 102);
  expect(mistake.work.errors).toBe(1);
  expect(perfect(mistake)).toBe(false);
  expect(fee(deliver(mistake))).toBeLessThan(fee(deliver(s)));
});
it("대리의 조달 위임과 팀장의 자동 인쇄로 손이 덜 간다", () => {
  const s = { ...career.create(1), rank: 3 };
  const helper = career.advance(s, 105);
  expect(helper.work.helper).toBe(true);
  const next = career.advance(helper, 100 + order(helper).stations[order(helper).target]);
  expect(career.advance(next, 109).work.step).toBe(next.work.step + 2);
  expect(order(deliver(s, true)).target).toBe(-1);
});
it("첫 입사와 재입사 도전 및 사건을 구분한다", () => {
  const a = career.create(1),
    b = career.create(2, 1);
  expect(order(a).stations).toHaveLength(3);
  expect(order(b).stations).toHaveLength(4);
  expect(urgent(a).label).not.toBe(urgent(b).label);
  expect(problem(career.advance(deliver(a), 0)).topic).not.toBe(problem(career.advance(deliver(b), 0)).topic);
});
it("12년을 쉬어도 결말을 보여 주며 재입사 때 동료를 유지한다", () => {
  const events = { onStart: vi.fn(), onFinish: vi.fn() };
  const mount = () => renderHook(() => useJourney(career, events));
  let h = mount();
  const click = (id: number) => act(() => h.result.current.choose(id));
  click(100);
  h.unmount();
  h = mount();
  expect(h.result.current.state.work.step).toBe(1);
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 7; j++) {
      const ticket = order(h.result.current.state);
      if (ticket.target < 0) break;
      click(100 + ticket.stations[ticket.target]);
    }
    click(2);
  }
  expect(h.result.current.state.rank).toBeLessThan(5);
  expect(h.result.current.done).toBe(true);
  h.unmount();
  h = mount();
  expect(events.onFinish).toHaveBeenCalledOnce();
  act(() => h.result.current.restart(true));
  h.unmount();
  h = mount();
  expect(h.result.current.state.finishes).toBe(1);
  expect(events.onStart).toHaveBeenCalledOnce();
  click(105);
  expect(events.onStart).toHaveBeenCalledTimes(2);
});
