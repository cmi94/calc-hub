import { calculateCarInstallment } from "@/lib/calculators/carInstallment";
import { auctionEvent } from "./events";

// All prices in this fictional auction are in 만원. The calculator uses 원.
export const opening = 920;
export const target = 1920;
export const days = 8;
const rent = 18;

export const catalog = [
  {
    name: "단추 S",
    body: "경차",
    price: 370,
    paint: "#72dcca",
    dark: "#1f817b",
    wish: "출근길 골목에 주차하기 편해야 해요.",
  },
  {
    name: "별빛 2",
    body: "세단",
    price: 610,
    paint: "#ff927a",
    dark: "#af3d51",
    wish: "부모님 모시고 바다를 보러 갈 거예요.",
  },
  {
    name: "소풍밴",
    body: "승합",
    price: 790,
    paint: "#ffd268",
    dark: "#cc7627",
    wish: "짐칸에 캠핑 의자가 여섯 개는 들어가야 해요.",
  },
  {
    name: "혜성 GT",
    body: "쿠페",
    price: 1060,
    paint: "#b9a6ff",
    dark: "#7254cd",
    wish: "첫 월급부터 이 차만 보고 모았어요.",
  },
];

const defects = [
  { note: "정비 이력 깨끗", cost: 0, discount: 0 },
  { note: "시트 찢어짐", cost: 48, discount: 71 },
  { note: "도장 벗겨짐", cost: 85, discount: 116 },
  { note: "변속기 고장", cost: 235, discount: 270 },
];

export const tools = [
  { name: "진단기", cost: 55, perk: "모든 매물의 상태를 매일 무료로 확인" },
  { name: "정비 리프트", cost: 98, perk: "매입 후 수리비 40% 절약" },
  { name: "네온 간판", cost: 120, perk: "단골 소개로 직접 판매 시 34만 추가" },
  { name: "동승 코치 유진", cost: 76, perk: "통과 범위 확대 · 첫 접촉 감가 면제 · 구매 후보 1명 추가" },
];

export const checks = [
  {
    clue: "그런데 방지턱을 넘자마자 뒤에서 통통 소리가 났어요.",
    area: 0,
    fix: "트렁크 안에서 굴러다니던 빈 물병을 치웠어요.",
  },
  { clue: "라디오만 켜면 옆에서 지지직거려요.", area: 1, fix: "문 안쪽 스피커의 헐거운 선을 고정했어요." },
  { clue: "앞유리에 물을 뿌려도 안 나와요.", area: 2, fix: "보닛 아래 워셔액을 가득 채웠어요." },
  {
    clue: "후진할 때 번호판 쪽에서 떨리는 소리가 나요.",
    area: 0,
    fix: "트렁크 덮개의 번호판 나사를 조였어요.",
  },
  {
    clue: "운전석을 당기니 발밑에서 바스락거려요.",
    area: 1,
    fix: "좌석 밑에서 오래된 과자 봉지를 꺼냈어요.",
  },
  {
    clue: "바람에 잎이 날린 뒤로 와이퍼가 끼익거려요.",
    area: 2,
    fix: "보닛과 앞유리 틈에서 마른 잎을 꺼냈어요.",
  },
];
export const zones = ["트렁크", "실내", "보닛"];
export const testDrive = (s: State) => checks[(s.seed + s.log.length * 5) % checks.length];

const events = [
  "경차 주차권 추첨일",
  "공항 픽업 예약 폭주",
  "캠핑장 개장",
  "해안도로 드라이브 축제",
  "대학가 새 학기",
  "신혼여행 성수기",
  "이삿짐 예약 대란",
  "야간 자동차 전시회",
];
export const sold = (s: State) => s.log.filter((e) => e.acquisition > 0).length;
export const rank = (s: State) => (sold(s) >= 5 ? 2 : sold(s) >= 2 ? 1 : 0);
export const roundEvent = (s: State) => auctionEvent(s, rank(s));
export const hot = (s: State) => (s.seed + s.log.length) % (2 + rank(s));
export const headline = (s: State) => events[hot(s) + (s.log.length >= 4 ? 4 : 0)];
export const environment = (s: State) => headline(s) + " · " + catalog[hot(s)].body + " 시세 +63만 원";
export const quote = (amount: number) =>
  calculateCarInstallment({
    vehiclePrice: amount * 10000,
    downPaymentPct: 20,
    annualRate: 6,
    termMonths: 36,
  }).monthlyPayment;

