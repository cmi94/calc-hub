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
  seed: number;
  cash: number;
  gear: number[];
  fans: number;
  log: Receipt[];
  ticket: Ticket | null;
  crisp: Crisp | null;
  phase: "market" | "sale" | "receipt" | "end";
}
export function start(seed: number): State {
  return { seed, cash: initial, gear: [], fans: 0, log: [], ticket: null, crisp: null, phase: "market" };
}

export const sold = (s: State) => s.log.reduce((n, day) => n + day.sold, 0);
export const tier = (s: State) => (sold(s) >= 76 ? 2 : sold(s) >= 24 ? 1 : 0);
export const capacity = (s: State) => 14 + 5 * tier(s) + (s.gear.includes(0) ? 8 : 0);
export const venue = (level: number) => ["시장 포장마차", "골목 치킨집", "역전 직영점"][level];
export const unitCost = (s: State, recipe: number) => recipes[recipe].cost - Number(s.gear.includes(2));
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
export function estimate(s: State, recipe: number, price: number) {
  const day = event(s);
  const response = (18 + recipes[recipe].extra - price) * 1.5;
  return Math.max(
    4,
    Math.round(9 + day.bonus + 6 * tier(s) + s.fans + response + (recipe === day.preferred ? 3 : -1)),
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
  const regulars = estimate(s, t.recipe, t.price) + Math.floor(surprise(s, 1) * 7) - 3;
  const requested = Math.min(t.batch, 3 + tier(s) * 2 + Math.floor(surprise(s, 2) * 5));
  const clubPrice = recipes[t.recipe].extra + 13 + Math.floor(surprise(s, 3) * 8);
  return { regulars, requested, clubPrice, delivery: Math.min(6, Math.max(0, t.batch - regulars)) };
}

export type Action =
  | { kind: "open"; ticket: Ticket }
  | { kind: "serve"; route: Route }
  | { kind: "scoop"; position: number }
  | { kind: "next" }
  | { kind: "upgrade"; i: number }
  | { kind: "relief" };

function settle(s: State, receipt: Receipt): State {
  const log = [...s.log, receipt];
  return {
    ...s,
    log,
    cash: s.cash + receipt.net,
    fans: Math.min(7, Math.max(0, s.fans + receipt.fans)),
    ticket: null,
    crisp: null,
    phase: log.length === nights ? "end" : "receipt",
  };
}
export function advance(s: State, a: Action): State {
  if (s.phase === "receipt") {
    if (a.kind === "next") return { ...s, phase: "market" };
    if (a.kind !== "upgrade") return s;
    const item = gear[a.i];
    if (!item || s.gear.includes(a.i) || s.cash < item.price + rent(s) + unitCost(s, 0) * 4) return s;
    return { ...s, gear: [...s.gear, a.i], cash: s.cash - item.price };
  }
  if (s.phase === "market") {
    if (a.kind === "relief" && maxOrder(s, 0) < 4)
      return settle(s, {
        recipe: "주방 일손 돕기",
        sold: 0,
        waste: 0,
        missed: 0,
        extra: 0,
        revenue: 150,
        cost: 0,
        rent: rent(s),
        net: 150 - rent(s),
        fans: 0,
        review: "오늘은 옆집 주방에서 일했어요. 일당에서 가게 고정비를 빼고 남은 돈을 챙겼어요.",
      });
    if (a.kind !== "open") return s;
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
    return { ...s, ticket: { ...t }, phase: "sale" };
  }
  if (s.phase !== "sale" || !s.ticket) return s;
  if (a.kind === "scoop") {
    if (s.crisp !== null || !Number.isFinite(a.position) || a.position < 0 || a.position > 1) return s;
    return { ...s, crisp: colorAt(a.position) };
  }
  if (a.kind !== "serve") return s;
  const t = s.ticket;
  const { regulars, requested, clubPrice, delivery } = rush(s, t);
  if (a.route === "delivery" && (!delivery || !s.gear.includes(1))) return s;
  const takeout = a.route === "club" ? requested : 0;
  const local = Math.min(regulars, t.batch - takeout);
  const bike = a.route === "delivery" ? delivery : 0;
  const sold = takeout + local + bike,
    missed = regulars - local,
    waste = t.batch - sold;
  const revenue = takeout * clubPrice + local * t.price + bike * (t.price - 4) + sold * tip(s);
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
  return settle(s, {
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
    review: s.log.at(-1)?.review === review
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
    !Number.isSafeInteger(s.cash) ||
    s.cash < 0 ||
    (s.crisp !== null && (!["pale", "gold", "dark"].includes(s.crisp) || s.phase !== "sale")) ||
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
        [e.sold, e.waste, e.missed, e.extra, e.revenue, e.cost, e.rent, e.net, e.fans].every(
          Number.isSafeInteger,
        ),
    )
  )
    return false;
  if ((s.phase === "end") !== (s.log.length === nights) || (s.phase === "receipt" && !s.log.length))
    return false;
  if (s.phase !== "sale") return ["receipt", "market", "end"].includes(s.phase) && s.ticket === null;
  return (
    !!s.ticket && advance({ ...s, phase: "market" }, { kind: "open", ticket: s.ticket }).phase === "sale"
  );
}
