// Fictional town. Money is in whole ten-thousand won, time in quarters.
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
function create(round: number): HomeState {
  return {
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
function advance(s: HomeState, action: number): HomeState {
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
      (won(s) ? 100 : 0),
  );
}
export const home = { key: "dagyesan.home.1", create, advance, done, score };
