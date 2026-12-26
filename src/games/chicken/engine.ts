import { kitchenEvent } from "./events";

// All cash values in the fictional restaurant are in 천원.
export const initial = 360;
export const target = 2400;
export const nights = 10;
export const recipes = [
  { name: "시장 후라이드", extra: 0, cost: 8, level: 0, color: "#f8b84c" },
  { name: "매콤 양념", extra: 2, cost: 9, level: 1, color: "#ef7342" },
  { name: "마늘 바삭", extra: 4, cost: 10, level: 2, color: "#d8b461" },
];
export const gear = [
  { name: "쌍둥이 튀김기", price: 110, detail: "하루 조리량 8마리 추가" },
  { name: "보온 배달함", price: 72, detail: "남는 닭 최대 6마리 배달 · 마리당 4천원 할인" },
  { name: "시장 직거래", price: 93, detail: "모든 메뉴의 마리당 원가 1천원 절약" },
  { name: "주방 보조 솔", price: 79, detail: "노릇한 시간 연장 · 이탈 1명 방지 · 포장 1개 대신 담기" },
];
const streets = [
  ["동네 축구 결승", "조기축구회", 4, 0, "경기가 시작되기 전에 가져가도 되죠?"],
  ["야시장 개장", "야시장 상인회", 3, 1, "옆집 사장님들이 다 같이 기다려요."],
  ["봄비 내리는 밤", "버스 차고지", -2, 2, "막차 운행을 끝내고 동료들이랑 들를게요."],
  ["졸업식 뒤풀이", "사진 동아리", 5, 0, "친구들이랑 마지막 단체 사진을 찍어요."],
  ["매운맛 먹방 방송", "근처 방송국", 6, 1, "촬영장으로 바로 보낼게요!"],
  ["한강 야외 공연", "무대 설치팀", 1, 2, "오늘은 새벽까지 일해야 해요."],
  ["옆집 반값 행사", "대학 기숙사", -3, 0, "회비가 얼마 없는데 괜찮을까요?"],
  ["근처 공원 개방", "동네 소방대", 3, 2, "저희도 한 끼 먹고 가렵니다."],
  ["골목 불꽃놀이", "야간 경비팀", 5, 1, "동료들 몫도 챙겨야 해서요."],
  ["광장 응원전", "붉은 셔츠 모임", 8, 2, "연장전까지 갈 것 같아요!"],
] as const;

// The same local event attracts different callers as the shop moves.
const neighborhood = [
  ["골목 응원단", "중계 소리가 여기까지 들리죠? 골 넣기 전에 부탁해요."],
  ["골목 공방", "오늘 처음 야시장에 나가요. 긴장해서 밥도 못 먹었어요."],
  ["골목 빨래방", "우산을 안 가져온 분들이 다 여기서 비를 피하고 있어요."],
  ["골목 공부방", "졸업한 아이들이 선생님 보러 왔대요."],
  ["매운맛 동호회", "그 방송에 나온 양념, 우리 골목에서도 먹을 수 있다고요?"],
  ["동네 밴드", "저 무대에서 내년엔 꼭 우리 노래를 불러 보자고요."],
  ["골목 하숙집", "옆집은 벌써 다 팔렸대요. 학생들 저녁 좀 부탁해요."],
  ["반려견 산책 모임", "공원 돌다 냄새에 끌려왔어요. 사람들 것만 주세요."],
  ["옥탑 영화회", "오늘은 영화 대신 불꽃을 보기로 했어요."],
  ["동네 미용실", "오늘은 셔터 일찍 내리고 다 같이 응원 가요."],
] as const;
const station = [
  ["원정 응원단", "막차를 타야 해요. 응원 깃발 보이시죠?"],
  ["역 광장 푸드트럭", "장사 끝나고 다 같이 철수하기 전에 먹으려고요."],
  ["역무실 야간조", "비 때문에 막차가 늦어졌어요. 야식 부탁해요."],
  ["졸업 여행반", "기차 타기 전에 역 앞에서 한 번 더 모이기로 했어요."],
  ["먹방 원정대", "방송 보고 두 시간 기차 타고 왔어요!"],
  ["공연 귀갓길 모임", "앙코르만 세 번이에요! 역에 도착하면 바로 받을게요."],
  ["환승 센터", "옆집 줄이 승강장까지 왔어요. 저희는 여기 단골이죠."],
  ["관광 안내소", "공원 가는 길을 묻는 손님들께 여기 꼭 들르라고 했어요."],
  ["역 앞 사진관", "장노출로 찍은 불꽃 사진 한 장 가져다 드릴게요."],
  ["응원 열차 승무원", "오늘 마지막 특별 열차가 들어와요. 다들 배고프대요."],
] as const;

