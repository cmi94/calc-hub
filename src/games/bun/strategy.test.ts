import { packGuest } from "./engine";
import { expect, it } from "vitest";
import {
  callNext,
  challenge,
  indexOfGuest,
  initial,
  need,
  pack,
  purchase,
  settle,
  shift,
  soldOut,
  standardCart,
  tap,
  tick,
  turnAway,
  type Shop,
  type Order,
} from "./engine";

// A counterexample to a dominant low-fill strategy. All runs start in the same fully equipped shop.
type Policy = "standard" | "match" | "exact" | "thin" | "thick";
function run(policy: Policy) {
  let shop: Shop = { ...initial(),day:5,cash:100000, level: 3, tools: [0, 1, 2, 3], fame: 2 };
  let stamps = 0,
    visits = 0,
    sales = 0;
  function grams(order: Order) {
    switch (policy) {
      case "standard":
        return 15;
      case "thin":
        return 10;
      case "thick":
        return 20;
      default:
        return order.prefer;
    }
  }
  for (let d = 1; d <= 16; d++) {
    const s = shift(shop, 1);
    // Exact procurement is an upper bound using knowledge of each future customer's preferred serving.
    const exact = s.stock.map((stock, i) => {
      const amount = s.orders.reduce(
        (n, o) => n + (i === 0 ? 50 : o.menu === i - 1 ? grams(o) : 0) * o.count,
        0,
      );
      return Math.max(0, Math.ceil((amount - stock) / pack(i)));
    });
    expect(purchase(s, policy === "exact" || policy === "thin" ? exact : standardCart(s))).toBe(true);
    while (!s.closed) {
      const order = s.orders[indexOfGuest(s)];
      s.selected = order.menu;
      s.portion = grams(order);
      const count = Math.min(
        need(s),
        Math.floor(s.stock[0] / 50),
        Math.floor(s.stock[order.menu + 1] / s.portion),
      );
      for (let i = 0; i < count; i++) {
        expect(tap(s, i)).toBe("oil");
        expect(tap(s, i)).toBe("pour");
        expect(tap(s, i)).toBe("fill");
      }
      tick(s, 1800); // Includes the wet dough event on the slowest day.
      for (let i = 0; i < count; i++) expect(tap(s, i)).toBe("store");
      expect(packGuest(s)).toBe(count);
      if (!need(s)) expect(callNext(s)).toBe(true);
      else if (soldOut(s)) expect(turnAway(s)).toBe(true);
      else tick(s, s.period - (s.elapsed % s.period));
    }
    shop = settle(s);
    stamps += Number(challenge(s).pass);
    visits += s.orders.length;
    sales += s.sold;
  }
  return { policy, cash: shop.cash - (shop.due ?? 0), visits, sales, stamps };
}
it("본점 16일 동안 모든 손님에게 적게 담으면 재료를 아껴도 손님과 수입을 잃는다", () => {
  const results = (["standard", "match", "exact", "thin", "thick"] as const).map(run);
  const [standard, match, exact, thin, thick] = results;
  expect(thin.visits).toBeLessThan(standard.visits);
  expect(thin.cash).toBeLessThan(standard.cash);
  expect(match.cash).toBeGreaterThan(standard.cash);
  expect(exact.cash).toBeGreaterThan(match.cash);
  expect(thick.sales).toBeLessThan(standard.sales);
  expect(standard.stamps).toBeGreaterThanOrEqual(12);
});
