import { prepare, pickUp, confirm, review, type Turn } from "../career/turn";
// Fictional town. Money is in whole ten-thousand won, time in quarters.
import { drawCard, events, eventSeats } from "./events";
export const listings = [
  {
    name: "언덕 주택",
    price: 7200,
    move: 180,
    fees: 55,
    growth: 15,
    benefit: "언덕 끝 빨간 지붕집. 이사비가 가장 적게 들어요.",
  },
  {
    name: "공원 연립",
    price: 9100,
    move: 210,
    fees: 70,
    growth: 30,
    benefit: "창밖으로 숲길이 보여요. 매 분기 여유 +1",
  },
  {
    name: "역 앞 복층",
    price: 11500,
    move: 240,
    fees: 90,
    growth: 45,
    benefit: "역까지 뛰면 한숨에! 통근이 짧아 매 분기 수입 +110만",
  },
];
export const upgrades = [
  {
    name: "작업실",
    price: 380,
    effect: "공방 수입 매 분기 +65만",
    action: "주문 제작",
    detail: "창가에 재봉틀을 들였어요. 이제 동네 주문을 받아요.",
  },
  {
    name: "옥상 정원",
    price: 540,
    effect: "매 분기 여유 +1",
    action: "텃밭 나눔",
    detail: "옥상에 토마토가 열렸어요. 이웃과 나눠 볼까요?",
  },
  {
    name: "동네 책방",
    price: 720,
    effect: "책방 수입 매 분기 +100만",
    action: "심야 독서회",
    detail: "솔이가 책을 안고 왔어요. 첫 심야 독서회를 열어 볼까요?",
  },
];
export const deposits = [30, 50, 70, 100];
export const quarters = 12;
export const encounters = [
  ["인사하기", "담벼락의 고양이가 천천히 눈을 감았다 떠요."],
  ["천천히 눈인사", "이제 내 발소리만 들리면 쪼르르 달려와요."],
  ["단추라고 불러 보기", "단추가 딱 한 번 ‘냐!’ 하고 답했어요."],
  ["단추와 골목 한 바퀴", "단추가 길을 안내해 작은 꽃집을 찾았어요."],
  ["창가에 방석 놓기", "이사한 집의 첫 손님은 단추예요. 방석이 벌써 납작해졌어요."],
  ["함께 살자고 말하기", "단추가 이삿짐 상자에 쏙! 드디어 내 집에 가족이 생겼어요."],
];
const invitations = [
  {
    title: "이웃과 벚꽃 소풍",
    cash: -50,
    ease: 6,
    reason: "옆집 솔이가 매년 봄 이 자리에 돗자리를 펴기로 해요.",
  },
  { title: "봉 씨의 수박 장사", cash: 370, ease: -1, reason: "봉 씨가 마지막 수박을 내 손에 쥐여 줬어요." },
  {
    title: "골목 야시장 열기",
    cash: 470,
    ease: -2,
    reason: "이웃들이 나를 달맞이동 야시장의 첫 회장으로 뽑았어요.",
  },
  {
    title: "첫눈 마을 잔치",
    cash: 60,
    ease: 5,
    reason: "소복한 눈 위에 우리 집 문패를 그리며 한 해를 보냈어요.",
  },
];
export const readings = [
  ["솔이의 첫 낭독", "한 줄만 읽겠다던 솔이가 끝까지 읽었어요. 다음 책은 자기가 골라 온대요."],
  ["봉 씨의 추리극", "가게 열쇠를 감춘 범인은 봉 씨였어요. 솔이 혼자 정답을 맞혔네요."],
  ["버스 기사의 시", "막차를 세운 기사님이 시를 읽었어요. 노선 이름으로만 쓴 시였어요."],
  ["이웃들의 원고", "모두가 한 쪽씩 쓴 골목 이야기에 솔이가 표지를 그렸어요."],
  ["달맞이동 사인회", "배달 온 우체부도 책에 나오는 자기 이름을 찾아 사인을 했어요."],
];
const walks = [
  "담장 너머로 솔이가 오늘 핀 목련을 가리켜요.",
  "봉 씨가 빨간 수박 두드리는 소리를 들려줬어요.",
  "책방 유리창에 붙은 단풍잎을 책갈피로 챙겼어요.",
  "버스 기사님과 정류장 앞에 눈사람을 세웠어요.",
];
export const money = (value: number) => value.toLocaleString("ko-KR") + "만";
export const season = (q: number) => Math.floor(q / 4 + 1) + "년 차 " + ["봄", "여름", "가을", "겨울"][q % 4];

