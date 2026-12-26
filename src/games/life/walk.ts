import { starLane, type CrossingEvent } from "./events";

export type Tile = { x: number; y: number };
export type Plan = ReturnType<typeof walkPlan>;
export type Walker = ReturnType<typeof walker>;
export type StepReport = {
  gate: number;
  carrying: boolean;
  given: boolean;
  letter: boolean;
  crossing: "star" | "ordinary" | null;
  blocked: string;
  x: number;
  y: number;
};
export const doorLetters = ["A", "B", "C", "D", "E"];
// Short signboard names stay attached to the same choices even when the doors rotate.
export function signboards(step: number, owned: boolean) {
  return [
    ["목포", "대전", "서울"],
    ["라디오", "지도", "글러브"],
    ["알바", "친구", "보물"],
    ["일감", "산책", "기술"],
    ["수리", "그림", "축제"],
    ["작업", "조사", "계약"],
    ["본업", "귀향", "개업"],
    ["경험", "답사", "행사"],
    ["기록", "모임", owned ? "확장" : "개업"],
    ["강좌", "휴식", "멘토"],
    ["여행", "가게", "수업"],
    ["편지", "첫차", "작품", "잔치", "열쇠"],
    ["일", "인연", "풍경"],
  ][step];
}
export function walkPlan(
  step: number,
  seed: number,
  town: number,
  total: number,
  returns: number,
  opened = false,
  event?: CrossingEvent,
  kit: 0 | 1 = 0,
) {
  const n = step + seed * 3 + Math.max(0, town) + returns;
  const bridge = 1 + ((n * 3 + 1) % 7);
  const need = step >= 3 && step < 12;
  const relay = step >= 6 && step < 12;
  const rails = step >= 8 && step < 12;
  const shortcuts = opened && step > 0;
  const alternate = bridge < 4 ? 7 : 1;
  const offset = returns % total;
  const traffic = (n + step) % 3;
  const environment =
    ["한산한 길 · 걸음이 빨라져요", "등하교 인파 · 천천히 걸어요", "비 온 뒤 골목 · 발걸음이 무거워요"][
      traffic
    ] +
    " · 금빛 길은 왼쪽에서 " +
    (bridge + 1) +
    "번째 칸";
  return {
    step,
    environment,
    stride: [65, 105, 125][traffic] + (kit ? 30 : 0),
    need,
    relay,
    rails,
    bridge,
    shortcuts,
    alternate,
    event,
    star: event ? starLane(event, bridge, alternate) : -1,
    pickup: { x: bridge <= 4 ? 7 : 1, y: 5 },
    friend: { x: bridge < 5 ? 7 : 1, y: 2 },
    letter: { x: kit ? bridge : bridge <= 4 ? 0 : 8, y: 1 },
    doors: Array.from({ length: total }, (_, i) => ({
      x: Math.round(4 + (((i + offset) % total) - (total - 1) / 2) * (total === 3 ? 3 : 2)),
      y: 0,
    })),
  };
}
export const walker = (): StepReport => ({
  x: 4,
  y: 5,
  carrying: false,
  given: false,
  letter: false,
  crossing: null,
  blocked: "",
  gate: -1,
});
export function walkStatus(m: Walker): StepReport {
  return { ...m };
}
export function streetHint(plan: Plan, m: StepReport) {
  if (m.blocked) return m.blocked;
  if (m.gate >= 0)
    return doorLetters[m.gate] + " 문 앞이에요. 아래에서 선택을 확정하거나 다른 문으로 이동하세요.";
  if (plan.need && !m.carrying)
    return plan.event?.service === "pickup"
      ? "별길로 가거나 노란 상자를 먼저 챙겨요."
      : "노란 상자를 먼저 챙겨요. 갈 곳을 누르면 그쪽으로 걸어요.";
  if (m.y > 3) {
    if (plan.event && !m.crossing)
      return plan.rails
        ? "별길은 기차 위로 건너요. 금빛 길은 초록불을 기다려요."
        : "별길이나 금빛 화살표를 눌러 건너요.";
    return plan.rails
      ? "빨간 신호가 사라지면 금빛 화살표를 눌러 건너요."
      : "길을 눌러 걸어요. 금빛 화살표를 건너 원하는 문으로 가요.";
  }
  if (plan.relay && !m.given) return "체크 깃발 옆 친구에게 소포를 전한 뒤 문을 찾아요.";
  if (m.letter && m.crossing === "star") return "편지를 챙겼어요. 원하는 문을 눌러요.";
  return "분홍 편지에 들렀다 가도 좋아요. 가고 싶은 문을 눌러요.";
}
export function moveOne(m: Walker, plan: Plan, to: Tile, train: boolean) {
  const nx = m.x + Math.sign(to.x - m.x),
    ny = m.y + Math.sign(to.y - m.y);
  if (to.x === m.x && to.y === m.y) return false;
  const vertical = m.y === 3 || to.x === m.x;
  const x = vertical ? m.x : nx,
    y = vertical ? ny : m.y;
  m.blocked = "";
  if (x < 0 || x > 8 || y < 0 || y > 5 || (x === m.x && y === m.y)) return false;
  if (y === 3) {
    const star = plan.event && x === plan.star;
    if (!star && x !== plan.bridge && (!plan.shortcuts || x !== plan.alternate))
      m.blocked = "여긴 길이 끊겼어요. 금빛 화살표 쪽으로 돌아가요.";
    else if (plan.need && !m.carrying && !(star && plan.event?.service === "pickup"))
      m.blocked = "빈손으로는 못 건너요. 길 아래쪽의 노란 소포를 챙겨요.";
    else if (!star && plan.rails && train) m.blocked = "기차 통과 중 · 초록불에 다시 출발해요.";
    else if (plan.event && !m.crossing && m.y > 3) {
      m.crossing = star ? "star" : "ordinary";
      if (star) {
        if (plan.event.service === "letter") m.letter = true;
        if (plan.event.service === "pickup") m.carrying = true;
        if (plan.event.service === "relay") m.given = true;
      }
    }
  }
  if (y === 0 && plan.relay && !m.given) m.blocked = "먼저 체크 깃발 옆 친구에게 소포를 전해요.";
  if (m.blocked) return false;
  m.x = x;
  m.y = y;
  const here = (p: Tile) => p.x === x && p.y === y;
  if (plan.need && here(plan.pickup)) m.carrying = true;
  if (plan.relay && m.carrying && here(plan.friend)) m.given = true;
  if (here(plan.letter)) m.letter = true;
  m.gate = plan.doors.findIndex(here);
  return true;
}
export const stampValue = (report: StepReport) => (report.letter ? 1 : 0) + (report.given ? 2 : 0);
export const px = (x: number) => 48 + x * 48,
  py = (y: number) => 108 + y * 44;