interface Entry {
  incident?: { id: string; result: string };
  stamp?: boolean;
  quest?: string;
  name: string;
  note: string;
  gross: number;
  acquisition: number;
  overhaul: number;
  check: number;
  margin: number;
}

export interface State {
  plan?: "ad" | "garage";
  called?: number;
  seed: number;
  tours?: number;
  medals?: number;
  cash: number;
  owned: number[];
  trust: number;
  inspected: number[];
  chosen: number | null;
  repaired: boolean;
  touched: number | null;
  // Old saves re-enter the driving lesson on their next sale.
  mistakes?: number | null;
  service?: { step: number; hits: number };
  markup?: number;
  log: Entry[];
  phase: "market" | "auction" | "sale" | "receipt" | "end";
}

export function start(seed: number): State {
  return {
    seed,
    cash: opening,
    owned: [],
    trust: 0,
    inspected: [],
    chosen: null,
    repaired: false,
    touched: null,
    mistakes: null,
    markup: 0,
    log: [],
    phase: "market",
  };
}

// Each draw has a separate salt, so quoting, inspecting and reloading cannot reroll a lot.
function draw(s: State, i: number, salt: number) {
  const phase = (s.seed + 271 * s.log.length + 91 * i + 109 * salt) * 12.9898;
  const raw = Math.sin(phase) * 43758.5453;
  return raw - Math.floor(raw);
}

export const challenges = [
  "오늘의 인기 차종 팔기",
  "시운전 접촉 0회로 한 대 인도",
  "시승 손님의 불편 원인 찾기",
  "매각 순이익 100만 이상",
];
export const challenge = (s: State) => (s.seed + (s.tours ?? 0) + s.log.length * 3) % challenges.length;
export const stamps = (s: State) => s.log.filter((e) => e.stamp).length;
export const awarded = (s: State) => (s.medals ?? 0) + stamps(s);
export function carry(fresh: State, finished: State): State {
  return { ...fresh, tours: (finished.tours ?? 0) + 1, medals: awarded(finished) };
}
export const routeCode = (s: State) => s.seed + (s.tours ?? 0) * 23;
export const offers = [-40, -20, 0, 20, 40];
export function roadPlan(s: State) {
  const level = rank(s);
  const code = routeCode(s) + s.log.length * 11 + (s.chosen ?? 0) * 3;
  let lane = code % 2 ? 0 : 2;
  const plan = Array.from({ length: 3 + level }, (_, i) => {
    if (i) lane = (lane + 1 + ((code >> (i % 4)) & 1)) % 3;
    return {
      lane: roundEvent(s)?.effect === "detour" ? 2 - lane : lane,
      park: level > 0 && i === 2 + level,
      slalom: level === 2 && i % 2 === 1,
    };
  });
  // A chicane forces a second crossing away from both adjacent gates.
  return plan.flatMap((gate, i) =>
    gate.slalom ? [gate, { ...gate, lane: 3 - gate.lane - plan[i + 1].lane }] : [gate],
  );
}
export const stations = ["앞유리 닦기", "바퀴에 바람 넣기", "전시등 잇기"];
export function serviceOrder(s: State) {
  const level = rank(s);
  if (roundEvent(s)?.effect === "glass") return [0, 1, 2].slice(0, level + 1);
  const first = (s.seed + s.log.length + (s.chosen ?? 0)) % 2;
  return level === 0 ? [first] : level === 1 ? [first, 2] : first ? [1, 0, 2] : [2, 0, 1];
}
export const inService = (s: State) => !!s.service && s.service.step < serviceOrder(s).length;
export const serviceValue = (s: State) =>
  (s.service?.hits ?? 0) * 9 + (s.service?.hits && roundEvent(s)?.effect === "photo" ? 24 : 0);
export const rating = (s: State) =>
  s.mistakes == null ? 0 : Math.max(-14, 28 - 14 * Math.max(0, s.mistakes - Number(s.owned.includes(3))));
