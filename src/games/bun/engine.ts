import { changes, current, events, nextDeck, preference, taskResult } from "./events";
export const stops = [
  {
    name: "학교 앞 리어카",
    guest: 4,
    goal: 4000,
    open: "보온 덮개 · 온열 매대",
    story: "종례 종이 울리면 교문 쪽이 붐벼요. 포장 봉투를 손 닿는 곳에 챙겨 두세요.",
  },
  {
    name: "시장 골목 포장마차",
    guest: 5,
    goal: 12500,
    open: "고구마 출시 · 여섯 번째 틀",
    story:
      "장은 끝났지만 골목의 홍등은 이제 불을 밝혀요. 보온 장비를 들여놓으면 늦게 온 손님도 따끈한 한 입을 맛볼 수 있어요.",
  },
  {
    name: "기차역 푸드트럭",
    guest: 6,
    goal: 24000,
    open: "치즈 출시 · 자동 뒤집개",
    story: "퇴근 열차가 들어오는 시간이에요. 승강장에서 골목으로 짧은 길이 이어져요.",
  },
  {
    name: "강변 붕어빵 본점",
    guest: 7,
    goal: 0,
    open: "별 다섯 개 단골 도장",
    story: "강변 공연이 끝나면 소라와 단골들이 모여요. 다섯 팀 주문을 채우면 야시장이 열려요.",
  },
] as const;
export const menus = [
  { name: "팥", extra: 0 },
  { name: "슈크림", extra: 250 },
  { name: "고구마", extra: 350 },
  { name: "치즈", extra: 550 },
  { name: "피자", extra: 700 },
] as const;
// Keep pantry IDs stable for shops saved before cream and pizza were available at the cart.
export const menuIds = (level: number, day: number) =>
  day === 1
    ? [0]
    : day === 2
      ? [0, 1]
      : level === 3
        ? [0, 1, 2, 3, 4]
        : level === 2
          ? [0, 1, 2, 4]
          : [0, 1, 4];