// Every visit has a visible cost or opportunity, including its impact on
// today's offers. A replay with the same market keeps the order identical.
const calendar = [
  { text: "이삿짐센터 봄 할인", cash: 0, market: 0, rate: 4, moveDiscount: 100 },
  { text: "장맛비에 제습기를 샀어요", cash: -90, market: -150, rate: 5 },
  { text: "회사에서 명절 상여가 나와요", cash: 240, market: 40, rate: 5 },
  { text: "골목 상권에 빈 점포가 늘어요", cash: 0, market: -270, rate: 6 },
  { text: "친구 결혼식이 겹쳤어요", cash: -160, market: -100, rate: 4 },
  { text: "동네 축제에서 판 그림값", cash: 130, market: 100, rate: 3 },
  { text: "새 지하철 공사가 결정됐어요", cash: 0, market: 380, rate: 5 },
  { text: "강추위에 난방비가 올랐어요", cash: -190, market: 180, rate: 6 },
  { text: "오랜만에 받은 성과급", cash: 350, market: 260, rate: 5 },
  { text: "여름 휴가 비행기표를 샀어요", cash: -225, market: -80, rate: 4 },
  { text: "아끼던 자전거가 고장 났어요", cash: -95, market: 50, rate: 3 },
  { text: "회사에서 연말 선물이 왔어요", cash: 150, market: 100, rate: 4 },
];
type Apartment = {
  index: number;
  balance: number;
  installment: number;
  rate: number;
  level: number;
  settled: number;
};
export type HomeState = {
  turn?: Turn;
  cards: number[];
  invited: boolean;
  gardens: number[];
  spins: number[];
  finishes: number;
  pairs: number;
  room: number[];
  fixed: boolean;
  placed: boolean;
  love: number;
  round: number;
  q: number;
  cash: number;
  ease: number;
  raises: number;
  friendship: number;
  visited: number;
  meetings: number;
  lastAction: number;
  apt: Apartment | null;
  diary: string[];
};
export function episode(s: HomeState) {
  const q = Math.min(s.q, quarters - 1);
  return calendar[(q + ((s.round - 1) % 3) * 4) % calendar.length];
}
function create(round: number, finishes = 0): HomeState {
  return {
    cards: [],
    invited: false,
    gardens: [],
    spins: Array(9).fill(0),
    finishes,
    pairs: 0,
    room: Array(16).fill(-1),
    fixed: false,
    placed: false,
    love: 0,
    round,
    q: 0,
    cash: 2350,
    ease: 7,
    raises: 0,
    friendship: 0,
    visited: -1,
    meetings: 0,
    lastAction: -1,
    apt: null,
    diary: [],
  };
}
export function value(s: HomeState, index: number) {
  const house = listings[index];
  return house.price + house.growth * s.q + episode(s).market;
}
function housing(apt: Apartment | null) {
  if (!apt) return { principal: 0, interest: 0, fees: 170, total: 170 };
  const principal = Math.min(apt.installment, apt.balance);
  const interest = Math.round((apt.balance * apt.rate) / 400);
  const fees = listings[apt.index].fees;
  return { principal, interest, fees, total: principal + interest + fees };
}
export function offer(s: HomeState, index: number, plan: number) {
  const price = value(s, index);
  const down = Math.round((price * deposits[plan]) / 100);
  const move = listings[index].move - (episode(s).moveDiscount ?? 0);
  const balance = price - down;
  const apt: Apartment = {
    index,
    balance,
    installment: Math.ceil(balance / 24),
    rate: episode(s).rate,
    level: 0,
    settled: 0,
  };
  const payment = housing(apt);
  return { price, down, move, due: down + move, apt, payment, action: 10 + index * 4 + plan };
}
export function budget(s: HomeState) {
  const level = s.apt?.level ?? 0;
  const side = (level >= 1 ? 65 : 0) + (level >= 3 ? 100 : 0) + (s.apt?.index === 2 ? 110 : 0);
  const income = 900 + s.raises * 75 + side;
  const bill = housing(s.apt);
  const change = income + episode(s).cash - 420 - bill.total;
  return { income, bill, change, side };
}
function done(s: HomeState) {
  return s.q >= quarters || s.cash < 0;
}
export const eventAction = 22;
export function neighborhood(s: HomeState) {
  const index = s.cards.at(-1);
  if (index === undefined || done(s) || (s.turn && !s.turn.started)) return null;
  const card = events[index];
  return { card, seats: s.placed ? [] : eventSeats(s.room, card.anchors) };
}
export function decisions(s: HomeState) {
  const level = s.apt?.level ?? 0;
  const prepaid = Math.min(500, Math.max(0, (s.apt?.balance ?? 0) - budget(s).bill.principal));
  const prepared = s.lastAction === 4 || s.lastAction === 5;
  const extra =
    s.lastAction === 4
      ? " 직접 만든 책 주머니도 다 팔렸어요."
      : s.lastAction === 5
        ? " 토마토 주스도 매진!"
        : "";
  const actions = [
    { title: "동네 산책", cash: 0, ease: 3, reason: walks[s.q % 4] },
    { title: "주말 알바", cash: 300, ease: -3, reason: "주말에 가게를 도와 목돈을 모았어요." },
    {
      title: "자격증 공부",
      cash: -130,
      ease: -2,
      reason: "자격증을 땄어요. 다음 분기부터 급여가 75만 올라요.",
    },
    {
      title: "원금 미리 갚기",
      cash: -prepaid,
      ease: 0,
      reason: "원금을 더 갚았어요. 다음 분기부터 이자 부담도 줄어요.",
    },
    { title: upgrades[0].action, cash: 390, ease: -2, reason: "직접 만든 가방이 완판됐어요." },
    { title: upgrades[1].action, cash: 80, ease: 4, reason: "이웃과 토마토를 나눴어요." },
    {
      title: upgrades[2].action,
      cash: prepared ? 540 : 430,
      ease: 1,
      reason: readings[s.meetings % readings.length][1] + extra,
    },
  ];
  const unlocked = actions.slice(0, s.apt ? 4 + level : 3).map((action, id) => ({ ...action, id }));
  if ((s.q + s.round) % 3 === 0) unlocked.push({ ...invitations[s.q % 4], id: 7 });
  const invitation = neighborhood(s);
  if (invitation && s.placed && s.invited) unlocked.push({ ...invitation.card.activity, id: eventAction });
  return unlocked.map((action) => {
    const i = action.id;
    const comfort = Number(level >= 2) + Number(s.apt?.index === 1);
    const ease = Math.min(10, s.ease + comfort + action.ease);
    const delta = budget(s).change + action.cash;
    const unavailable =
      s.ease + action.ease < 0
        ? "산책으로 여유 회복"
        : i === 2 && s.raises === 3
          ? "자격증 3개 완료"
          : i === 2 && s.q === quarters - 1
            ? "다음 급여일 없음"
            : i === 3 && !prepaid
              ? "갚을 원금 없음"
              : i === 6 && s.lastAction === 6
                ? "다음 분기에 다시 열어요"
                : "";
    return { ...action, ease, delta, unavailable, prepaid: i === 3 ? prepaid : 0 };
  });
}
function quarter(s: HomeState, action: number): HomeState {
  if (done(s) || !Number.isInteger(action)) return s;
  const log = (line: string) => [...s.diary, season(s.q) + " · " + line];
  if (action === 9) {
    if (s.visited === s.q || s.friendship >= encounters.length || (!s.apt && s.friendship >= 4)) return s;
    return { ...s, friendship: s.friendship + 1, visited: s.q, diary: log(encounters[s.friendship][1]) };
  }
  if (action >= 10 && action < 22) {
    if (s.apt) return s;
    const id = Math.floor((action - 10) / 4);
    const sale = offer(s, id, (action - 10) % 4);
    if (sale.due > s.cash) return s;
    return {
      ...s,
      apt: sale.apt,
      cash: s.cash - sale.due,
      diary: log(listings[id].name + " 열쇠를 받았어요. 계약과 이사 −" + money(sale.due) + "원"),
    };
  }
  if (action === 8) {
    if (!s.apt || s.apt.settled < s.apt.level + 1) return s;
    const item = upgrades[s.apt.level];
    if (!item || item.price > s.cash) return s;
    return {
      ...s,
      apt: { ...s.apt, level: s.apt.level + 1 },
      cash: s.cash - item.price,
      diary: log(item.detail + " −" + money(item.price) + "원"),
    };
  }
  const plan = decisions(s).find((a) => a.id === action);
  if (!plan || plan.unavailable) return s;
  const bill = budget(s).bill;
  return {
    ...s,
    q: s.q + 1,
    turn: undefined,
    cards: s.turn
      ? s.cards
      : s.q + 1 >= quarters || s.cash + plan.delta < 0
        ? s.cards
        : drawCard(s.cards, s.round, s.finishes, action, s.room),
    invited: false,
    spins: Array(9).fill(0),
    fixed: false,
    placed: false,
    ease: plan.ease,
    cash: s.cash + plan.delta,
    raises: s.raises + Number(action === 2),
    lastAction: action,
    meetings: s.meetings + Number(action === 6),
    apt: s.apt && {
      ...s.apt,
      balance: s.apt.balance - bill.principal - plan.prepaid,
      settled: s.apt.settled + 1,
    },
    diary: log(plan.reason + " " + (plan.delta > 0 ? "+" : "") + money(plan.delta) + "원"),
  };
}
export function equity(s: HomeState) {
  return s.cash + (s.apt ? value(s, s.apt.index) - s.apt.balance : 0);
}
export function won(s: HomeState) {
  return done(s) && !!s.apt && s.cash >= 600 && s.ease >= 6;
}
function score(s: HomeState) {
  return Math.max(
    0,
    Math.floor(equity(s) / 100) +
      s.ease * 4 +
      (s.apt ? s.apt.settled * 3 + s.apt.level * 30 : 0) +
      (won(s) ? 100 : 0) +
      s.love * 5 +
      s.pairs * 3 +
      s.gardens.length * 12,
  );
}
export const home = {
  key: "dagyesan.home.2",
  legacyKey: "dagyesan.home.1",
  restoreDecision: quarter,
  create,
  advance,
  done,
  score,
};
export const furniture = ["소파", "스탠드", "화분", "공구", "재봉틀", "감귤나무", "책장", "그림판"];
export function blueprint(s: HomeState) {
  const level = s.apt?.level ?? 0;
  const recipe = [0, 1, 2, 4, 5, 6].slice(0, 3 + level);
  const turn = s.q + s.round - 1 + s.finishes;
  const wish = level && s.q % 2 === 0 ? 3 + level : recipe[turn % recipe.length];
  const empty = s.room.flatMap((item, i) => (item === -1 ? [i] : []));
  const near = (cell: number) =>
    s.room.some(
      (v, i) => v !== -1 && Math.abs((cell % 4) - (i % 4)) + Math.abs((cell >> 2) - (i >> 2)) === 1,
    );
  const special = empty.filter((cell) =>
    wish === 0 ? cell >> 2 === 3 : wish === 2 || wish === 5 ? cell >> 2 === 0 : near(cell),
  );
  const goal = special.length ? special : empty;
  const clue = special.length
    ? wish === 0
      ? "문 가까이 맨 아래 줄"
      : wish === 2 || wish === 5
        ? "햇살 드는 맨 위 줄"
        : "다른 가구 바로 옆"
    : "빈자리 어디든";
  const leak =
    !s.placed && !s.fixed && (s.q % 3 === 1 || (!!s.apt && s.q % 2 === 1))
      ? empty[(turn * 5 + 1) % empty.length]
      : -1;
  const pick = [
    ...new Set([
      wish,
      ...(level ? [3 + level] : []),
      ...(s.finishes > 0 ? [7] : []),
      ...recipe.slice().sort((a, b) => ((a + turn) % 7) - ((b + turn) % 7)),
    ]),
  ].slice(0, 3);
  const tray = leak >= 0 ? [3] : pick.slice(turn % 3).concat(pick.slice(0, turn % 3));
  const patron = ["옆집 솔이", "관리인 봉 씨", "이삿짐 기사", "밤샘 작가", "동네 꼬마", "책방 손님"][
    turn % 6
  ];
  // Test the actual spaces left before advertising an optional arrangement.
  const wall = empty.some((i) => i % 4 === 0 || i % 4 === 3);
  const pair = empty.some((i) => pick.some((id) => neighborCount(s, id, i) >= 2));
  const combo = pair && (!wall || turn % 2 === 1) ? 1 : wall ? 0 : 2;
  return { level, goal, wish, clue, leak, tray, patron, combo };
}
function neighborCount(s: HomeState, item: number, cell: number) {
  return s.room.filter(
    (v, i) => v >= 0 && v !== item && Math.abs((cell % 4) - (i % 4)) + Math.abs((cell >> 2) - (i >> 2)) === 1,
  ).length;
}
export function rewards(s: HomeState) {
  return s.turn?.plan === 1 ? { request: 30, pair: 100 } : { request: 90, pair: 40 };
}