export type Route = "regular" | "club" | "delivery";
export type Crisp = "pale" | "gold" | "dark";
export const colorAt = (position: number): Crisp =>
  position < 0.35 ? "pale" : position <= 0.65 ? "gold" : "dark";
export const tip = (s: State) => (s.crisp === "gold" ? 1 : 0);
export interface Ticket {
  recipe: number;
  price: number;
  batch: number;
}
interface Receipt {
  incident?: { id: string; result: string };
  counterSales?: { hits: number; total: number; extra: number };
  packing?: { errors: number; extra: number };
  stamp?: boolean;
  quest?: string;
  recipe: string;
  sold: number;
  waste: number;
  missed: number;
  extra: number;
  revenue: number;
  cost: number;
  rent: number;
  net: number;
  fans: number;
  review: string;
}
export interface State {
  aid?: boolean;
  draft?: Ticket;
  kitchen?: "news" | "cook";
  seed: number;
  tours?: number;
  medals?: number;
  cash: number;
  gear: number[];
  fans: number;
  log: Receipt[];
  ticket: Ticket | null;
  crisp: Crisp | null;
  counter?: { step: number; hits: number; combo: number; extra: number };
  pack?: { route: "delivery" | "club"; step: number; errors: number };
  handoff?: { errors: number; lost: number };
  phase: "market" | "sale" | "receipt" | "end";
}
export function start(seed: number): State {
  return { seed, cash: initial, gear: [], fans: 0, log: [], ticket: null, crisp: null, phase: "market" };
}

export const challenges = [
  "노릇할 때 건져 팁 받기",
  "단체 예약 성사",
  "남김없이 다 팔기",
  "조리부터 마감까지 매장 손님 모두 응대",
  "인기 메뉴를 기본가보다 비싸게 팔기",
];
export const challenge = (s: State) => (s.seed + (s.tours ?? 0) + s.log.length * 3) % challenges.length;
export const stamps = (s: State) => s.log.filter((e) => e.stamp).length;
export const awarded = (s: State) => (s.medals ?? 0) + stamps(s);
export function carry(fresh: State, finished: State): State {
  return { ...fresh, tours: (finished.tours ?? 0) + 1, medals: awarded(finished) };
}
export const sold = (s: State) => s.log.reduce((n, day) => n + day.sold, 0);
export const tier = (s: State) => (sold(s) >= 76 ? 2 : sold(s) >= 24 ? 1 : 0);
export const roundEvent = (s: State) => kitchenEvent(s, tier(s));
export const capacity = (s: State) =>
  14 + 5 * tier(s) + ((s.medals ?? 0) >= 5 ? 2 : 0) + (s.gear.includes(0) ? 8 : 0);
export const venue = (level: number) => ["시장 포장마차", "골목 치킨집", "역전 직영점"][level];
export const marketShift = (s: State) => [0, 1, 0, -1, 1, -1][(s.seed + s.log.length) % 6];
export const unitCost = (s: State, recipe: number) =>
  recipes[recipe].cost +
  marketShift(s) -
  Number(s.gear.includes(2)) -
  Number(recipe === 0 && roundEvent(s)?.effect === "crumb");
export function kitchenSteps(s: State) {
  return [
    "raw",
    "fry",
    ...(s.ticket?.recipe === 1 ? ["chili"] : s.ticket?.recipe === 2 ? ["garlic"] : []),
    ...(tier(s) === 2 ? ["stamp"] : []),
    "serve",
  ] as const;
}
export const loseGuests = (s: State, errors: number, crisp: Crisp) =>
  Math.min(
    3,
    Math.max(
      0,
      errors +
        Number(crisp === "dark") +
        Number(errors > 0 && roundEvent(s)?.effect === "relay") -
        Number(s.gear.includes(3)),
    ),
  );