export function lot(s: State, i: number) {
  const featured = hot(s);
  const effect = roundEvent(s)?.effect;
  const id = i;
  const car = catalog[id];
  const mileage = 2 + Math.floor(draw(s, i, 1) * 12);
  const listed = car.price + 48 - mileage * 9;
  const price = listed - Number(s.called === i) * 10;
  const risk = mileage > 9 ? 38 : mileage > 6 ? 21 : 8;
  const faultRoll = draw(s, i, 2);
  const defect = defects[faultRoll < risk / 100 ? 3 : faultRoll < 0.52 ? 2 : faultRoll < 0.72 ? 1 : 0];
  const documented = s.owned.includes(0) || s.inspected.includes(i);
  const seen = documented || s.chosen === i;
  const repairSaving = effect === "repair" && documented && defect.cost ? 20 : 0;
  const cleanDrive = effect === "detour" && s.mistakes === 0;
  const cost = Math.max(
    defect.cost ? 1 : 0,
    Math.round(defect.cost * (s.owned.includes(1) ? 0.6 : 1)) -
      repairSaving -
      Number(s.plan === "garage") * 15,
  );
  const base =
    listed +
    90 +
    id * 26 +
    (id === featured ? 63 : 0) +
    s.trust * 8 +
    serviceValue(s) +
    (cleanDrive ? 22 : 0);
  const grade = base - (s.repaired ? 0 : defect.discount) + rating(s);
  const asking = grade + (s.markup ?? 0);
  const wholesale = grade - 63 - 2 * id + (effect === "report" && documented ? 52 : 0);
  const assurance = 33 + Math.floor(draw(s, i, 4) * 32) + s.trust * 4 - (!defect.cost || s.repaired ? 0 : 14);
  const bid = grade + 30 + id * 8;
  const budget = quote(
    base + rating(s) + Math.floor(draw(s, i, 5) * 82) - 14 + (s.touched === testDrive(s).area ? 50 : 0),
  );
  const invited =
    (effect === "alley" && id === 0 && asking <= grade + 20) ||
    (effect === "family" && id === 1 && (!defect.cost || s.repaired)) ||
    (effect === "glass" && s.service?.hits === serviceOrder(s).length && asking <= grade + 20);
  const interested =
    Number(invited) +
    Number(s.plan === "ad" && asking <= grade) +
    Array.from({ length: 3 + rank(s) + Number(s.owned.includes(3)) }, (_, k) =>
      k === 0 ? budget : quote(grade + Math.round(draw(s, i, 15 + k) * 72) - 46 + rating(s) / 2),
    ).filter((limit) => limit >= quote(asking)).length;
  const referral = effect === "referral" && s.touched === testDrive(s).area;
  const chance = quote(bid) <= budget ? Math.min(100, assurance + (referral ? 20 : 0)) : 0;
  const introduced = effect === "overflow" && id !== featured;
  const premium = (s.owned.includes(2) ? 34 : 0) + ((s.medals ?? 0) >= 5 ? 12 : 0) + (introduced ? 38 : 0);
  // Fleet buyers fix cosmetic problems in-house. Collectors want low mileage above all.
  const priority =
    effect === "flowers" && id === 2 && s.mistakes === 0 ? 45 : effect === "courier" && id === 0 ? 76 : 0;
  const fleet =
    grade + (id === 2 ? 40 : -36) + (!s.repaired && defect.cost > 0 && defect.cost < 200 ? 68 : 0) + priority;
  const collector =
    base + rating(s) + 95 + (id === 3 ? 64 : 0) + (effect === "show" && id === 1 && mileage <= 5 ? 30 : 0);
  const collectable =
    (!defect.cost || s.repaired) && (id === 3 || mileage <= 5 || (effect === "show" && id === 1));
  const response =
    effect &&
    {
      alley: invited ? "상인회가 경차 구입 줄에 섰어요." : "상인회는 시세 +20만 원 이내 경차를 찾아요.",
      family: invited ? "지호의 가족도 가격표를 받아 갔어요." : "가족 손님은 결함 없는 세단을 기다려요.",
      report: documented
        ? "입고 전 진단서로 도매 제안이 52만 원 올랐어요."
        : "진단서가 없어 일반 도매가예요.",
      detour: cleanDrive
        ? "도색 구간 무접촉으로 시세가 22만 원 더 올랐어요."
        : "고깔에 닿아 무접촉 우대를 놓쳤어요.",
      referral: referral
        ? chance
          ? "시승 손님이 안심해 협상 성공률이 높아졌어요."
          : "원인은 찾았지만 협상가가 한도를 넘었어요."
        : "불편한 부위를 짚어야 협상에 유리해요.",
      photo: s.service?.hits ? "촬영료 24만 원이 시세에 포함됐어요." : "촬영 전에 손질이 한 건 필요해요.",
      overflow: introduced
        ? "직접 계약에 나현의 소개비 38만 원이 붙어요."
        : "인기 차종은 소개비 대상에서 빠져요.",
      glass: invited
        ? "깨끗한 차창을 보고 손님이 한 명 더 왔어요."
        : "손질 전부 성공과 시세 +20만 원 이내가 조건이에요.",
      repair: repairSaving
        ? s.repaired
          ? "부품을 같이 주문해 20만 원 아꼈어요."
          : "수리 견적이 20만 원 낮아졌어요."
        : "결함과 사전 진단 기록이 모두 있어야 할인돼요.",
      flowers: priority ? "화원이 배송가에 45만 원을 보탰어요." : "화원은 무접촉 승합차를 기다려요.",
      courier: priority ? "인쇄소가 배송가에 76만 원을 보탰어요." : "서류 배송 우대는 경차만 받아요.",
      show:
        id === 1 && collectable
          ? "전시용 세단으로 수집가가 제안했어요."
          : "특별전은 결함 없는 세단을 받아요.",
    }[effect];
  return {
    ...car,
    id,
    price,
    base,
    grade,
    asking,
    interested,
    seen,
    defect,
    cost,
    risk,
    mileage,
    budget,
    chance,
    bid,
    wholesale,
    premium,
    fleet,
    collector,
    collectable,
    response,
  };
}

