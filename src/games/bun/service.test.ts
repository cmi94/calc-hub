import { describe, it, expect } from "vitest";
import {
  initial,
  validShop,
  prepareDay,
  purchase,
  standardCart,
  startServing,
  tick,
  packGuest,
  callNext,
  settle,
  hours,
  reputation,
  trafficBonus,
  ordersFor,
  need,
  type Shift,
} from "./engine";

function open(score = 70, tools: number[] = [], roll = () => 0) {
  const s = prepareDay(
    { ...initial(), satisfaction: score, tools, level: tools.length ? 1 : 0, cash: 30000 },
    0,
  );
  expect(purchase(s, standardCart(s))).toBe(true);
  startServing(s, roll);
  tick(s, 2200);
  return s;
}

function stock(s: Shift, ...ages: number[]) {
  for (const age of ages)
    s.tray[s.tray.indexOf(null)] = { menu: 0, grams: 15, baked: s.clock - age, early: true };
}

describe("만족도와 주문 평가", () => {
  it("새 게임과 종전 저장은 70점에서 시작한다. 0점도 보존한다", () => {
    const old = { ...initial(), day: 3, satisfaction: undefined };
    expect(initial().satisfaction).toBe(70);
    expect(validShop(old)).toBe(true);
    expect(prepareDay(old).satisfaction).toBe(70);
    expect(prepareDay({ ...old, satisfaction: 0 }).satisfaction).toBe(0);
    for (const n of [-1, 101, 1.5, NaN]) expect(validShop({ ...old, satisfaction: n })).toBe(false);
  });
  it.each([
    [0, 3],
    [2000, 3],
    [2001, 2],
    [4000, 2],
    [4001, 1],
    [7000, 1],
    [7001, 0],
    [10000, 0],
  ])("주문 후 %i ms에 온기 있는 빵을 모두 주면 +%i점", (wait, change) => {
    const s = open();
    tick(s, wait);
    stock(s, 0, 0);
    expect(packGuest(s)).toBe(2);
    expect(s.review).toEqual({ buyer: 0, at: 2200 + wait, wait, cold: false, change });
    expect(packGuest(s)).toBe(0);
    expect(s.satisfaction).toBe(70 + change);
    expect(s.shop.satisfaction).toBe(70);
    tick(s, hours);
    const saved = settle(s);
    expect(prepareDay(saved).satisfaction).toBe(70 + change);
    expect(validShop(saved)).toBe(true);
  });
  it("나눠 건넬 때 첫 마리에 보너스를 주지 않고 마지막 전달 시각을 쓴다", () => {
    const s = open(79);
    stock(s, 100);
    expect(packGuest(s)).toBe(1);
    expect(s.satisfaction).toBe(79);
    tick(s, 4500);
    stock(s, 0);
    packGuest(s);
    expect(s.satisfaction).toBe(80);
    expect(s.review?.wait).toBe(4500);
    expect(trafficBonus(s.satisfaction)).toBe(10);
  });
  it("다음 팀은 앞에 선 팀을 보낸 뒤부터 시간을 잰다", () => {
    const s = open();
    tick(s, 5000);
    stock(s, 0, 0);
    packGuest(s);
    expect(callNext(s)).toBe(true);
    expect(need(s)).toBeGreaterThan(0);
    tick(s, 1400);
    stock(s, 0, 0, 0, 0);
    packGuest(s);
    expect(s.review).toMatchObject({ buyer: 1, wait: 1400, change: 3 });
    expect(s.satisfaction).toBe(74);
  });
  it("식은 빵을 먼저 건네면 감점하고 나머지를 따뜻하게 건네도 속도 보너스를 주지 않는다", () => {
    const s = open(80);
    stock(s, 12000);
    packGuest(s);
    expect(s.satisfaction).toBe(76);
    expect(trafficBonus(s.satisfaction)).toBe(0);
    stock(s, 0);
    packGuest(s);
    expect(s.satisfaction).toBe(76);
    expect(s.cold).toBe(1);
    expect(s.gross).toBe(1400);
  });
  it("따뜻한 빵을 먼저 주고 식은 빵을 건네도 -4점", () => {
    const s = open();
    stock(s, 0);
    packGuest(s);
    stock(s, 13000);
    packGuest(s);
    expect(s.satisfaction).toBe(66);
  });
  it.each([
    [98, 0, 100],
    [100, 0, 100],
    [70, 13000, 66],
    [2, 13000, 0],
    [0, 13000, 0],
  ])("시작점 %i, 빵의 나이 %i ms, 한 팀당 한 번만 평가한다", (score, age, end) => {
    const s = open(score);
    stock(s, age, age);
    packGuest(s);
    expect(s.satisfaction).toBe(end);
    expect(s.review?.change).toBe(end - score);
    expect(s.cold).toBe(age ? 2 : 0);
  });
  it("묶음에 하나라도 식었으면 감점한다. 온열 매대와 보온 덮개는 온기 기준을 바꾼다", () => {
    for (const tools of [[], [1], [4]]) {
      const s = open(70, tools);
      stock(s, 15000, 0);
      packGuest(s);
      expect(s.satisfaction).toBe(tools.length ? 73 : 66);
    }
  });
  it("포장하지 않은 빵, 잘못된 손님과 빈 매대는 점수를 바꾸지 않는다", () => {
    const s = open();
    expect(packGuest(s)).toBe(0);
    stock(s, 14000, 14000);
    expect(packGuest(s, 1)).toBe(0);
    tick(s, hours);
    expect(settle(s).satisfaction).toBe(70);
  });
});
describe("유명세와 행인", () => {
  it("매 10점마다 방문 보정이 한 번 바뀌며 100점에서 +30%가 된다", () => {
    for (let n = 0; n <= 100; n++) {
      expect(reputation(n)).toBe(Math.floor(n / 10));
      expect(trafficBonus(n)).toBe(Math.floor(n / 10) * 10 - 70);
    }
  });
  it("79점에서 80점대로 올라가면 영업 도중 다음 방문부터 달라진다", () => {
    function next(score: number) {
      // The first guest is guaranteed. At 3750 ms the base chance is 0.0828.
      let i = 0;
      const s = open(score, [], () => (++i === 5 ? 0.087 : 0));
      stock(s, 0, 0);
      packGuest(s);
      tick(s, 1550);
      return s;
    }
    expect(next(76).orders.length).toBe(1);
    expect(next(77).orders.length).toBe(2);
  });
  it("본점에서 10팀을 넘어도 주문량과 예산이 유효하다", () => {
    const orders = ordersFor({ ...initial(), level: 3, day: 2, fame: 4, satisfaction: 100 }, 0);
    expect(orders.length).toBe(13);
    for (const o of orders) {
      expect(Number.isSafeInteger(o.budget)).toBe(true);
      expect([1, 2, 3, 4]).toContain(o.count);
    }
  });
  it("같은 난수와 간판값으로 하루씩 모의하면 유명세 단계에 따라 평균 주문 팀 수가 늘어난다", () => {
    const total = (score: number) => {
      let teams = 0;
      for (let seed = 1; seed <= 1000; seed++) {
        let n = seed;
        const s = prepareDay({ ...initial(), day: 2, cash: 100000, satisfaction: score }, 1);
        purchase(s, standardCart(s));
        startServing(s, () => {
          n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
          return n / 4294967296;
        });
        tick(s, hours);
        teams += s.orders.length;
      }
      return teams;
    };
    let prev = 0;
    for (let n = 0; n <= 100; n += 10) {
      const next = total(n);
      expect(next).toBeGreaterThan(prev);
      prev = next;
    }
    expect(total(79)).toBe(total(70));
  });
});