export function nearest(x: number, y: number) {
  return {
    x: Math.min(8, Math.max(0, Math.round((x - 48) / 48))),
    y: Math.min(5, Math.max(0, Math.round((y - 108) / 44))),
  };
}
export const mailLines = [
  "네가 돌아올 때까지 선창에 노란 등을 켜 둘게.",
  "골목에 네 이름으로 된 평상을 놓았어.",
  "막차 타고 오면 오른쪽 창문을 봐. 내가 서 있을게.",
];

const postmarks = [
  "하얀 봉투에 내 이름을 처음 써 봤어. 미래의 나에게.",
  "운동장 나무에 키를 재 둔 자국, 아직 안 지워졌어.",
  "졸업식 사진 뒷장에 셋이 만나자던 날짜가 적혀 있어.",
  "첫 월급날엔 붕어빵을 봉지째 사기로 했지?",
  "이사 간 집 열쇠는 화분 밑에 둘게. 길 잃지 마.",
  "오늘은 네가 보낸 소포를 내가 받은 날이야.",
  "어른이 되면 길을 다 알 줄 알았는데, 우리 또 헤맸지.",
  "달력을 한 장 넘기다 네 생일에 동그라미를 쳤어.",
  "건널목에서 기다리다 옛날 교복을 입은 애들을 봤어.",
  "지금도 손편지를 써 주는 건 너 하나야.",
  "발걸음이 느려지니 전에는 못 본 가게가 보이더라.",
  "서로의 안경을 바꿔 쓰고 한참 웃었어.",
  "가방 속에 제일 오래 남은 건 여덟 살 네 편지였어.",
];
export function postmark(i: number, town: number) {
  return i === 5 && town >= 0 ? mailLines[town] : postmarks[i];
}
export function chapters(mail: number[]) {
  return [
    [0, 3],
    [3, 8],
    [8, 13],
  ].map(([a, b]) => mail.slice(a, b).some((mark) => mark % 2 === 1));
}