export const rent = (s: State) => 32 + tier(s) * 12;
export const maxOrder = (s: State, recipe: number) =>
  Math.max(0, Math.min(capacity(s), Math.floor((s.cash - rent(s)) / unitCost(s, recipe))));
export const priceList = (recipe: number) => [15, 18, 21].map((price) => price + recipes[recipe].extra);

export function event(s: State) {
  const index = (s.seed + s.log.length * 3) % streets.length;
  const [name, original, bonus, favorite, line] = streets[index];
  const level = tier(s);
  const [club, message] = level === 2 ? station[index] : level === 1 ? neighborhood[index] : [original, line];
  const preferred = Math.min(favorite, level);
  return { name, club, bonus, preferred, message };
}
export function environment(s: State) {
  const day = event(s);
  return (
    day.name +
    " · " +
    recipes[day.preferred].name +
    " 인기 · 도매가 " +
    ["1천 원 하락", "유지", "1천 원 상승"][1 + marketShift(s)]
  );
}

// The forecast and the actual queue consult the same offer. The club can
// change its bid after tasting, but never changes the posted walk-in price.
export function terms(s: State, recipe: number, price: number) {
  const effect = roundEvent(s)?.effect;
  const affordable = price <= priceList(recipe)[1];
  const sample = s.crisp === "gold";
  const changed = recipes[recipe].name !== s.log.at(-1)?.recipe;
  const local =
    effect === "matinee" && price === priceList(recipe)[0]
      ? 3
      : effect === "rain" || (effect === "train" && recipe === 2)
        ? -3
        : effect === "spicy" && recipe === 1
          ? 4
          : effect === "fair" && affordable && recipe === event(s).preferred
            ? 2
            : 0;
  const group =
    effect === "rain" ? 3 : effect === "rally" && affordable ? 4 : effect === "train" && recipe !== 2 ? 2 : 0;
  const bid = effect === "sample" && sample ? 2 : effect === "variety" && changed ? 3 : 0;
  return { local, group, bid };
}

function response(s: State, receipt: Receipt) {
  const card = roundEvent(s);
  if (!card) return;
  if (s.aid)
    return {
      id: card.id,
      result: s.handoff?.errors
        ? "다른 손님에게 건넸다가 은영 씨를 다시 찾았어요."
        : "은영 씨가 교대 전에 동료들에게 간식을 돌렸어요.",
    };
  const t = s.ticket;
  if (!t) return { id: card.id, result: "옆집을 도운 날이라 오늘 제안은 지나갔어요." };
  const { local, group, bid } = terms(s, t.recipe, t.price);
  const club = s.pack?.route === "club";
  const result = {
    matinee: local ? "학생 셋이 줄에 합류했어요." : "학생들 용돈으로는 비쌌어요.",
    rain: club ? "빗속 손님이 단체 포장으로 받아 갔어요." : "빗속 단체 포장 대신 매장 손님부터 챙겼어요.",
    relay: s.handoff?.errors
      ? "교대까지 기다리지 못한 손님이 있었어요."
      : "교대 전에 첫 상자를 정확하게 전했어요.",
    sample: !bid
      ? "시식 뒤에도 단체 제안은 그대로였어요."
      : club
        ? "바삭한 맛에 총무가 마리당 2천 원 더 냈어요."
        : "시식으로 오른 단체가 대신 매장 주문을 받았어요.",
    wrap: club
      ? s.pack?.errors
        ? "치킨무 상자를 다시 확인했어요."
        : "두 방에 치킨무를 나눠 보냈어요."
      : "매장 판매를 택해 두 방 포장은 쉬었어요.",
    honey: receipt.counterSales
      ? "합창단 꿀 소스 주문을 마쳤어요."
      : "합창단을 따로 받지 않고 상자째 팔았어요.",
    crumb:
      t.recipe === 0
        ? "공동 구매로 " + (t.batch * 1000).toLocaleString("ko-KR") + "원 아꼈어요."
        : "공동 구매 대신 다른 맛을 골랐어요.",
    fair: local ? "맛집 지도를 든 두 손님이 더 왔어요." : "지도에 실린 메뉴와 가격을 찾던 분들이 지나갔어요.",
    rally: !group
      ? "회비가 모자라 추가 요청은 없었어요."
      : club
        ? "가족 모임에 " + receipt.extra + "마리를 보냈어요."
        : "가족 포장보다 매장 주문을 먼저 받았어요.",
    spicy: local ? "댄스팀 네 명이 양념을 찾아왔어요." : "댄스팀은 양념을 파는 날 다시 오겠대요.",
    variety: !bid
      ? "어제와 같은 메뉴라 제안은 그대로였어요."
      : club
        ? "다른 메뉴로 마리당 3천 원을 더 받았어요."
        : "다른 맛을 찾던 단체 대신 매장 주문을 받았어요.",
    train: local
      ? "마늘 향이 부담스러운 승객 셋이 지나갔어요."
      : club
        ? "승객을 위해 " + receipt.extra + "마리를 포장했어요."
        : "승객의 단체 주문 대신 매장을 먼저 챙겼어요.",
  }[card.effect];
  return { id: card.id, result };
}
export function estimate(s: State, recipe: number, price: number) {
  const day = event(s);
  const response = (18 + recipes[recipe].extra - price) * 1.5;
  return Math.max(
    4,
    Math.round(
      9 +
        day.bonus +
        6 * tier(s) +
        s.fans +
        response +
        (recipe === day.preferred ? 3 : -1) +
        terms(s, recipe, price).local,
    ),
  );
}
export function suggest(s: State): Ticket {
  const recipe = event(s).preferred;
  const price = priceList(recipe)[1];
  return { recipe, price, batch: Math.min(maxOrder(s, recipe), estimate(s, recipe, price)) };
}

