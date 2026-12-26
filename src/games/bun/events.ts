import type { RoundEvent } from "../RoundCard";
import type { Shift, Shop } from "./engine";

type Changes = {
  patience?: number;
  heat?: number;
  bake?: number;
  window?: number;
  help?: number;
  bag?: number;
  slots?: number;
  bundle?: number;
  taste?: "light" | "heavy" | "mix" | "reverse" | "third";
};
const goals = {
  hot: "따뜻할 때 매대 판매",
  pre: "개점 전 쌓은 빵 판매",
  assist: "일손 요청",
  bundle: "두 틀 이상 묶음 완판",
  opening: "첫 팀부터 연속 완판",
  clean: "탄 빵 없이 빈 틀로 마감 · 완판",
  match: "취향 적중",
  direct: "틀에서 바로 판매",
};
type Goal = keyof typeof goals;
type FairEvent = RoundEvent & { changes: Changes; goal: Goal; target: number };
function card(
  id: string,
  title: string,
  story: string,
  rule: string,
  changes: Changes,
  goal: Goal,
  target: number,
): FairEvent {
  return { id: "bun-" + id, title, story, rule, changes, goal, target };
}
export const events: FairEvent[] = [
  card(
    "bell",
    "두 학교가 한꺼번에 끝나요",
    "나래가 운동장 문 앞에 자전거를 세웠어요. 종이 울리면 두 학교 아이들이 한 골목으로 몰려요.",
    "손님이 0.5초 덜 기다려요. 따뜻한 빵을 매대에서 꺼내거나 지금 구워 올려요.",
    { patience: -500 },
    "hot",
    2,
  ),
  card(
    "snow",
    "첫눈에 묶인 막차",
    "진우가 버스 정류장에 종이 시간표를 붙여요. 기사님이 도착할 때까지 손님은 천천히 기다리지만 빵이 빨리 식어요.",
    "대기 1초 연장, 매대 온기 4초 단축. 한두 팀 분량씩 나눠 구워요.",
    { patience: 1000, heat: -4 },
    "hot",
    4,
  ),
  card(
    "mix",
    "방과 후 교실의 간식 예약",
    "담임이 보낸 예약표에 저학년은 속을 얇게, 고학년은 넉넉하게 담아 달라고 적혀 있어요. 반마다 따로 찾으러 와요.",
    "출발 순번에 따라 10g과 20g 요청이 번갈아 와요. 간판값 때문에 빠진 순번은 건너뛰어요.",
    { taste: "mix" },
    "match",
    4,
  ),
  card(
    "porter",
    "배달 가방을 빌려 준 기사님",
    "옆 가게 배달 기사님이 오전에만 쓰는 보온 가방을 빌려줬어요. 동료들이 출발할 때 바로 가져갈 빵이 필요하대요.",
    "매대 온기가 8초 길어져요. 미리 구워 둔 빵부터 팔아 봐요.",
    { heat: 8 },
    "pre",
    3,
  ),
  card(
    "lamp",
    "골목 가로등 교체",
    "가로등 공사로 매대 한쪽을 비웠어요. 대신 옆 포장마차 식구들이 번갈아 와서 빵을 구워 준대요.",
    "매대 한 칸은 비는 대로 내주고 도우미 기회가 두 번 늘어요. 한 팀에는 한 번만 부를 수 있어요.",
    { slots: -1, help: 2 },
    "assist",
    2,
  ),
  card(
    "duet",
    "합창단의 공연 간식",
    "공연 시작이 밀려 지도 선생님이 한 봉지에 여럿 담아 주면 포장비를 더 주겠대요. 기다릴 시간도 조금 생겼어요.",
    "대기 0.8초 연장. 초록 틀 두 개 이상을 가로로 쓸어 주문을 끝내면 묶음 팁이 두 배예요.",
    { patience: 800, bundle: 2 },
    "bundle",
    2,
  ),
  card(
    "wind",
    "강풍에 들린 천막",
    "비닐막이 바람에 찢어졌어요. 틈으로 찬바람이 스며드니 미리 꺼내 놓은 빵이 금방 식어요.",
    "매대 온기 5초 단축. 손님 앞에서 구워서 바로 팔면 식을 걱정이 없어요.",
    { heat: -5 },
    "direct",
    6,
  ),
  card(
    "milk",
    "어린이집 간식 주문",
    "선생님이 반마다 다른 시간에 찾으러 오기로 했어요. 포장에 속이 새지 않도록 조금씩만 넣어 달래요.",
    "모든 손님이 10g을 원해요. 남은 속은 한 봉지 분량씩 내일로 넘길 수 있어요.",
    { taste: "light" },
    "match",
    6,
  ),
  card(
    "seat",
    "졸업식 사진 줄",
    "학교 담장 앞에 가족들이 모였어요. 사진 찍을 차례가 오기 전, 데워 둔 붕어빵을 하나씩 건네요.",
    "매대 한 칸 추가, 대기 0.5초 단축. 첫 두 팀은 사진을 찍으러 가기 전에 모두 챙겨요.",
    { slots: 1, patience: -500 },
    "opening",
    2,
  ),
  card(
    "charcoal",
    "한파에 굳은 반죽",
    "난방이 나가 반죽이 평소보다 차가워요. 사정을 전해 들은 포장재 가게에서 오늘 쓸 봉투를 보내 줬어요.",
    "한 면을 0.12초 더 구워요. 봉투 비용은 오늘 하루 포장재 가게가 대요.",
    { bake: 120, bag: 0 },
    "clean",
    4,
  ),
  card(
    "story",
    "동호회 공동 주문",
    "저녁 달리기 모임이 세 조씩 와요. 앞의 두 조는 먼저 기다리고 마지막 조는 긴 코스를 뛰어 속을 더 달래요.",
    "모든 팀이 0.6초 더 기다려요. 세 번째 순번마다 20g 요청이 들어오니 속을 넉넉히 준비해요.",
    { taste: "third", patience: 600 },
    "match",
    3,
  ),
  card(
    "oven",
    "화구 시험 운전",
    "수리점에서 불길을 세게 바꿔 줬어요. 한눈팔면 진한 갈색을 지나 새까맣게 익겠네요.",
    "한 면이 0.1초 빨리 익고 뒤집기와 판매 여유가 각각 0.45초 줄어요.",
    { bake: -100, window: -450 },
    "clean",
    3,
  ),
  card(
    "basket",
    "바구니를 든 산악회",
    "야간 등산객들이 산 입구에서 간단히 저녁을 때운대요. 회장님이 전부 속을 듬뿍 넣어 달라고 미리 연락했어요.",
    "모든 주문이 20g이에요. 속이 모자라면 주문을 보고 15g과 20g을 나눠 써요.",
    { taste: "heavy" },
    "match",
    5,
  ),
  card(
    "curtain",
    "예정보다 짧은 커튼콜",
    "공연이 일찍 끝났어요. 소라가 티켓을 든 손님에게 곧장 건넬 자리까지 마련했어요.",
    "매대 한 칸 추가. 따뜻할 때 매대에서 꺼내 먼저 기다리던 손님에게 건네요.",
    { slots: 1 },
    "pre",
    4,
  ),
  card(
    "lantern",
    "야간 순찰대의 난로",
    "순찰대가 쉬어 가는 길에 전기 난로를 옆에 뒀어요. 차단기가 떨어지지 않게 불판 온도를 낮췄어요.",
    "한 면을 0.08초 더 굽고 매대 온기가 6초 늘어요. 먼저 만든 빵부터 팔아 봐요.",
    { bake: 80, heat: 6 },
    "hot",
    5,
  ),
  card(
    "stamp",
    "시장 봉투 지원 행사",
    "시장 상인회가 포장 봉투를 지원해요. 한 팀의 빵을 한꺼번에 담아 줄 때마다 캠페인 지원금이 붙어요.",
    "정가 판매 봉투와 할인 봉투 모두 오늘은 무료. 묶음 완판 팁이 세 배예요.",
    { bag: 0, bundle: 3 },
    "bundle",
    1,
  ),
  card(
    "crew",
    "교대하는 시장 사람들",
    "동네 사람 두 명이 일손을 보태러 왔어요. 가게 옆에는 물건을 옮기는 수레가 잠시 서 있어요.",
    "일손 두 번 추가, 손님 대기 0.4초 단축. 곤란한 주문부터 도움을 청해요.",
    { help: 2, patience: -400 },
    "assist",
    3,
  ),
  card(
    "ice",
    "마을버스 우회 운행",
    "버스가 돌아오는 동안 손님들이 정류장에서 더 기다린대요. 강한 불로 틀을 예열한 탓에 익은 뒤에는 빨리 꺼내야 해요.",
    "팀마다 대기 1.2초 추가. 틀 위에서 뒤집거나 팔 여유는 0.3초씩 줄어요.",
    { patience: 1200, window: -300 },
    "opening",
    3,
  ),
  card(
    "crisp",
    "시식회 준비로 좁아진 매대",
    "상인회에서 바삭한 꼬리 시식을 열어요. 접시 놓을 자리를 내주고 남은 빵틀은 약한 보온 불에 올려놨어요.",
    "매대 한 칸은 비는 대로 돌려줘요. 뒤집기와 판매 여유 0.6초 연장. 여분보다 한 팀씩 굽는 솜씨를 봐요.",
    { slots: -1, window: 600 },
    "direct",
    7,
  ),
  card(
    "gloves",
    "진우의 첫 아르바이트",
    "진우가 가게에 한 시간 일찍 나와 옆 화구에 불을 붙였어요. 미리 달군 틀이라 양쪽 모두 빨리 구워져요.",
    "일손 한 번 추가, 한 면당 0.08초 단축. 서로 다른 두 팀에 일손을 나눠 써요.",
    { help: 1, bake: -80 },
    "assist",
    2,
  ),
  card(
    "ferry",
    "강 건너로 가는 마지막 배",
    "뱃고동이 울리면 손님이 바로 선착장으로 달려가요. 한 봉씩 손에 들려 줘야 해요.",
    "대기 0.7초 단축, 묶음 완판 팁 두 배. 처음 세 팀에 집중해요.",
    { patience: -700, bundle: 2 },
    "opening",
    3,
  ),
  card(
    "lanes",
    "체육관의 오후 수업",
    "성인반과 어린이반이 번갈아 끝나는 날이에요. 관장님이 성인용은 듬뿍, 어린이용은 조금만 넣어 달랬어요.",
    "20g부터 시작해 10g과 번갈아 요청해요. 빠진 순번은 건너뛰고 표시된 하트를 따라가요.",
    { taste: "reverse" },
    "match",
    5,
  ),
  card(
    "ribbons",
    "종이 봉투 재고 부족",
    "도매상에 남은 봉투가 두꺼운 대형뿐이에요. 모임 총무들이 한 번에 넉넉히 담아 주면 팁을 더 주겠대요.",
    "봉투 한 장 60원, 묶음 완판 팁 세 배. 한꺼번에 꺼낼 수 있게 틀의 색을 맞춰요.",
    { bag: 60, bundle: 3 },
    "bundle",
    2,
  ),
  card(
    "early",
    "교대 시간 앞둔 기사들",
    "차고지에서 막차 준비를 마친 기사들이 교대를 서둘러요. 단골 기사님이 가져온 보온통에 미리 담아 둘 수 있어요.",
    "대기 0.6초 단축, 매대 온기 4초 연장. 이미 구워 둔 빵은 먼저 꺼내 주세요.",
    { patience: -600, heat: 4 },
    "pre",
    2,
  ),
  card(
    "rooftop",
    "옥상 영화제의 긴 줄",
    "접이식 탁자를 하나 빌렸어요. 상영관이 문을 열기 전까지 아래층 손님을 챙겨야 해요.",
    "매대 한 칸 추가, 온기 3초 단축. 가득 채우기보다 조금씩 다시 구워요.",
    { slots: 1, heat: -3 },
    "hot",
    6,
  ),
  card(
    "dough",
    "묽어진 반죽",
    "납품된 반죽이 유난히 묽고 설탕도 많이 들어갔어요. 천천히 익다가 금세 눌어붙어 납품처 직원이 팔을 걷었어요.",
    "한 면을 0.15초 더 굽고 뒤집기와 판매 여유 0.25초 단축. 도우미가 한 번 더 와요.",
    { bake: 150, window: -250, help: 1 },
    "clean",
    3,
  ),
  card(
    "queue",
    "버스 배차가 늦어진 밤",
    "배차가 늦어져 손님들이 처마 아래에 모여요. 바람이 덜 드는 안쪽으로 매대를 옮겼어요.",
    "팀마다 0.9초 더 기다려요. 매대 온기도 3초 더 오래가니 다음 주문을 살펴요.",
    { patience: 900, heat: 3 },
    "hot",
    5,
  ),
  card(
    "camp",
    "야간 경기 뒤 응원단",
    "응원단이 세 조씩 식사를 마치고 와요. 뒷정리까지 한 세 번째 조는 든든하게 먹겠대요. 총무도 한 번 도와준대요.",
    "세 번째 순번마다 20g 요청. 일손 한 번 추가. 얇게 담은 빵과 섞이지 않게 틀을 확인해요.",
    { taste: "third", help: 1 },
    "direct",
    8,
  ),
];
export function current(shop: Shop) {
  return shop.deck?.length ? events[shop.deck[0]] : undefined;
}
export const changes = (s: Shift): Changes => current(s.shop)?.changes ?? {};
export function nextDeck(s: Shift) {
  const last = s.shop.deck?.[0];
  const remaining = s.shop.deck?.slice(1) ?? [];
  const options = remaining.length ? remaining : events.map((_, i) => i);
  // Choice is fixed once the day closes, including when the player reloads or upgrades.
  let at =
    last === undefined
      ? 0
      : (s.shop.day * 17 + s.perfect * 5 + s.sold + s.traySales * 7 + s.burns * 3 + s.matches) %
        options.length;
  if (options.length > 1 && options[at] === last) at = (at + 1) % options.length;
  return [options[at], ...options.filter((_, i) => i !== at)];
}
export function preference(shop: Shop, ticket: number, base: number) {
  const taste = current(shop)?.changes.taste;
  if (taste === "light") return 10;
  if (taste === "heavy") return 20;
  if (taste === "mix" || taste === "reverse") return (ticket % 2 === 0) === (taste === "mix") ? 10 : 20;
  return taste === "third" && (ticket + 1) % 3 === 0 ? 20 : base;
}
export function goalUnit(card: FairEvent): string {
  return card.goal === "assist" || card.goal === "bundle"
    ? "회"
    : card.goal === "opening" || card.goal === "clean"
      ? "팀"
      : "마리";
}
export function taskFor(card: FairEvent) {
  return goals[card.goal] + " " + card.target + goalUnit(card);
}
// Forecast only. A different sign during the day may still bring in more guests.
// A price change can alter the queue, but it cannot undo a burned batch or buy supplies.
export function blockedTask(s: Shift) {
  const card = current(s.shop);
  if (!card) return "";
  if (card.goal === "clean" && s.burns) return "미리 굽다가 태운 빵이 있어요 · 오늘은 이 일감을 쉴게요";
  if (card.goal === "pre" && s.preSold + s.tray.filter((b) => b?.early).length < card.target)
    return "개점 전 빵이 모자라요 · 이번 일감은 쉬어도 돼요";
  const fresh = Math.floor(s.stock[0] / 50) + s.slot.filter(Boolean).length;
  const supply = fresh + s.tray.filter(Boolean).length;
  if (
    (card.goal === "direct" && fresh + s.sold - s.traySales < card.target) ||
    (card.goal === "match" && s.matches + supply < card.target) ||
    (card.goal === "hot" && s.traySales - s.cold + supply < card.target) ||
    (card.goal === "bundle" && s.bundles + Math.floor(fresh / 2) < card.target)
  )
    return "오늘 산 반죽으로는 수량이 모자라요 · 지금 있는 빵부터 팔아요";
  return "";
}
export function taskWarning(s: Shift) {
  const card = current(s.shop);
  if (!card) return "";
  const total = s.orders.reduce((n, o) => n + o.count, 0);
  const capacity = {
    hot: total,
    direct: total,
    pre: Math.min(total, s.preSold + s.tray.filter((b) => b?.early).length),
    assist: Math.min(s.orders.length, 1 + s.shop.level + (card.changes.help ?? 0)),
    match: s.orders.reduce((n, o) => n + (o.prefer === 15 ? 0 : o.count), 0),
    bundle: s.orders.filter((o) => o.count >= 2).length,
    opening: s.orders.length,
    clean: s.orders.length,
  }[card.goal];
  const block = blockedTask(s);
  if (block) return block;
  if (capacity < card.target) return "지금 줄로는 약속을 못 지켜요 · 가격을 낮추거나 일감을 쉬어요";
  if (card.goal === "pre") return "개점 전에 구워 둔 ★ 빵을 먼저 꺼내요";
  return "";
}
export function taskResult(s: Shift) {
  const card = current(s.shop);
  if (!card) return null;
  const count = {
    hot: s.traySales - s.cold,
    pre: s.preSold,
    assist: s.assists.length,
    bundle: s.bundles,
    match: s.matches,
    direct: s.sold - s.traySales - s.assists.filter((a) => a.job === "oven").length,
    opening: s.orders.findIndex((o, i) => s.served[i] !== o.count),
    clean: s.burns || s.slot.some((c) => c && s.closed) ? 0 : s.perfect,
  }[card.goal];
  const progress = count < 0 ? s.orders.length : count;
  const met = progress >= card.target;
  return { card, progress, met, amount: s.pledged ? (met ? 1600 : -400) : 0 };
}