export const hasStock = (s: State) => lot(s, 0).price <= s.cash;
export const checkCost = 13;
export type Action =
  | { kind: "open"; plan: "ad" | "garage" }
  | { kind: "call"; i: number }
  | { kind: "buy" | "inspect" | "upgrade" | "check"; i: number }
  | { kind: "repair" | "next" | "work" }
  | { kind: "service" | "return" }
  | { kind: "station"; index: number; passed: boolean }
  | { kind: "drive"; misses: number }
  | { kind: "price"; markup: number }
  | { kind: "sell"; mode: "bid" | "normal" | "trade" | "fleet" | "collector" };
export function transition(s: State, action: Action): State {
  if (s.phase === "receipt") {
    if (action.kind === "next") return { ...s, phase: s.log.length === days ? "end" : "market" };
    if (s.log.length === days) return s;
    if (action.kind !== "upgrade") return s;
    const tool = tools[action.i];
    if (!tool || s.owned.includes(action.i) || tool.cost > s.cash) return s;
    return { ...s, owned: [...s.owned, action.i], cash: s.cash - tool.cost };
  }
  if (s.phase === "market") {
    if (action.kind !== "open" || !["ad", "garage"].includes(action.plan)) return s;
    return { ...s, plan: action.plan, phase: "auction" };
  }
  if (s.phase === "auction") {
    if (s.called === undefined) {
      if (action.kind !== "call" || !Number.isInteger(action.i) || action.i < 0 || action.i >= 2 + rank(s))
        return s;
      return { ...s, called: action.i };
    }
    if (action.kind === "work" && !hasStock(s))
      return close(s, "정비소 알바", "일당 55만에서 자리세를 뺐어요.", 55, 0, 0, 0);
    if (
      (action.kind !== "buy" && action.kind !== "inspect") ||
      !Number.isInteger(action.i) ||
      action.i < 0 ||
      action.i >= 2 + rank(s)
    )
      return s;
    const car = lot(s, action.i);
    if (action.kind === "inspect") {
      if (car.seen || s.cash < checkCost) return s;
      return { ...s, cash: s.cash - checkCost, inspected: [...s.inspected, action.i] };
    }
    if (car.price > s.cash) return s;
    return { ...s, cash: s.cash - car.price, chosen: action.i, phase: "sale" };
  }
  if (s.phase !== "sale" || s.chosen === null) return s;
  const car = lot(s, s.chosen);
  if (action.kind === "drive") {
    if (s.mistakes != null || !Number.isSafeInteger(action.misses) || action.misses < 0) return s;
    return { ...s, mistakes: action.misses };
  }
  if (s.mistakes == null) return s;
  if (s.service && inService(s)) {
    const { hits, step } = s.service;
    if (action.kind === "return") return { ...s, service: { step: serviceOrder(s).length, hits } };
    if (action.kind !== "station" || action.index !== step || typeof action.passed !== "boolean") return s;
    return { ...s, service: { step: step + 1, hits: hits + Number(action.passed) } };
  }
  if (action.kind === "service" && !s.service && s.touched !== null)
    return { ...s, service: { step: 0, hits: 0 } };
  if (action.kind === "price") return offers.includes(action.markup) ? { ...s, markup: action.markup } : s;
  if (action.kind === "check") {
    if (s.touched !== null || ![0, 1, 2].includes(action.i)) return s;
    return { ...s, touched: action.i };
  }
  if (action.kind === "repair") {
    if (s.repaired || !car.cost || s.cash < car.cost) return s;
    return { ...s, cash: s.cash - car.cost, repaired: true };
  }
  if (action.kind !== "sell") return s;
  const fixed = s.repaired ? car.cost : 0;
  const trust = s.repaired || !car.cost ? 1 : 0;
  const returning = s.log.at(-1)?.name === car.name;
  const lastNote = s.log.at(-1)?.note;
  if (action.mode === "fleet") {
    if (rank(s) < 1) return s;
    return close(
      s,
      car.name,
      returning && lastNote?.includes("배송팀") && !lastNote.includes("추가 주문")
        ? "배송팀의 추가 주문이에요. 짝을 맞춘 두 대가 나란히 창고를 나섰어요."
        : [
            "배송팀이 좁은 언덕길 담당 기사에게 열쇠를 건넸어요.",
            "배송팀이 이 차에 꽃다발을 가득 싣고 첫 배달에 나섰어요.",
            "“이제 하루에 두 번 다녀올 걸 한 번에 가겠네요!” 배송팀이 웃돈을 얹었어요.",
            "배송팀에서 가장 빠른 차가 됐어요. 급한 서류는 이 차로 보내겠대요.",
          ][car.id],
      car.fleet,
      car.price,
      fixed,
      0,
    );
  }
  if (action.mode === "collector") {
    if (rank(s) < 2 || !car.collectable) return s;
    return close(
      s,
      car.name,
      returning && lastNote?.includes("수집가") && !lastNote.includes("특별전")
        ? "수집가가 두 차의 번호판을 나란히 걸고 같은 차종만 모은 특별전을 열었어요."
        : car.id === 3
          ? "혜성 GT가 수집가의 차고를 거쳐 자동차 잡지 표지에 실렸어요!"
          : "“이 연식에 이 주행거리라니!” 수집가가 전시회 맨 앞자리를 비웠어요.",
      car.collector,
      car.price,
      fixed,
      1,
    );
  }
  if (action.mode === "normal") {
    if (!car.interested) return s;
    const thanks = [
      "주연에게서 첫 출근 인증 사진이 왔어요.",
      "설이 부모님과 바닷가에 다녀왔다며 엽서를 보냈어요.",
      "수빈이 캠핑 의자 여섯 개를 실은 사진을 보내 왔어요.",
      "온이 모아 둔 첫 월급 봉투에 차 열쇠를 넣었어요.",
    ][car.id];
    const story =
      quote(car.asking) > car.budget
        ? "뒤에서 기다리던 손님이 가격표를 보고 바로 계약했어요."
        : returning && lastNote?.startsWith(thanks)
          ? "어제 팔린 차를 보고 같은 모델을 찾는 손님이 찾아왔어요."
          : thanks;
    const note = trust
      ? story + (s.trust < 5 ? " 새 단골이 생겼어요." : "")
      : "손님과 결함을 확인하고 그만큼 가격을 낮춰 팔았어요.";
    return close(s, car.name, note, car.asking + car.premium, car.price, fixed, trust);
  }
  if (action.mode === "bid") {
    if (!car.chance) return s;
    if (draw(s, s.chosen, 6) * 100 < car.chance)
      return close(
        s,
        car.name,
        "가격 협상 성공! 희망가에 계약했어요.",
        car.bid + car.premium,
        car.price,
        fixed,
        trust,
      );
    return close(
      s,
      car.name,
      "손님이 고개를 저어 도매상에게 넘겼어요. 다음엔 협상이 깨졌을 때 받을 도매가부터 살펴보세요.",
      car.wholesale,
      car.price,
      fixed,
      0,
    );
  }
  const trade =
    lastNote === "도매상이 현금으로 인수했어요."
      ? "어제 왔던 도매상이 오늘도 현금 봉투를 건넸어요."
      : "도매상이 현금으로 인수했어요.";
  return close(s, car.name, trade, car.wholesale, car.price, fixed, 0);
}