function surprise(s: State, salt: number) {
  const value = Math.sin((s.seed + 1) * 0.19 + (s.log.length + 1) * 57.39 + salt * 12.64) * 13872;
  return value - Math.floor(value);
}
export function rush(s: State, t: Ticket) {
  const arrivals = estimate(s, t.recipe, t.price) + Math.floor(surprise(s, 1) * 7) - 3;
  const regulars = Math.max(1, arrivals - (s.handoff?.lost ?? 0));
  const { group, bid } = terms(s, t.recipe, t.price);
  const requested = Math.min(t.batch, 3 + tier(s) * 2 + Math.floor(surprise(s, 2) * 5) + group);
  const clubPrice = recipes[t.recipe].extra + 13 + Math.floor(surprise(s, 3) * 8) + bid;
  return { regulars, requested, clubPrice, delivery: Math.min(6, Math.max(0, t.batch - regulars)) };
}

export const sides = ["치킨무", "탄산", "소스"];
export function packingList(s: State, route: "delivery" | "club") {
  const offset = s.seed + s.log.length * 5 + (route === "delivery" ? 1 : 0);
  const list = Array.from({ length: 2 + tier(s) }, (_, i) => (offset + i * ((offset % 2) + 1)) % 3);
  if (route === "club" && roundEvent(s)?.effect === "wrap") list[0] = list[list.length - 1] = 0;
  return list;
}
export const toppings = ["꿀", "매콤", "치즈"];
export const hats = ["빨간 모자", "초록 모자", "파란 모자"];
export function guests(s: State) {
  const size = Math.min(2 + tier(s) * 2, s.ticket?.batch ?? 0, s.ticket ? rush(s, s.ticket).regulars : 0);
  const code = s.seed + s.log.length * 7 + (s.ticket?.recipe ?? 0);
  const honey = roundEvent(s)?.effect === "honey";
  return Array.from({ length: size }, (_, i) => ({
    customer: (code + i * ((code % 2) + 1)) % 3,
    flavor: honey ? 0 : (Math.floor(code / 3) + i * (1 + (code % 2)) + (i > 2 ? 1 : 0)) % 3,
  }));
}
export const packingTip = (quantity: number, errors: number) => quantity * (1 - Math.min(errors, 2));
export type Action =
  | { kind: "draft"; ticket: Ticket }
  | { kind: "load" }
  | { kind: "cook"; recipe: number; price: number }
  | { kind: "counter" }
  | { kind: "top"; step: number; customer: number; flavor: number }
  | { kind: "pack"; item: number }
  | { kind: "cancel" }
  | { kind: "open"; ticket: Ticket }
  | { kind: "serve"; route: Route }
  | { kind: "handoff"; position: number; errors: number }
  | { kind: "next" }
  | { kind: "upgrade"; i: number }
  | { kind: "relief" };