export function positionCost(s: HomeState, item: number, cell: number) {
  const { wish, goal, combo } = blueprint(s);
  const match = wish === item && goal.includes(cell);
  const neighbors = neighborCount(s, item, cell);
  const pair = combo === 0 ? cell % 4 === 0 || cell % 4 === 3 : combo === 1 ? neighbors >= 2 : match;
  return {
    match,
    neighbors,
    pair,
    tip:
      (match ? rewards(s).request : 0) +
      neighbors * 20 +
      (pair ? rewards(s).pair : 0) +
      (item === 7 ? 60 : 0),
  };
}
export const placement = (item: number, cell: number) => 100 + item * 16 + cell;
export function quarterlyReport(s: HomeState) {
  return s.turn?.pending === undefined ? null : quarter(s, s.turn.pending);
}

function advance(s: HomeState, action: number): HomeState {
  if (done(s) || !Number.isInteger(action)) return s;
  if (s.turn?.pending !== undefined) return action === confirm ? quarterlyReport(s)! : s;
  if (action === prepare || action === prepare + 1) {
    if (s.turn || s.placed || s.fixed) return s;
    return { ...s, turn: { plan: action === prepare ? 0 : 1, started: false } };
  }
  if (action >= pickUp && action < pickUp + furniture.length) {
    const held = action - pickUp;
    if (!s.turn || s.placed || !blueprint(s).tray.includes(held) || held === s.turn.held) return s;
    return {
      ...s,
      turn: { ...s.turn, held, started: true },
      cards: s.turn.started
        ? s.cards
        : drawCard(s.cards, s.round, s.finishes, s.lastAction + 1 + s.turn.plan + held, s.room),
    };
  }
  if (action >= review) {
    const choice = action - review;
    if (!s.placed || (choice > 7 && choice !== eventAction) || quarter(s, choice) === s) return s;
    return { ...s, turn: { plan: s.turn?.plan ?? 0, started: true, pending: choice } };
  }
  if (s.turn && (action < 100 || !s.turn.started)) return s;
  if (action >= 300 && action < 309) {
    const job = garden(s);
    const id = action - 300;
    if (!job || job.complete || !job.tiles[id]) return s;
    const spins = s.spins.slice();
    spins[id] = (spins[id] + 1) % 4;
    const next = { ...s, spins };
    if (!garden(next)?.connected) return next;
    return {
      ...next,
      gardens: [...s.gardens, job.id],
      diary: [...s.diary, season(s.q) + " · " + job.result + " +12점"],
    };
  }
  if (action < 100) {
    if (action < 8 && !s.placed) return s;
    return quarter(s, action);
  }
  if (s.placed) return s;
  const item = Math.floor((action - 100) / 16),
    cell = (action - 100) % 16;
  const { tray, leak, patron } = blueprint(s);
  if (s.room[cell] !== -1 || !tray.includes(item) || (s.turn && s.turn.held !== item)) return s;
  const entry = (line: string) => [...s.diary, season(s.q) + " · " + line];
  if (leak >= 0)
    return cell !== leak
      ? s
      : {
          ...s,
          turn: s.turn && { ...s.turn, held: undefined },
          fixed: true,
          diary: entry("뚝뚝 새던 물이 멎었어요. 이제 가구를 들여요."),
        };
  const { match, tip, neighbors, pair } = positionCost(s, item, cell);
  const invitation = neighborhood(s);
  const invited = invitation?.seats.includes(cell) ?? false;
  const room = s.room.slice();
  room[cell] = item;
  const line = [
    "“푹신해서 일어날 수가 없네!”",
    "“이제 밤에도 일기를 쓰겠어.”",
    "“창밖의 벌이 꽃을 찾았어!”",
    "",
    "“찢어진 바짓단 좀 부탁해요.”",
    "“첫 열매는 꼭 반씩 나눠요.”",
    "“빌려 간 책을 돌려주러 왔어요.”",
  ][item];
  return {
    ...s,
    room,
    placed: true,
    invited,
    love: s.love + Number(match),
    pairs: s.pairs + Number(pair),
    cash: s.cash + tip,
    diary: entry(
      furniture[item] +
        " 배치 · " +
        (match
          ? patron + " " + line
          : item === 7
            ? "솔이가 골목을 그려 전시했어요."
            : "내 취향으로 꾸몄어요.") +
        (neighbors ? " 이웃 가구 " + neighbors + "개" : "") +
        (pair ? " · 보너스 성공" : "") +
        (tip ? " 사례금 +" + tip + "만" : "") +
        (invitation
          ? " / " + (invited ? invitation.card.activity.title + " 초대" : invitation.card.fallback)
          : ""),
    ),
  };
}
export const projects = [
  { name: "솔이의 꽃밭", result: "솔이가 첫 꽃을 내 현관에 걸어 줬어요.", path: [0, 1, 4, 5] },
  {
    name: "봉 씨의 수박밭",
    result: "봉 씨가 새 수박을 반으로 쪼개 이웃에게 돌렸어요.",
    path: [6, 7, 4, 1, 2],
  },
  { name: "골목 분수대", result: "학교가 끝나자 분수대 앞에 아이들이 모였어요.", path: [3, 0, 1, 4, 7, 8] },
  { name: "옥상 온실", result: "겨울인데도 옥상에서 귤 향기가 나요.", path: [0, 3, 6, 7, 4, 1, 2, 5, 8] },
];
// North, east, south, west. Interlocking ends draw a continuous water line.
const rotate = (mask: number) => ((mask << 1) & 15) | (mask >> 3);
const direction = (offset: number) => (offset === -3 ? 1 : offset === 1 ? 2 : offset === 3 ? 4 : 8);
export function garden(s: HomeState) {
  if (!s.placed || done(s) || s.q % 3 !== 2) return null;
  const id = (Math.floor(s.q / 3) + s.round - 1) % projects.length;
  const project = projects[id];
  const tiles = Array<number>(9).fill(0);
  const target = Array<number>(9).fill(0);
  project.path.forEach((cell, i, path) => {
    const before = i === 0 ? 8 : direction(path[i - 1] - cell);
    const after = i === path.length - 1 ? 2 : direction(path[i + 1] - cell);
    target[cell] = before | after;
    const turns = (i % 3 === 0 ? 0 : 1 + ((s.round + i + id) % 3)) + s.spins[cell];
    let mask = target[cell];
    for (let j = 0; j < turns; j++) mask = rotate(mask);
    tiles[cell] = mask;
  });
  const blocked = project.path.findIndex((cell) => tiles[cell] !== target[cell]);
  const connected = blocked < 0;
  return {
    ...project,
    id,
    tiles,
    target,
    connected,
    complete: s.gardens.includes(id),
    wet: connected ? project.path : project.path.slice(0, blocked),
    front: project.path[blocked] ?? -1,
  };
}