const canStock = (level: number, i: number) => i === 0 || menuIds(level, 3).includes(i - 1);
// Number of featured flavours in a scripted shift or tasting challenge.
export const menuCount = (level: number) => (level === 3 ? menus.length : level + 1);
export const prices = [800, 1000, 1200, 1400, 1600];
export const guests = ["나래", "진우", "소라", "보리"];
export const weather = ["첫눈", "학교 축제", "찬바람", "겨울 야시장"];
export const upgrades = [
  { name: "구리 화구", price: 2200, info: "양면 굽는 시간 25% 단축", level: 0 },
  { name: "보온 덮개", price: 3300, info: "틀 1.5초 · 매대 온기 10초 연장", level: 1 },
  { name: "네 번째 틀", price: 4800, info: "한 번에 4마리 굽기", level: 0 },
  { name: "자동 뒤집개", price: 6200, info: "앞면이 익으면 자동으로 뒤집기", level: 3 },
  { name: "온열 매대", price: 9000, info: "식은 빵도 데워서 마감까지 따뜻하게", level: 1 },
  { name: "다섯 번째 틀", price: 7200, info: "한 번에 5마리 굽기", level: 1 },
  { name: "여섯 번째 틀", price: 11000, info: "한 번에 6마리 굽기", level: 2 },
];
export const panCount = (shop: Shop) => 3 + [2, 5, 6].filter((id) => shop.tools.includes(id)).length;
export const requiresPan = (index: number) => (index === 5 ? 2 : index === 6 ? 5 : undefined);
export type Shop = {
  introDone?: boolean;
  debt?: number;
  district?: number;
  worked?: number;
  level: number;
  day: number;
  tier?: number;
  fame?: number; // Prior-day portion and regular service record.
  satisfaction?: number;
  away?: number;
  deck?: number[];
  receipt?: { income: number; sold: number; teams: number; personal?: number; network?: number };
  badges?: number;
  punches?: number;
  pantry?: number[];
  due?: number;
  cash: number;
  tools: number[];
  best: number;
  total: number;
  stamp: boolean;
  star: boolean;
  regulars: number[];
  memories: number[];
};
export const initial = (): Shop => ({
  level: 0,
  day: 1,
  cash: openingCash,
  satisfaction: startingSatisfaction,
  debt: principal,
  district: 0,
  tools: [],
  best: 0,
  total: 0,
  stamp: false,
  star: false,
  regulars: [0, 0, 0, 0],
  memories: [0, 0, 0, 0],
});
export function validShop(s: Shop) {
  const ok = (n: number) => Number.isSafeInteger(n) && n >= 0;
  return (
    !!s &&
    [s.day, s.level, s.best, s.total, s.cash].every(ok) &&
    s.day > 0 &&
    (s.introDone === undefined || typeof s.introDone === "boolean") &&
    (s.debt === undefined || (ok(s.debt) && s.debt <= principal)) &&
    (s.district === undefined ||
      (ok(s.district) && s.district <= districts.length && (!s.district || s.level === 3))) &&
    (s.worked === undefined || (ok(s.worked) && s.worked <= s.day)) &&
    (!s.receipt ||
      (s.day > 1 &&
        Number.isSafeInteger(s.receipt.income) &&
        ok(s.receipt.teams) &&
        ok(s.receipt.sold) &&
        (s.receipt.personal === undefined || ok(s.receipt.personal)) &&
        (s.receipt.network === undefined || ok(s.receipt.network)))) &&
    (s.due === undefined || ok(s.due)) &&
    (s.pantry === undefined ||
      (Array.isArray(s.pantry) &&
        s.pantry.length === menus.length + 1 &&
        s.pantry.every(
          (v, i) =>
            ok(v) && v <= maxPacks * pack(i) && v % pack(i) === 0 && (canStock(s.level, i) || v === 0),
        ))) &&
    (s.badges === undefined || ok(s.badges)) &&
    (s.punches === undefined || (ok(s.punches) && s.punches <= 3)) &&
    (s.tier === undefined || (ok(s.tier) && s.tier < prices.length)) &&
    (s.deck === undefined ||
      (Array.isArray(s.deck) &&
        s.deck.length > 0 &&
        s.deck.length <= events.length &&
        new Set(s.deck).size === s.deck.length &&
        s.deck.every((i) => ok(i) && i < events.length))) &&
    (s.away === undefined || (ok(s.away) && s.away <= 3)) &&
    (s.satisfaction === undefined || (ok(s.satisfaction) && s.satisfaction <= 100)) &&
    (s.fame === undefined || (ok(s.fame) && s.fame <= 4)) &&
    s.level < 4 &&
    typeof s.star === "boolean" &&
    (!s.star || s.stamp) &&
    (!s.stamp || s.level === 3) &&
    typeof s.stamp === "boolean" &&
    Array.isArray(s.tools) &&
    new Set(s.tools).size === s.tools.length &&
    s.tools.every(
      (n) =>
        ok(n) &&
        n < upgrades.length &&
        upgrades[n].level <= s.level &&
        (requiresPan(n) === undefined || s.tools.includes(requiresPan(n)!)),
    ) &&
    Array.isArray(s.regulars) &&
    s.regulars.length === 4 &&
    s.regulars.every(ok) &&
    Array.isArray(s.memories) &&
    s.memories.length === 4 &&
    s.memories.every((n) => ok(n) && n <= 3)
  );
}
export function buy(shop: Shop, index: number, invoice = 0): Shop {
  const spend = spendingLimit(shop, invoice);
  if (index === -1) {
    const price = stops[shop.level].goal;
    return !price || !shop.total || price > spend
      ? shop
      : { ...shop, level: shop.level + 1, cash: shop.cash - price };
  }
  const item = upgrades[index];
  const previous = requiresPan(index);
  return !item ||
    (previous !== undefined && !shop.tools.includes(previous)) ||
    item.price > spend ||
    shop.level < item.level ||
    shop.tools.includes(index)
    ? shop
    : { ...shop, cash: shop.cash - item.price, tools: [...shop.tools, index] };
}
// Supplies are generated from the day, never from a player's selling price.
// Shared flour shortages hit the whole menu. Harvests and dairy shocks move fillings separately.
const deliveries = [
  ["첫 납품이 왔어요. 햇팥이 달아요", 150, 150, 250, 300, 400],
  ["눈길에 팥 트럭이 늦었어요", 190, 410, 220, 290, 440],
  ["고구마 풍년! 상자째 풀렸어요", 140, 110, 235, 140, 365],
  ["야시장에 밀가루가 동났어요", 360, 330, 280, 260, 500],
  ["이웃 농가에서 햇팥이 왔어요", 130, 90, 290, 275, 420],
  ["목장 발주가 밀려 유제품이 귀해요", 170, 180, 540, 300, 610],
  ["폭설로 반죽도 팥도 귀해요", 410, 440, 320, 300, 400],
  ["막차에 밀가루 자루가 실려 왔어요", 105, 140, 215, 255, 330],
] as const;
export function market(day: number) {
  const round = Math.floor((day - 1) / deliveries.length);
  // Stable on reload and when switching screens. Change the sequence in later weeks.
  const shipment = deliveries[(day - 1 + round * 3) % deliveries.length];
  const flour = shipment[1] + (round % 4) * 10;
  const costs = menus.map((_, i) => flour + (i === 4 ? shipment[5] + 100 : Number(shipment[2 + i])));
  return { headline: shipment[0], flour, costs };
}
export type Order = {
  ticket: number;
  who: number;
  menu: number;
  count: number;
  tier: number;
  budget: number;
  prefer: number;
};
export const lostTeams = (s: Shift) => Math.min(3, Math.floor(s.thin / 3));
export const startingSatisfaction = 70;
export const satisfactionOf = (shop: Shop) => shop.satisfaction ?? startingSatisfaction;
export const reputation = (score: number) => Math.floor(score / 10);
export const trafficBonus = (score: number) => 10 * (reputation(score) - reputation(startingSatisfaction));
const trafficFactor = (score: number) => 1 + trafficBonus(score) / 100;
export function passers(shop: Shop) {
  const crowd = [0, 1, 0, 1][(shop.day - 1) % 4];
  const base = stops[shop.level].guest + 1 + crowd + Number((shop.fame ?? 0) >= 2);
  return Math.max(1, Math.round((base - (shop.away ?? 0)) * trafficFactor(satisfactionOf(shop))));
}
export function ordersFor(s: Shop, tier: number): Order[] {
  const day = s.day - 1;
  const orders: Order[] = [];
  for (let ticket = 0; ticket < passers(s); ticket++) {
    const who = (ticket + day) % 4;
    const flavors = Math.min(menuCount(s.level), menuIds(s.level, s.day).length);
    const menu =
      ticket < flavors
        ? (ticket + day + s.level) % flavors
        : [0, 0, 1, 0, 2, 1][(ticket + day) % 6] % flavors;
    const regular = Math.min(120, s.regulars[who] * 20);
    // One loyal customer always stops for the first order. The rest compare the sign
    // with their own budget, today's weather and the extra charge for their filling.
    const base = [1650, 1420, 1200, 1000, 900, 1210, 1090, 1040, 1370, 1120][ticket % 10];
    const budget =
      base +
      menus[menu].extra +
      regular +
      [0, 40, -50, 100][day % 4] +
      (day === 0 ? 0 : (((day * 13 + ticket * 7) % 5) - 2) * 20);
    if (ticket !== 0 && price(tier, menu) > budget) continue;
    const basket = [2, 3, 2, 4, 3, 4, 3, 2, 3, 4][ticket % 10];
    const count = Math.min(
      4,
      Math.max(
        1,
        basket +
          Number(tier === 0) -
          Number(tier >= 3) +
          Number((day % 4 === 1 || day % 4 === 3) && ticket % 2 === 0),
      ),
    );
    const prefer = preference(s, ticket, ticket < 2 ? 15 : [15, 20, 10, 15][(ticket + day) % 4]);
    orders.push({ ticket, who, menu, count, tier, budget, prefer });
  }
  return orders;
}
export type Cake = { menu: number; start: number; back: boolean; grams: number };
export type Phase = "oiled" | "fill" | "empty" | "front" | "flip" | "back" | "ready" | "burn";
export type Heat = 1 | 2 | 3;
export type Shift = {
  heat: Heat;
  bulk?: {
    customer: string;
    menu: number;
    count: number;
    status: "offered" | "accepted" | "declined";
    ticket?: number;
  };
  street?: Street;
  satisfaction: number;
  review?: { buyer: number; at: number; wait: number; cold: boolean; change: number };
  lastPack?: { buyer: number; at: number; count: number };
  tray: (Pastry | null)[];
  preparing: boolean;
  opened: boolean;
  hold: boolean;
  clock: number;
  traySales: number;
  preSold: number;
  cold: number;
  bundles: number;
  pledged: boolean;
  shop: Shop;
  tier: number;
  festival: boolean;
  orders: Order[];
  supply: ReturnType<typeof market>;
  slot: (Cake | null)[];
  oiled: boolean[];
  elapsed: number;
  period: number;
  selected: number;
  ordered: boolean;
  stock: number[];
  invoice: number;
  portion: number;
  matches: number;
  thin: number;
  shortages: number;
  bundleTips: number;
  sweeps: number;
  assists: { buyer: number; job: Helper }[];
  served: number[];
  made: number;
  sold: number;
  cost: number;
  gross: number;
  tips: number;
  hotOrders: boolean[];
  hint: string;
  until: number;
  closed: boolean;
  burns: number;
  late: number;
  perfect: number;
};
export const sum = (items: number[]) => items.reduce((a, b) => a + b, 0);
export const price = (tier: number, menu: number) => prices[tier] + menus[menu].extra;
function newDay(shop: Shop, tier: number, festival: boolean, orders: Order[]): Shift {
  const day: Shift = {
    heat: 2,
    satisfaction: satisfactionOf(shop),
    tray: [],
    preparing: false,
    opened: false,
    hold: false,
    clock: 0,
    traySales: 0,
    preSold: 0,
    cold: 0,
    bundles: 0,
    pledged: false,
    shop,
    tier,
    festival: shop.stamp && festival,
    orders,
    supply: market(shop.day),
    slot: Array(panCount(shop)).fill(null),
    oiled: Array(panCount(shop)).fill(false),
    elapsed: 0,
    period: (shop.level === 0 ? 6000 : 6800) + (current(shop)?.changes.patience ?? 0),
    ordered: false,
    // Older saves may have unopened pizza from day one. Keep it sealed until its release day.
    stock: menus
      .map(() => 0)
      .concat(0)
      .map((_, i) =>
        i === 0 || menuIds(shop.level, shop.day).includes(i - 1) ? (shop.pantry?.[i] ?? 0) : 0,
      ),
    invoice: 0,
    portion: 15,
    matches: 0,
    thin: 0,
    shortages: 0,
    hotOrders: orders.map(() => false),
    selected: orders[0]?.menu ?? 0,
    bundleTips: 0,
    sweeps: 0,
    assists: [],
    served: orders.map(() => 0),
    made: 0,
    sold: 0,
    cost: 0,
    gross: 0,
    tips: 0,
    hint: "",
    until: 0,
    closed: false,
    burns: 0,
    late: 0,
    perfect: 0,
  };
  day.tray = Array(traySize(day)).fill(null);
  return day;
}
// Scenario tests may start directly at a populated counter with a specified event.
export function shift(shop: Shop, tier: number, festival = false) {
  return newDay(shop, tier, festival, ordersFor(shop, tier));
}
// The game master discloses the market at dawn. The sealed deck stays out of
// the simulation until the first action in the open shop.
export function prepareDay(shop: Shop, tier = shop.tier ?? 1, festival = false) {
  return newDay({ ...shop, deck: undefined, receipt: undefined }, tier, festival, []);
}
export function forecast(shop: Shop) {
  const wordOfMouth = shop.away
    ? " · 어제 속이 적다는 이야기가 돌았어요"
    : (shop.fame ?? 0) >= 2
      ? " · 동네에 입소문이 났어요"
      : "";
  return weather[(shop.day - 1) % 4] + " · " + market(shop.day).headline + wordOfMouth;
}
export function revealIncident(s: Shift, master: Shop) {
  if (s.preparing || !s.opened || s.closed || !s.ordered || current(s.shop) || s.shop.day !== master.day)
    return false;
  s.shop = { ...s.shop, deck: master.deck ?? events.map((_, i) => i) };
  const fx = changes(s);
  if (s.street) s.street.leaveAt += fx.patience ?? 0;
  s.period += fx.patience ?? 0;
  for (const o of s.orders) o.prefer = preference(s.shop, o.ticket, o.prefer);
  // A borrowed counter may be reclaimed. Never delete a pastry the player paid for.
  const size = traySize(s);
  if (s.tray.length > size) {
    const hole = s.tray.lastIndexOf(null);
    if (hole >= 0) s.tray.splice(hole, 1);
  }
  while (s.tray.length < size) s.tray.push(null);
  return true;
}
// One clock for the whole evening. Only people already in the street enter orders.
export const hours = 60_000;
type Street = {
  random: () => number;
  offerings: number[];
  nextCheck: number;
  head: number;
  greeted: number;
  leaveAt: number;
  refused: number;
  crowded: number;
  shift: number;
};
export function streetTime(s: Shift) {
  const minutes = 17 * 60 + Math.floor(s.elapsed / 1000) * 5;
  return Math.floor(minutes / 60) + ":" + String(minutes % 60).padStart(2, "0");
}
export const waiting = (s: Shift) => Math.max(0, s.orders.length - indexOfGuest(s) - 1);
export const guestAge = (s: Shift) => s.elapsed - (s.street?.greeted ?? indexOfGuest(s) * s.period);
export const patienceLimit = (s: Shift) => s.period + (s.bulk?.ticket === indexOfGuest(s) ? 7000 : 0);
export const patience = (s: Shift) =>
  Math.max(0, Math.min(patienceLimit(s) - guestAge(s), duration(s) - s.elapsed));