function close(
  s: State,
  name: string,
  note: string,
  gross: number,
  acquisition: number,
  overhaul: number,
  gained: number,
): State {
  const check = s.inspected.length * checkCost;
  const margin = gross - acquisition - overhaul - rent - check;
  const mission = challenge(s);
  const stamp =
    acquisition > 0 &&
    [s.chosen === hot(s), s.mistakes === 0, s.touched === testDrive(s).area, margin >= 100][mission];
  const card = roundEvent(s);
  const incident = card && {
    id: card.id,
    result: s.chosen === null ? "경매를 쉬어 오늘 제안은 지나갔어요." : lot(s, s.chosen).response!,
  };
  const log = [
    ...s.log,
    { name, note, gross, acquisition, overhaul, check, margin, stamp, quest: challenges[mission], incident },
  ];
  return {
    ...s,
    log,
    trust: Math.min(5, s.trust + gained),
    cash: s.cash + gross - rent,
    inspected: [],
    chosen: null,
    repaired: false,
    touched: null,
    mistakes: null,
    markup: 0,
    service: undefined,
    plan: undefined,
    called: undefined,
    phase: "receipt",
  };
}

export const overhead = rent;
export function isState(s: State): boolean {
  return (
    !!s &&
    Number.isSafeInteger(s.seed) &&
    s.seed >= 0 &&
    (s.mistakes == null || (Number.isSafeInteger(s.mistakes) && s.mistakes >= 0 && s.phase === "sale")) &&
    offers.includes(s.markup ?? 0) &&
    [s.tours ?? 0, s.medals ?? 0].every((v) => Number.isSafeInteger(v) && v >= 0) &&
    Number.isSafeInteger(s.cash) &&
    s.cash >= 0 &&
    (s.touched === null || [0, 1, 2].includes(s.touched)) &&
    Number.isInteger(s.trust) &&
    s.trust >= 0 &&
    s.trust <= 5 &&
    Array.isArray(s.owned) &&
    s.owned.every((x) => Number.isInteger(x) && tools[x]) &&
    Array.isArray(s.inspected) &&
    s.inspected.every((x) => Number.isInteger(x) && x >= 0 && x < catalog.length) &&
    Array.isArray(s.log) &&
    s.log.length <= days &&
    s.log.every(
      (x) =>
        !!x &&
        typeof x.name === "string" &&
        typeof x.note === "string" &&
        (x.incident === undefined ||
          (!!x.incident && typeof x.incident.id === "string" && typeof x.incident.result === "string")) &&
        [x.gross, x.acquisition, x.overhaul, x.check, x.margin].every(Number.isSafeInteger),
    ) &&
    (s.phase === "end" ? s.log.length === days : s.phase === "receipt" || s.log.length < days) &&
    (s.phase !== "auction" || s.plan !== undefined) &&
    (s.plan === undefined || (["ad", "garage"].includes(s.plan) && ["auction", "sale"].includes(s.phase))) &&
    (s.called === undefined ||
      (Number.isInteger(s.called) &&
        s.called >= 0 &&
        s.called < 2 + rank(s) &&
        ["auction", "sale"].includes(s.phase))) &&
    (s.phase !== "receipt" || !!s.log.length) &&
    (s.service === undefined ||
      (!!s.service &&
        s.phase === "sale" &&
        s.mistakes != null &&
        s.touched !== null &&
        Number.isSafeInteger(s.service.step) &&
        s.service.step >= 0 &&
        s.service.step <= serviceOrder(s).length &&
        Number.isSafeInteger(s.service.hits) &&
        s.service.hits >= 0 &&
        s.service.hits <= s.service.step)) &&
    (s.phase === "sale"
      ? s.chosen !== null && Number.isInteger(s.chosen) && s.chosen >= 0 && s.chosen < 2 + rank(s)
      : ["market", "auction", "receipt", "end"].includes(s.phase) && s.chosen === null)
  );
}