function settle(s: State, receipt: Receipt): State {
  const log = [...s.log, { ...receipt, incident: response(s, receipt) }];
  return {
    ...s,
    log,
    cash: s.cash + receipt.net,
    fans: Math.min(7, Math.max(0, s.fans + receipt.fans)),
    ticket: null,
    crisp: null,
    handoff: undefined,
    pack: undefined,
    counter: undefined,
    kitchen: undefined,
    aid: undefined,
    draft: undefined,
    phase: "receipt",
  };
}
export function advance(s: State, a: Action): State {
  if (s.phase === "receipt") {
    if (a.kind === "next") return { ...s, phase: s.log.length === nights ? "end" : "market" };
    if (s.log.length === nights) return s;
    if (a.kind !== "upgrade") return s;
    const item = gear[a.i];
    if (!item || s.gear.includes(a.i) || s.cash < item.price + rent(s) + unitCost(s, 0) * 4) return s;
    return { ...s, gear: [...s.gear, a.i], cash: s.cash - item.price };
  }
  if (s.phase === "market") {
    if (a.kind === "relief" && maxOrder(s, 0) < 4)
      return { ...s, phase: "sale", aid: true, draft: undefined, ticket: { recipe: 0, batch: 4, price: 18 } };
    if (a.kind !== "open" && a.kind !== "draft") return s;
    const t = a.ticket;
    if (
      !Number.isInteger(t.recipe) ||
      !recipes[t.recipe] ||
      recipes[t.recipe].level > tier(s) ||
      !priceList(t.recipe).includes(t.price) ||
      !Number.isInteger(t.batch) ||
      t.batch < 1 ||
      t.batch > maxOrder(s, t.recipe)
    )
      return s;
    if (a.kind === "draft") return { ...s, draft: { ...t } };
    return { ...s, ticket: { ...t }, draft: undefined, phase: "sale" };
  }
  if (s.phase !== "sale" || !s.ticket) return s;
  if (!s.handoff && !s.kitchen) return a.kind === "load" ? { ...s, kitchen: "news" } : s;
  if (s.kitchen === "news") {
    if (s.aid) return a.kind === "cook" && a.recipe === 0 && a.price === 18 ? { ...s, kitchen: "cook" } : s;
    if (
      a.kind !== "cook" ||
      !Number.isInteger(a.recipe) ||
      !recipes[a.recipe] ||
      recipes[a.recipe].level > tier(s) ||
      !priceList(a.recipe).includes(a.price) ||
      maxOrder(s, a.recipe) < s.ticket.batch
    )
      return s;
    return { ...s, kitchen: "cook", ticket: { ...s.ticket, recipe: a.recipe, price: a.price } };
  }
  if (a.kind === "handoff") {
    if (
      s.handoff ||
      !Number.isFinite(a.position) ||
      a.position < 0 ||
      a.position > 1 ||
      !Number.isSafeInteger(a.errors) ||
      a.errors < 0
    )
      return s;
    const crisp = colorAt(a.position);
    const lost = Math.min(rush(s, s.ticket).regulars - 1, loseGuests(s, a.errors, crisp));
    if (s.aid) {
      const revenue = 150 + Number(crisp === "gold") * 4 + Number(!a.errors) * 5;
      return settle(
        { ...s, crisp, handoff: { errors: a.errors, lost } },
        {
          recipe: "옆집 주방 일손 돕기",
          sold: 0,
          waste: 0,
          missed: 0,
          extra: 0,
          revenue,
          cost: 0,
          rent: rent(s),
          net: revenue - rent(s),
          fans: 0,
          review:
            "일당 15만 원에 추가 수당 " + (revenue - 150) + "천 원을 받았어요. 내 가게 판매량은 그대로예요.",
        },
      );
    }
    return { ...s, crisp, handoff: { errors: a.errors, lost } };
  }
  if (!s.handoff || !s.crisp) return s;
  const t = s.ticket;
  const { regulars, requested, clubPrice, delivery } = rush(s, t);
  const pack = s.pack;
  let counterSales: Receipt["counterSales"];
  if (s.counter) {
    const { step, hits, combo, extra } = s.counter;
    const line = guests(s);
    if (
      a.kind !== "top" ||
      step !== a.step ||
      ![0, 1, 2].includes(a.customer) ||
      ![0, 1, 2].includes(a.flavor)
    )
      return s;
    const right = a.customer === line[step].customer && a.flavor === line[step].flavor;
    const next = {
      step: step + 1,
      hits: hits + Number(right),
      combo: right ? combo + 1 : 0,
      extra: extra + (right ? (combo >= 2 ? 4 : 2) : -1),
    };
    if (next.step < line.length) return { ...s, counter: next };
    counterSales = { hits: next.hits, total: line.length, extra: next.extra };
  } else if (!pack && a.kind === "counter" && guests(s).length >= 2) {
    const help = Number(s.gear.includes(3));
    return { ...s, counter: { step: help, hits: help, combo: help, extra: 2 * help } };
  } else if (pack) {
    if (a.kind === "cancel" && pack.step === Number(s.gear.includes(3)) && !pack.errors)
      return { ...s, pack: undefined };
    if (a.kind !== "pack" || ![0, 1, 2].includes(a.item)) return s;
    const order = packingList(s, pack.route);
    if (order[pack.step] !== a.item) return { ...s, pack: { ...pack, errors: pack.errors + 1 } };
    if (pack.step + 1 < order.length) return { ...s, pack: { ...pack, step: pack.step + 1 } };
  } else {
    if (a.kind !== "serve") return s;
    if (a.route === "delivery" && (!delivery || !s.gear.includes(1))) return s;
    if (a.route !== "regular")
      return { ...s, pack: { route: a.route, step: Number(s.gear.includes(3)), errors: 0 } };
  }
  const takeout = pack?.route === "club" ? requested : 0;
  const local = Math.min(regulars, t.batch - takeout);
  const bike = pack?.route === "delivery" ? delivery : 0;
  const packing = pack ? { errors: pack.errors, extra: packingTip(takeout + bike, pack.errors) } : undefined;
  const sold = takeout + local + bike,
    missed = regulars - local + s.handoff.lost,
    waste = t.batch - sold;
  const revenue =
    takeout * clubPrice +
    local * t.price +
    bike * (t.price - 4) +
    sold * tip(s) +
    (packing?.extra ?? 0) +
    (counterSales?.extra ?? 0);
  const cost = t.batch * unitCost(s, t.recipe);
  const fans = missed > 4 ? -1 : missed <= 1 ? 1 : 0;
  const review =
    missed > 4
      ? "줄을 섰는데 제 앞에서 마지막 한 마리가 나갔어요."
      : bike
        ? "자전거 벨이 울려서 나가 보니 아직 뜨끈하더라고요!"
        : takeout
          ? event(s).club + "입니다. 벌써 빈 상자만 남았어요. 다음에 또 부탁해요!"
          : waste > 2
            ? "마감할 때 보니 많이 남았던데, 다음엔 조금만 튀겨도 되겠어요."
            : s.crisp === "gold"
              ? [
                  "옆집에서 바삭 소리가 들려서 왔어요. 팁 두고 갈게요!",
                  "양념이 이렇게 묻었는데 튀김옷이 바삭하네요!",
                  "막차에서 열어 보니 마늘 향이 온 칸에 퍼졌어요.",
                ][t.recipe]
              : [
                  "어릴 적 시장에서 먹던 그 맛이에요.",
                  "입술은 매운데 손이 자꾸 가요.",
                  "마늘 한 조각도 안 남겼어요.",
                ][t.recipe];
  const mission = challenge(s);
  const stamp = [
    s.crisp === "gold",
    takeout > 0,
    waste === 0,
    missed === 0,
    t.recipe === event(s).preferred && t.price > priceList(t.recipe)[1],
  ][mission];
  return settle(s, {
    packing,
    counterSales,
    stamp,
    quest: challenges[mission],
    recipe: recipes[t.recipe].name,
    sold,
    waste,
    missed,
    extra: takeout + bike,
    revenue,
    cost,
    rent: rent(s),
    net: revenue - cost - rent(s),
    fans: Math.min(7, Math.max(0, s.fans + fans)) - s.fans,
    review:
      s.log.at(-1)?.review === review
        ? missed > 4
          ? "또 빈손으로 돌아가네요. 다음엔 몇 시부터 줄을 서야 할까요?"
          : bike
            ? "오늘도 제일 따뜻한 조각부터 먹었어요. 배달 고마워요!"
            : waste > 2
              ? "옆 가게는 일찍 닫았는데 여기엔 아직 닭이 많네요."
              : "어제 먹은 맛이 생각나서 오늘은 친구까지 데려왔어요."
        : review,
  });
}