const weatherIndex = (s: Shift) => (s.shop.day - 1) % 4;
function wave(s: Shift) {
  const second = s.elapsed / 1000 + (s.street?.shift ?? 0);
  const [early, late] = [
    [9, 39],
    [7, 32],
    [14, 42],
    [12, 46],
  ][weatherIndex(s)];
  return Math.abs(second - early) <= 5 || Math.abs(second - late) <= 6;
}
export function streetNews(s: Shift) {
  const i = weatherIndex(s);
  return wave(s)
    ? ["눈이 잦아들었어요", "축제 길이 붐벼요", "퇴근길이 붐벼요", "공연장 출구가 붐벼요"][i]
    : ["눈발이 굵어져요", "학교 앞이 조용해요", "찬바람이 불어요", "공연이 한창이에요"][i];
}
function greet(s: Shift) {
  const street = s.street!;
  street.greeted = s.elapsed;
  street.leaveAt = s.elapsed + patienceLimit(s);
  s.until = 0;
}
function leave(s: Shift) {
  const street = s.street!;
  if (!s.orders[street.head]) return;
  if (soldOut(s)) s.shortages++;
  street.head++;
  greet(s);
}
export const bulkTip = 1000;
const bulkCustomers = ["야간 자율학습반", "시장 상인회", "역무원 야간조", "강변 공연팀"];
// A phone call, separate from the weather card. Queue the order at the agreed price only on acceptance.
export function offerBulk(s: Shift) {
  if (
    !s.street ||
    s.closed ||
    s.bulk ||
    s.shop.day < 4 ||
    s.elapsed < 12000 ||
    s.elapsed > hours - 18000 ||
    exhausted(s)
  )
    return false;
  const round = s.shop.day - 4;
  const options = s.street.offerings.filter((id) => canMake(s, id));
  if (!options.length) return false;
  const menu = options[round % options.length];
  s.bulk = { customer: bulkCustomers[round % 4], menu, count: 5 + (round % 4), status: "offered" };
  return true;
}
export function answerBulk(s: Shift, accept: boolean) {
  const b = s.bulk;
  if (!s.street || !b || b.status !== "offered" || s.closed) return false;
  b.status = accept ? "accepted" : "declined";
  if (accept) {
    const ticket = s.orders.length;
    b.ticket = ticket;
    s.orders.push({
      ticket,
      who: (s.shop.day - 4) % 3,
      menu: b.menu,
      count: b.count,
      tier: s.tier,
      budget: price(s.tier, b.menu),
      prefer: 15,
    });
    s.served.push(0);
    s.hotOrders.push(false);
    if (indexOfGuest(s) === ticket) greet(s);
  }
  return true;
}
function checkStreet(s: Shift) {
  const street = s.street!;
  const { random } = street;
  const first = s.elapsed < 4000 && !s.orders.length && s.shop.day === 1;
  street.nextCheck = s.elapsed + 1550 + random() * 850;
  const i = weatherIndex(s);
  // A gap since the last goodbye gives locals time to notice the stall.
  // On the tutorial day a school regular can afford the base price.
  const quiet = s.orders[street.head] ? 0 : Math.max(0, s.elapsed - street.greeted - 8500);
  const regular = s.shop.day === 1 && quiet >= 6000 && prices[s.tier] <= 1000;
  const footfall =
    Math.min(0.45, quiet / 22000) +
    (wave(s) ? 0.43 : 0.09) *
      [0.92, 1.23, 0.85, 1.24][i] *
      (1 + s.shop.level * 0.2 + (s.shop.fame ?? 0) * 0.045) *
      (1 - (s.shop.away ?? 0) * 0.12);
  // Apply word of mouth to each new draw, never to people already waiting.
  if (!first && !regular && random() > footfall * trafficFactor(s.satisfaction)) return;
  const ticket = s.orders.length;
  const who = first ? 0 : Math.floor(random() * 4);
  const budget = first
    ? 1600
    : regular
      ? 1000
      : Math.floor(820 + random() * 835 + Math.min(115, s.shop.regulars[who] * 18) + (i === 2 ? 60 : 0));
  if (prices[s.tier] > budget) {
    street.refused++;
    if (!s.orders[street.head]) say(s, "가격표를 본 손님이 발길을 돌렸어요");
    return;
  }
  if (waiting(s) >= 3) {
    street.crowded++;
    return;
  }
  const options = street.offerings;
  const menu = options[first ? 0 : Math.floor(random() * options.length)];
  const count = first
    ? 2
    : Math.max(1, Math.min(4, 2 + Math.floor(random() * 2.5) + Number(s.tier === 0) - Number(s.tier >= 3)));
  const prefer = preference(s.shop, ticket, first ? 15 : [15, 15, 20, 10][Math.floor(random() * 4)]);
  s.orders.push({ ticket, who, menu, count, tier: s.tier, budget: budget + menus[menu].extra, prefer });
  s.served.push(0);
  s.hotOrders.push(false);
  if (street.head === ticket) greet(s);
}
function advanceStreet(s: Shift, delta: number) {
  const street = s.street!;
  const end = Math.min(hours, s.elapsed + delta);
  while (s.elapsed < end) {
    const departure = s.orders[street.head] ? street.leaveAt : Infinity;
    const visit = street.nextCheck <= hours - 5500 ? street.nextCheck : Infinity;
    const next = Math.min(end, departure, visit);
    s.clock += next - s.elapsed;
    s.elapsed = next;
    flipReady(s);
    wrap(s);
    if (next === departure) leave(s);
    if (next === visit) checkStreet(s);
  }
  if (end >= hours) closeDoors(s);
}
export const exhausted = (s: Shift) => !menus.some((_, i) => canMake(s, i));
function closeDoors(s: Shift) {
  for (let i = indexOfGuest(s); i < s.orders.length; i++) {
    if (need(s, i) > 0 && !canMake(s, s.orders[i].menu)) s.shortages++;
  }
  s.closed = true;
}
export function closeEarly(s: Shift) {
  if (!s.street || s.closed || !exhausted(s)) return false;
  closeDoors(s);
  return true;
}
export const indexOfGuest = (s: Shift) =>
  s.street?.head ?? Math.max(0, Math.min(s.orders.length - 1, Math.floor(s.elapsed / s.period)));
export const duration = (s: Shift) => (s.street ? hours : s.orders.length * s.period);
export const need = (s: Shift, i = indexOfGuest(s)) => (s.orders[i] ? s.orders[i].count - s.served[i] : 0);
// One bag supplies three standard fish. Charge the purchase once, and only carry sealed bags forward.
export const maxPacks = 16;
export const pack = (i: number) => (i === 0 ? 150 : 45);
export const packPrice = (s: Shift, i: number) =>
  3 * (i === 0 ? s.supply.flour : s.supply.costs[i - 1] - s.supply.flour);
export const fee = (s: Shift) =>
  s.ordered ? 300 + 100 * s.shop.level + (changes(s).bag ?? 25) * s.served.filter(Boolean).length : 0;
export const net = (s: Shift) => s.gross + s.tips - s.invoice - fee(s) + (taskResult(s)?.amount ?? 0);
export const carried = (s: Shift) =>
  s.stock.map((g, i) =>
    i === 0 || menuIds(s.shop.level, s.shop.day).includes(i - 1)
      ? g - (g % pack(i))
      : (s.shop.pantry?.[i] ?? 0),
  );
export const quoteCart = (s: Shift, cart: number[]) => sum(cart.map((n, i) => n * packPrice(s, i)));
// Refill to a shelf par level. None of today's prices, visitors or future orders enter this calculation.
const basePacks = [
  [5, 3, 1, 0, 0, 1],
  [7, 4, 3, 0, 0, 2],
  [9, 4, 3, 2, 0, 2],
  [11, 5, 3, 2, 2, 2],
];
export function standardCart(s: Pick<Shift, "shop" | "stock">) {
  const target =
    s.shop.day === 1
      ? [4, 4, 0, 0, 0, 0]
      : s.shop.day === 2
        ? s.shop.level === 0
          ? [5, 3, 2, 0, 0, 0]
          : [7, 4, 3, 0, 0, 0]
        : basePacks[s.shop.level];
  return s.stock.map((g, i) => Math.max(0, target[i] - Math.floor(g / pack(i))));
}
export const principal = 1_000_000_000;
export const openingCash = 5000;
export const districts = [
  { name: "골목 협동조합", shops: 3, cost: 8000, sales: 50 },
  { name: "역세권 가맹점", shops: 15, cost: 24000, sales: 100 },
  { name: "수도권 가맹점", shops: 80, cost: 60000, sales: 200 },
  { name: "전국 가맹점", shops: 300, cost: 100000, sales: 350 },
] as const;
export function outstanding(p: Shop) {
  return p.debt ?? principal;
}
export function partners(p: Shop) {
  return districts[(p.district ?? 0) - 1]?.shops ?? 0;
}
export function nextDistrict(p: Shop) {
  return districts[p.district ?? 0];
}
export function availableCash(p: Shop, invoice = 0) {
  return Math.max(0, p.cash - (p.due ?? 0) - invoice);
}
export function minimumCart(s: Shift) {
  const cart = s.stock.map(() => 0);
  if (s.stock[0] < 50) cart[0] = 1;
  if (!s.stock.slice(1).some((g) => g >= 10)) {
    let best = 1;
    for (const id of menuIds(s.shop.level, s.shop.day))
      if (packPrice(s, id + 1) < packPrice(s, best)) best = id + 1;
    cart[best] = 1;
  }
  return cart;
}
export function spendingLimit(p: Shop, invoice = 0) {
  const prep = prepareDay(p);
  return availableCash(p, Math.max(invoice, quoteCart(prep, minimumCart(prep))));
}
export function expandNetwork(p: Shop, invoice = 0) {
  const next = nextDistrict(p);
  if (
    !next ||
    !outstanding(p) ||
    p.level !== 3 ||
    p.total < next.sales ||
    next.cost > spendingLimit(p, invoice)
  )
    return p;
  return { ...p, district: (p.district ?? 0) + 1, cash: p.cash - next.cost };
}
export function repay(p: Shop, amount: number, invoice = 0) {
  if (
    !p.total ||
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    amount > outstanding(p) ||
    amount > spendingLimit(p, invoice)
  )
    return p;
  return { ...p, cash: p.cash - amount, debt: outstanding(p) - amount };
}
export function morningWork(p: Shop) {
  const prep = prepareDay(p);
  const shortage = quoteCart(prep, minimumCart(prep)) - availableCash(p);
  if (shortage <= 0 || p.receipt || p.worked === p.day) return p;
  // Only earn enough for a minimum batch and settle outstanding operating fees.
  return { ...p, cash: p.cash + shortage + Math.max(0, (p.due ?? 0) - p.cash), worked: p.day };
}
export function payments(s: Shift) {
  const left = outstanding(s.shop);
  const profit = Math.max(0, net(s));
  const fromCounter = Math.min(
    left,
    Math.floor(profit / 10),
    Math.max(0, s.shop.cash + profit - (s.shop.due ?? 0)),
  );
  // One monthly settlement per played shift. The chain never adds to pocket cash.
  const perShop = 15 * Math.max(0, Math.min(profit, s.gross - s.cost - fee(s), 20_000));
  const fromPartners = Math.min(left - fromCounter, partners(s.shop) * perShop);
  return { fromCounter, fromPartners, perShop, remaining: left - fromCounter - fromPartners };
}
export function affordableCart(s: Shift, budget = availableCash(s.shop)) {
  const target = standardCart(s);
  if (quoteCart(s, target) <= budget) return target;
  const cart = minimumCart(s);
  if (quoteCart(s, cart) > budget) return cart.map(() => 0);
  // Keep batter and fillings balanced as the price of each bag changes.
  while (true) {
    const flour = s.stock[0] + cart[0] * pack(0);
    const fillings = sum(cart.slice(1).map((n, i) => s.stock[i + 1] + n * pack(i + 1)));
    const first = flour * 15 <= fillings * 50 ? 0 : 1;
    const candidates = cart
      .map((_, i) => i)
      .filter((i) => cart[i] < target[i] && (first === 0 ? i === 0 : i > 0));
    candidates.sort((a, b) => cart[a] - cart[b] || packPrice(s, a) - packPrice(s, b));
    const i = candidates.find((i) => quoteCart(s, cart) + packPrice(s, i) <= budget);
    if (i === undefined) return cart;
    cart[i]++;
  }
}
export function backToPrep(s: Shift) {
  if (!s.preparing || s.closed || s.opened) return false;
  s.preparing = false;
  s.hold = false;
  s.until = 0;
  return true;
}
// Keep cooked and half-finished fish, including age and the amount of each open bag.
export function topUp(s: Shift, cart: number[]) {
  if (!s.made || s.opened || s.closed || s.preparing || !s.ordered || !cart.some(Boolean)) return;
  const next = { ...s, ordered: false };
  if (!purchase(next, cart)) return;
  next.selected = s.selected;
  return next;
}