export function isState(s: State): boolean {
  if (
    !s ||
    !Number.isSafeInteger(s.seed) ||
    s.seed < 0 ||
    ![s.tours ?? 0, s.medals ?? 0].every((v) => Number.isSafeInteger(v) && v >= 0) ||
    !Number.isSafeInteger(s.cash) ||
    s.cash < 0 ||
    (s.crisp !== null && (!["pale", "gold", "dark"].includes(s.crisp) || s.phase !== "sale")) ||
    (s.handoff !== undefined &&
      (!s.handoff ||
        !s.crisp ||
        !Number.isSafeInteger(s.handoff.errors) ||
        s.handoff.errors < 0 ||
        !Number.isSafeInteger(s.handoff.lost) ||
        s.handoff.lost < 0 ||
        s.handoff.lost > 3)) ||
    (s.counter !== undefined &&
      (!s.counter ||
        !s.handoff ||
        !!s.pack ||
        !s.ticket ||
        ![s.counter.step, s.counter.hits, s.counter.combo, s.counter.extra].every(Number.isSafeInteger) ||
        s.counter.step < 0 ||
        s.counter.step >= guests(s).length ||
        s.counter.hits > s.counter.step ||
        s.counter.combo > s.counter.hits ||
        s.counter.extra > s.counter.step * 4 ||
        s.counter.extra < -s.counter.step)) ||
    (s.pack !== undefined &&
      (!s.pack ||
        !s.ticket ||
        !s.handoff ||
        !["club", "delivery"].includes(s.pack.route) ||
        (s.pack.route === "delivery" && (!s.gear.includes(1) || !rush(s, s.ticket).delivery)) ||
        !Number.isSafeInteger(s.pack.errors) ||
        s.pack.errors < 0 ||
        !Number.isInteger(s.pack.step) ||
        s.pack.step < Number(s.gear.includes(3)) ||
        s.pack.step >= packingList(s, s.pack.route).length)) ||
    !Number.isInteger(s.fans) ||
    s.fans < 0 ||
    s.fans > 7 ||
    !Array.isArray(s.gear) ||
    !s.gear.every((i) => Number.isInteger(i) && gear[i]) ||
    !Array.isArray(s.log) ||
    s.log.length > nights ||
    !s.log.every(
      (e) =>
        !!e &&
        typeof e.recipe === "string" &&
        typeof e.review === "string" &&
        (e.incident === undefined ||
          (!!e.incident && typeof e.incident.id === "string" && typeof e.incident.result === "string")) &&
        [e.sold, e.waste, e.missed, e.extra, e.revenue, e.cost, e.rent, e.net, e.fans].every(
          Number.isSafeInteger,
        ),
    )
  )
    return false;
  if (
    (s.phase === "end" ? s.log.length !== nights : s.phase !== "receipt" && s.log.length === nights) ||
    (s.phase === "receipt" && !s.log.length)
  )
    return false;
  if (
    s.draft !== undefined &&
    (!s.draft || s.phase !== "market" || advance(s, { kind: "draft", ticket: s.draft }) === s)
  )
    return false;
  if (
    s.kitchen !== undefined &&
    (s.phase !== "sale" || !["news", "cook"].includes(s.kitchen) || (s.kitchen === "news" && s.handoff))
  )
    return false;
  if (s.phase !== "sale")
    return ["receipt", "market", "end"].includes(s.phase) && s.ticket === null && s.aid === undefined;
  const t = s.ticket;
  if (s.aid)
    return (
      s.aid === true &&
      !s.handoff &&
      !!t &&
      t.batch === 4 &&
      t.recipe === 0 &&
      t.price === 18 &&
      maxOrder(s, 0) < 4
    );
  return (
    !!t &&
    Number.isInteger(t.recipe) &&
    !!recipes[t.recipe] &&
    recipes[t.recipe].level <= tier(s) &&
    priceList(t.recipe).includes(t.price) &&
    Number.isInteger(t.batch) &&
    t.batch >= 1 &&
    t.batch <= maxOrder(s, t.recipe)
  );
}