export function purchase(s: Shift, cart: number[]) {
  if (
    s.ordered ||
    s.closed ||
    s.opened ||
    s.elapsed > 0 ||
    !Array.isArray(cart) ||
    cart.length !== s.stock.length
  )
    return false;
  const stock = s.stock.map((g, i) => g + cart[i] * pack(i));
  if (
    !stock.every(
      (g, i) =>
        Number.isInteger(cart[i]) &&
        cart[i] >= 0 &&
        g <= maxPacks * pack(i) &&
        (i === 0 || menuIds(s.shop.level, s.shop.day).includes(i - 1) || g === 0),
    )
  )
    return false;
  const priceDue = quoteCart(s, cart);
  if (priceDue > availableCash(s.shop, s.invoice)) return false;
  if (!s.made && (stock[0] < 50 || !stock.slice(1).some((g) => g >= 10))) return false;
  if (!s.orders.length) s.selected = stock.findIndex((g, i) => i > 0 && g >= 10) - 1;
  s.invoice += priceDue;
  s.stock = stock;
  s.ordered = true;
  return true;
}
// Replanning before opening should never silently cancel an order or an accepted job.
export function replan(s: Shift, shop: Shop, tier: number) {
  if (s.made && !s.opened && !s.orders.length) {
    const next = {
      ...s,
      shop: { ...shop, deck: undefined, receipt: undefined },
      tier,
      slot: s.slot.slice(),
      oiled: s.oiled.slice(),
      tray: s.tray.slice(),
    };
    while (next.slot.length < panCount(shop)) {
      next.slot.push(null);
      next.oiled.push(false);
    }
    while (next.tray.length < traySize(next)) next.tray.push(null);
    return next;
  }
  const plan = s.orders.length
    ? shift({ ...shop, deck: s.shop.deck }, tier, s.festival)
    : prepareDay(shop, tier, s.festival);
  plan.heat = s.heat;
  plan.pledged = s.pledged;
  if (s.ordered) {
    plan.oiled = plan.oiled.map((_, i) => s.oiled[i] ?? false);
    plan.stock = s.stock.slice();
    plan.invoice = s.invoice;
    plan.portion = s.portion;
    plan.ordered = true;
    plan.selected = s.selected;
  }
  return plan;
}
export function canMake(s: Shift, menu: number) {
  if (!s.ordered || s.closed) return false;
  if (s.tray.some((b) => b?.menu === menu)) return true;
  const active = s.slot.filter((_, i) => phase(s, i).name !== "burn");
  return (
    active.some((c) => c?.menu === menu && c.grams > 0) ||
    (s.stock[menu + 1] >= 10 && (s.stock[0] >= 50 || active.some((c) => c?.grams === 0)))
  );
}
export function soldOut(s: Shift) {
  return !s.preparing && !s.closed && s.ordered && need(s) > 0 && !canMake(s, s.orders[indexOfGuest(s)].menu);
}
export function turnAway(s: Shift) {
  if (!soldOut(s)) return false;
  if (s.street) {
    leave(s);
    closeEarly(s);
    return true;
  }
  const before = indexOfGuest(s);
  const later = s.orders.slice(before + 1).some((o) => canMake(s, o.menu));
  if (!later) tick(s, duration(s));
  else {
    // Skip the queue without fast-forwarding cooking on another customer's cake.
    const remaining = s.period - (s.elapsed % s.period);
    for (const c of s.slot) if (c) c.start += remaining;
    tick(s, remaining, true);
  }
  return true;
}
function scoop(s: Shift, menu: number) {
  if (
    !Number.isInteger(menu) ||
    menu < 0 ||
    !menuIds(s.shop.level, s.shop.day).includes(menu) ||
    ![10, 15, 20].includes(s.portion) ||
    s.stock[menu + 1] < s.portion
  )
    return false;
  s.stock[menu + 1] -= s.portion;
  s.cost += Math.round(((s.supply.costs[menu] - s.supply.flour) * s.portion) / 15);
  return true;
}
// The first festival ribbon earns the brass heat guard. Future seasons keep the perk.
export const heatTime = (heat: Heat) => (heat === 1 ? 1.2 : heat === 3 ? 0.8 : 1);
// Preserve the cooked fraction on each face, including the window before burning.
export function setHeat(s: Shift, heat: Heat) {
  if (!s.ordered || s.closed || heat === s.heat || ![1, 2, 3].includes(heat)) return false;
  const ratio = heatTime(heat) / heatTime(s.heat);
  for (const c of s.slot) if (c && c.grams) c.start = s.elapsed - (s.elapsed - c.start) * ratio;
  s.heat = heat;
  return true;
}
function cookTime(s: Shift) {
  return (
    ((s.shop.tools.includes(0) ? 690 : 920) + (changes(s).bake ?? 0) - ((s.shop.badges ?? 0) > 0 ? 70 : 0)) *
    heatTime(s.heat)
  );
}
export function phase(s: Shift, i: number): { name: Phase; fill: number } {
  const cake = s.slot[i];
  if (!cake) return { name: s.oiled[i] ? "oiled" : "empty", fill: 0 };
  const cook = cookTime(s);
  const age = s.elapsed - cake.start;
  const out = ((s.shop.tools.includes(1) ? 3450 : 1950) + (changes(s).window ?? 0)) * heatTime(s.heat);
  if (!cake.grams) return age >= 3600 ? { name: "burn", fill: 0 } : { name: "fill", fill: 1 - age / 3600 };
  if (age < cook) return { name: cake.back ? "back" : "front", fill: age / cook };
  if (age >= cook + out) return { name: "burn", fill: 0 };
  return { name: cake.back ? "ready" : "flip", fill: 1 - (age - cook) / out };
}
function say(s: Shift, message: string) {
  s.hint = message;
  s.until = s.elapsed + 850;
}
// Keep the price promised to the person at the grill. Only people who have
// not ordered yet react to an edited sign. All money already spent stays spent.
export function changeSign(s: Shift, tier: number) {
  if (
    s.preparing ||
    s.closed ||
    !Number.isInteger(tier) ||
    tier < 0 ||
    tier >= prices.length ||
    tier === s.tier
  )
    return;
  if (s.street) {
    s.tier = tier;
    say(s, "새로 오는 손님부터 " + prices[tier].toLocaleString("ko-KR") + "원이에요");
    return;
  }
  if (!s.ordered || !s.orders.length) {
    Object.assign(s, replan(s, s.shop, tier));
    return;
  }
  const i = indexOfGuest(s);
  const current = s.orders[i];
  const previous = s.orders.length;
  const future = ordersFor(s.shop, tier).filter((o) => o.ticket > current.ticket);
  s.orders = s.orders.slice(0, i + 1).concat(future);
  s.served = s.served.slice(0, i + 1).concat(future.map(() => 0));
  s.hotOrders = s.hotOrders.slice(0, i + 1).concat(future.map(() => false));
  s.tier = tier;

  const change = s.orders.length - previous;
  say(
    s,
    change < 0
      ? Math.abs(change) + "팀이 가격을 보고 지나갔어요"
      : change > 0
        ? change + "팀이 줄에 더 섰어요!"
        : "지금 손님은 원래 가격으로 받아요",
  );
  s.until = s.elapsed + 1750;
}
function flipReady(s: Shift) {
  if (s.shop.tools.includes(3)) {
    const speed = cookTime(s);
    for (const c of s.slot)
      if (c && c.grams && !c.back && s.elapsed >= c.start + speed) {
        c.start += speed;
        c.back = true;
      }
  }
}
// Convert real frame deltas once. Timers, cooking and service all share the same game clock.
export const playRate = (slow: boolean, fast: boolean) => (fast ? 2.7 : slow ? 0.585 : 0.9);
export function tick(s: Shift, delta: number, skipWait = false) {
  if (
    !s.ordered ||
    s.closed ||
    s.bulk?.status === "offered" ||
    !Number.isFinite(delta) ||
    (!s.preparing && !s.street && !s.orders.length)
  )
    return;
  if (s.street) {
    advanceStreet(s, Math.max(0, delta));
    return;
  }
  if (!skipWait) s.clock += Math.max(0, delta);
  if (s.preparing) {
    for (const c of s.slot) if (c) c.start -= Math.max(0, delta);
    s.until = Math.max(0, s.until - delta);
    delta = 0;
  }
  const was = indexOfGuest(s);
  const end = Math.min(duration(s), s.elapsed + Math.max(0, delta));
  s.elapsed = end;
  if (indexOfGuest(s) !== was) {
    s.until = 0;
  }
  flipReady(s);
  if (s.preparing) return;
  for (let i = was; i < Math.floor(end / s.period); i++) {
    const departure = { ...s, elapsed: (i + 1) * s.period };
    if (need(s, i) > 0 && !canMake(departure, s.orders[i].menu)) s.shortages++;
  }
  s.closed = s.elapsed >= duration(s);
  wrap(s);
}
export type Pastry = { menu: number; grams: number; baked: number; early: boolean };
export const traySize = (s: Shift) => 10 + s.shop.level * 2 + (changes(s).slots ?? 0);
export const warmMs = (s: Shift) =>
  s.shop.tools.includes(4)
    ? Infinity
    : 1000 * (12 + (s.shop.tools.includes(1) ? 10 : 0) + (changes(s).heat ?? 0));
export const warmth = (s: Shift, b: Pastry) => Math.max(0, 1 - (s.clock - b.baked) / warmMs(s));
export function beginPrep(s: Shift) {
  if (s.preparing || s.closed || !s.ordered || s.elapsed !== 0 || s.opened) return false;
  s.preparing = true;
  s.hold = true;
  return true;
}
export function startServing(s: Shift, random: () => number = Math.random) {
  if (!s.ordered || s.opened || s.closed || s.elapsed > 0) return false;
  if (!s.orders.length) {
    s.period = 11000 + (changes(s).patience ?? 0);
    // Freeze the opening menu. Selling the last portion can still produce a sold-out order.
    const offerings = menuIds(s.shop.level, s.shop.day).filter(
      (id) =>
        s.stock[id + 1] >= 10 ||
        s.tray.some((b) => b?.menu === id) ||
        s.slot.some((c) => c?.menu === id && c.grams > 0),
    );
    s.street = {
      random,
      offerings: offerings.length ? offerings : [s.selected],
      head: 0,
      nextCheck: 2200 + random() * 1500,
      shift: (random() - 0.5) * 7,
      greeted: 0,
      leaveAt: 0,
      refused: 0,
      crowded: 0,
    };
  }
  s.preparing = false;
  s.hold = false;
  s.opened = true;
  s.until = 0;
  return true;
}
export function shelve(s: Shift, i: number) {
  const cake = s.slot[i];
  if (!s.ordered || s.closed || !cake || phase(s, i).name !== "ready") return false;
  const slot = s.tray.indexOf(null);
  if (slot < 0) {
    say(s, "매대가 꽉 찼어요 · 빵을 먼저 꺼내요");
    return false;
  }
  s.tray[slot] = { menu: cake.menu, grams: cake.grams, baked: s.clock, early: s.preparing };
  s.slot[i] = null;
  say(s, menus[cake.menu].name + " " + cake.grams + "g · 매대에 올렸어요");
  return true;
}
export function takeFromTray(s: Shift, i: number) {
  const b = s.tray[i];
  if (!b || !s.ordered || s.preparing || s.closed) return false;
  const buyer = indexOfGuest(s);
  if (!need(s) || s.orders[buyer].menu !== b.menu) {
    say(s, "지금은 이 맛을 찾는 손님이 없어요");
    return false;
  }
  const cold = warmth(s, b) <= 0;
  if (s.tray.length > traySize(s)) s.tray.splice(i, 1);
  else s.tray[i] = null;
  s.traySales++;
  if (b.early) s.preSold++;
  if (cold) s.cold++;
  sell(s, buyer, b.grams, cold);
  return true;
}
export function packGuest(s: Shift, buyer = indexOfGuest(s)) {
  if (s.closed || s.preparing || buyer !== indexOfGuest(s) || !need(s)) return 0;
  const order = s.orders[buyer];
  const batch = s.tray
    .filter((b): b is Pastry => b?.menu === order.menu)
    .sort((a, b) => a.baked - b.baked)
    .slice(0, need(s));
  const before = s.gross;
  for (const b of batch) takeFromTray(s, s.tray.indexOf(b));
  const n = batch.length;
  if (n) s.lastPack = { buyer, at: s.elapsed, count: n };
  if (n >= 2 && !need(s)) {
    s.bundles++;
    const extra = 50 * n * (changes(s).bundle ?? 1);
    s.tips += extra;
    s.bundleTips += extra;
  }
  if (n)
    say(
      s,
      guests[order.who] +
        "에게 " +
        menus[order.menu].name +
        " " +
        n +
        (need(s) ? "마리 전달 · " + need(s) + "마리 남음 · +" : "마리 포장 완료 · +") +
        (s.gross - before).toLocaleString("ko-KR") +
        "원",
    );
  return n;
}
export function clearTray(s: Shift, i: number) {
  if (s.closed || !s.ordered || s.preparing || !s.tray[i]) return false;
  if (s.tray.length > traySize(s)) s.tray.splice(i, 1);
  else s.tray[i] = null;
  s.late++;
  say(s, "매대에서 한 마리를 버렸어요");
  return true;
}
export function tap(s: Shift, i: number) {
  if (
    !s.ordered ||
    (!s.preparing && !s.street && !s.orders.length) ||
    s.closed ||
    !Number.isInteger(i) ||
    i < 0 ||
    i >= s.slot.length
  )
    return;
  const step = phase(s, i);
  const cake = s.slot[i];
  if (!cake) {
    if (s.stock[0] < 50 || !s.stock.slice(1).some((g) => g >= 10)) {
      say(s, "재료가 떨어졌어요");
      return;
    }
    if (!s.oiled[i]) {
      s.oiled[i] = true;
      say(s, "기름칠 완료 · 반죽을 부어요");
      return "oil";
    }
    s.oiled[i] = false;
    s.stock[0] -= 50;
    s.slot[i] = { menu: s.selected, start: s.elapsed, back: false, grams: 0 };
    s.cost += s.supply.flour;
    s.made++;
    s.until = 0;
    return "pour";
  }
  if (step.name === "burn") {
    s.slot[i] = null;
    s.burns++;
    say(s, "탄 빵을 치웠어요");
    return "miss";
  }
  if (step.name === "fill") {
    if (!scoop(s, s.selected)) {
      say(s, menus[s.selected].name + " 부족 · 양이나 맛을 바꿔요");
      return;
    }
    cake.grams = s.portion;
    cake.menu = s.selected;
    cake.start = s.elapsed;
    s.until = 0;
    return "fill";
  }
  if (step.name === "flip") {
    cake.back = true;
    cake.start = s.elapsed;
    s.until = 0;
    return "flip";
  }
  if (step.name !== "ready") {
    say(s, "색이 바뀔 때까지 기다려요");
    return;
  }
  return shelve(s, i) ? "store" : undefined;
}
// A team reviews the order once. Even one cold pastry rules out a speed
// bonus, including when the remaining pastries arrive in another bag.
function reviewService(s: Shift, buyer: number, cold: boolean) {
  if (s.review?.buyer === buyer || (!cold && need(s, buyer) > 0)) return;
  const wait = guestAge(s);
  const points = cold ? -4 : wait <= 2000 ? 3 : wait <= 4000 ? 2 : wait <= 7000 ? 1 : 0;
  const score = Math.max(0, Math.min(100, s.satisfaction + points));
  s.review = { buyer, at: s.elapsed, wait, cold, change: score - s.satisfaction };
  s.satisfaction = score;
}
function sell(s: Shift, buyer: number, grams: number, cold = false) {
  const order = s.orders[buyer];
  const pay = price(order.tier, order.menu) - (cold ? 200 : 0);
  s.gross += pay;
  s.sold++;
  s.served[buyer]++;
  reviewService(s, buyer, cold);
  const match = grams === order.prefer && order.prefer !== 15;
  if (match) s.matches++;
  if (grams === 10 && order.prefer !== 10) s.thin++;
  let tip = match ? 150 : 0;
  if (need(s) === 0) {
    if (s.street) s.street.leaveAt = s.elapsed + 3200;
    tip += 200 + Math.min(300, s.shop.regulars[order.who] * 50);
    s.hotOrders[buyer] = s.review?.buyer === buyer && !s.review.cold;
    if (s.bulk?.ticket === buyer) tip += bulkTip;
    s.perfect++;
  }
  s.tips += tip;
  say(
    s,
    match
      ? "취향 적중! 팁 +" + tip + "원"
      : tip
        ? "주문 완료! 단골 팁 +" + tip + "원"
        : grams === 10
          ? "다음엔 속을 조금 더 주세요!"
          : "따끈한 한 마리 +" + pay + "원",
  );
  if (cold) say(s, "식은 빵이라 200원을 깎아 드렸어요");
  return "sale" as const;
}
// A sweep does only the action shown on the first pan. It never sells a
// different flavour, changes guests, or prepares more than this request.
export function sweep(s: Shift, first: number, last: number, action: Phase) {
  if (
    s.closed ||
    first === last ||
    ![first, last].every((i) => Number.isInteger(i) && i >= 0 && i < s.slot.length)
  )
    return 0;
  const buyer = indexOfGuest(s),
    flavor = s.orders[buyer]?.menu ?? s.selected;
  if (!["empty", "oiled", "fill", "flip", "ready"].includes(action)) return 0;
  let hits = 0;
  const step = last > first ? 1 : -1;
  for (let i = first; i !== last + step; i += step) {
    if (!s.street && !s.hold && !need(s)) break;
    if (phase(s, i).name !== action) continue;
    if (
      !s.street &&
      !s.hold &&
      (action === "empty" || action === "oiled") &&
      (s.selected !== flavor ||
        s.slot.filter((c) => c?.menu === flavor).length + (action === "empty" ? hits : 0) >= need(s))
    )
      break;
    if (!s.street && !s.hold && action === "fill" && s.selected !== flavor) break;
    if (!s.street && !s.hold && action === "ready" && s.slot[i]?.menu !== flavor) continue;
    if (tap(s, i)) hits++;
  }
  if (hits >= 2) {
    s.sweeps++;
    if (!s.street && !s.hold && action === "ready" && need(s) === 0) {
      s.bundles++;
      const extra = 50 * hits * (changes(s).bundle ?? 1);
      s.tips += extra;
      s.bundleTips += extra;
      say(s, "한 봉지 완판! 묶음 팁 +" + extra + "원");
    }
  }
  return hits;
}
// Helpers share a finite number of shifts. A market helper can take the whole
// tray, but their oven still uses the displayed ingredients and takes time.
export function hands(s: Shift) {
  return 1 + s.shop.level + (changes(s).help ?? 0) - s.assists.length;
}
export type Helper = "oven" | "wrap";
export function available(s: Shift, job: Helper) {
  const i = indexOfGuest(s),
    order = s.orders[i];
  if (
    s.preparing ||
    s.hold ||
    !s.ordered ||
    s.closed ||
    !need(s) ||
    hands(s) <= 0 ||
    s.assists.some((a) => a.buyer === i)
  )
    return false;
  if (s.tray.every(Boolean)) return false;
  if (job === "wrap") return s.shop.level >= 1;
  return (
    s.stock[0] >= 50 &&
    s.stock[s.selected + 1] >= s.portion &&
    [10, 15, 20].includes(s.portion) &&
    s.selected === order.menu &&
    need(s) > s.slot.filter((c) => c?.menu === order.menu).length
  );
}
export function assist(s: Shift, job: Helper) {
  if (!available(s, job)) return false;
  const buyer = indexOfGuest(s);
  s.assists.push({ buyer, job });
  if (job === "oven") {
    // A separate mini-oven, one cake per call. No free pastries or extra clock ticks.
    s.stock[0] -= 50;
    s.cost += s.supply.flour;
    scoop(s, s.selected);
    s.made++;
    s.tray[s.tray.indexOf(null)] = { menu: s.selected, grams: s.portion, baked: s.clock, early: false };
    if (need(s)) say(s, "진우가 옆 화구에서 한 마리를 더 구웠어요!");
  } else {
    say(s, "나래가 다 익은 빵을 매대에 옮겨요!");
    wrap(s);
  }
  return true;
}
export function wrapping(s: Shift) {
  const last = s.assists.at(-1);
  return (
    !s.hold &&
    !s.preparing &&
    !s.closed &&
    last?.buyer === indexOfGuest(s) &&
    last.job === "wrap" &&
    need(s) > 0
  );
}
function wrap(s: Shift) {
  if (!wrapping(s)) return;
  const buyer = indexOfGuest(s);
  for (let i = 0; i < s.slot.length && need(s); i++) {
    if (s.slot[i]?.menu === s.orders[buyer].menu && phase(s, i).name === "ready") {
      if (!s.tray.includes(null)) break;
      shelve(s, i);
    }
  }
}
// Optional requests while the next customer is still on the way.
export const stories = [
  [
    "나래가 첫 리본으로 머리를 묶은 동생의 사진을 두고 갔다.",
    "학교 앞 눈사람에게 목도리가 생겼다. 단추는 팥알 두 개.",
    "나래의 앨범 첫 장. 목도리를 두른 눈사람 옆에서 리본을 맨 동생이 웃고 있다.",
  ],
  [
    "진우가 책갈피 뒷면에 작은 달을 그렸다.",
    "진우가 지붕 위 별자리에 붕어라는 이름을 붙였다.",
    "진우의 손그림 별자리가 밤마다 가게를 지켜 준다.",
  ],
  [
    "소라의 기타 소리가 언 손을 녹여 준 저녁.",
    "소라가 그린 공연 포스터에 우리 가게가 실렸다.",
    "첫 줄에서 들은 앙코르. 소라가 우리 골목을 노래했다.",
  ],
  [
    "보리가 젖은 발로 수건에 꽃무늬를 남겼다.",
    "가게 한구석 빈 상자에 보리의 이름을 써 넣었다.",
    "보리 옆에 아기 고양이가 하나 더 웅크렸다.",
  ],
];
export function storyFor(s: Shift, i: number) {
  const { who } = s.orders[i];
  const chapter =
    s.shop.memories[who] + s.hotOrders.slice(0, i).filter((hot, j) => hot && s.orders[j].who === who).length;
  return stories[who][chapter];
}
// Move the line immediately when the customer is done. Never burn items by advancing time invisibly.
export function callNext(s: Shift) {
  if (s.street) {
    if (!s.orders[s.street.head] || s.closed || need(s)) return false;
    leave(s);
    return true;
  }
  if (!s.orders.length || s.preparing || s.closed || need(s) > 0 || s.slot.some(Boolean)) return false;
  tick(s, s.period - (s.elapsed % s.period), true);
  return true;
}
export function challenge(s: Shift) {
  const night = (s.shop.day - 1) % 4;
  const season = 1 + Math.floor((s.shop.day - 1) / 4);
  const hard = Math.min(2, Math.floor((s.shop.badges ?? 0) / 2));
  const tasks = [
    { title: "첫눈 배달", what: "주문을 다 채운 팀", target: 3 + hard, done: s.perfect },
    { title: "축제 간식차", what: "제값에 판 붕어빵", target: 10 + 2 * hard, done: s.sold - s.cold },
    {
      title: "찬바람 단골전",
      what: "서로 다른 단골 접대",
      target: 3 + Math.min(1, hard),
      done: new Set(s.orders.filter((_, i) => !need(s, i)).map((o) => o.who)).size,
    },
    {
      title: "야시장 결승",
      what: "완판한 팀",
      target: 4 + hard,
      done: s.perfect,
    },
  ];
  const task = tasks[night];
  // Alternate the contract after the first four nights: a flawless run and a tasting tour.
  if (season % 2 === 0 && night === 0) {
    let chain = 0,
      best = 0;
    for (let i = 0; i < s.orders.length; i++) {
      chain = need(s, i) === 0 ? chain + 1 : 0;
      best = Math.max(best, chain);
    }
    Object.assign(task, { title: "한 줄 배달", what: "연속 완판 기록", done: best });
  }
  const tasting = season % 2 === 0 && night === 2 && s.shop.level >= 1;
  if (tasting)
    Object.assign(task, {
      title: "골목 시식회",
      what: "완판한 맛",
      target: menuCount(s.shop.level),
      done: new Set(s.orders.filter((_, i) => !need(s, i)).map((o) => o.menu)).size,
    });
  const maximum = [
    s.orders.length,
    sum(s.orders.map((o) => o.count)),
    new Set(s.orders.map((o) => (tasting ? o.menu : o.who))).size,
    s.orders.length,
  ][night];
  const waste = s.closed ? s.made - s.sold : s.burns + s.late;
  const clean = night !== 3 || (!s.cold && !waste);
  const pass = task.done >= task.target && clean;
  const punches = (s.shop.punches ?? 0) + Number(pass);
  const win = night === 3 && punches >= 3;
  return {
    ...task,
    maximum,
    season,
    night,
    clean,
    waste,
    pass,
    win,
    punches,
    prize: (pass ? 700 : 0) + (win ? 2500 : 0),
  };
}
export function settle(s: Shift): Shop {
  if (!s.closed) throw new Error("아직 마감 전입니다.");
  const p = s.shop;
  const pay = payments(s);
  const balance = p.cash - pay.fromCounter + net(s) + challenge(s).prize - (p.due ?? 0);
  const mission = challenge(s);
  const regulars = p.regulars.slice();
  s.orders.forEach((o, i) => {
    if (need(s, i) === 0) regulars[o.who]++;
  });
  const memories = p.memories.slice();
  s.orders.forEach((o, i) => {
    if (s.hotOrders[i]) memories[o.who] = Math.min(3, memories[o.who] + 1);
  });
  return {
    ...p,
    debt: pay.remaining,
    satisfaction: s.satisfaction,
    memories,
    deck: nextDeck(s),
    tier: s.tier,
    badges: (p.badges ?? 0) + Number(mission.win),
    punches: mission.night === 3 ? 0 : mission.punches,
    away: lostTeams(s),
    fame: Math.max(
      0,
      Math.min(
        4,
        (p.fame ?? 0) +
          Number(s.matches >= 3) -
          Number(s.thin >= 2) +
          (s.perfect >= stops[p.level].guest ? 1 : s.perfect * 2 < s.orders.length ? -1 : 0),
      ),
    ),
    day: p.day + 1,
    pantry: carried(s),
    due: Math.max(0, -balance),
    cash: Math.max(0, balance),
    total: p.total + s.sold,
    best: Math.max(p.best, net(s)),
    regulars,
    star:
      p.star ||
      (s.festival &&
        s.perfect >= 7 &&
        s.perfect === s.orders.length &&
        !s.late &&
        !s.cold &&
        s.made === s.sold),
    stamp: p.stamp || (p.level === 3 && s.perfect >= 5),
  };
}
export function goal(shop: Shop, invoice = 0) {
  const next = stops[shop.level + 1],
    left = stops[shop.level].goal - spendingLimit(shop, invoice);
  if (!shop.total) return "첫 손님에게 붕어빵 팔기";
  if (!next) {
    if (!shop.stamp) return "하루 5팀 완판으로 단골 명점 되기";
    if (!shop.star) return "별빛 야시장 · 7팀 이상 전원 완판 · 할인·폐기 없이";
    if (sum(shop.memories) < 12) return "단골의 사연 모으기 · " + sum(shop.memories) + "/12";
    return "겨울 이야기 완성 · 하루 최고 순익에 도전";
  }
  return next.name + "까지 " + (left <= 0 ? "이전 가능" : left.toLocaleString("ko-KR") + "원");
}
