import type { CameraEffect } from "./events";

export type Spot = { x: number; y: number };
export type Phase = "prop" | "eyes" | "print" | "done";
export type CameraRun = {
  turn: number;
  route: number;
  phase: Phase;
  reticle: Spot;
  focus: number;
  precision: number;
  candidate: number;
  misfire: boolean;
  tone: number;
  wash: number;
  clock: number;
  still: boolean;
  wide: boolean;
  effect?: CameraEffect;
  speed?: number;
  radius?: number;
};
export function setLight(history: number[], runs: number, kit: 0 | 1 = 0) {
  const index = (runs + history.reduce((n, x) => n + 1 + (x % 2), 0)) % 3;
  const environment = [
    "창가의 낮빛 · 초점이 빨리 잡혀요",
    "어두운 실내 · 초점을 더 오래 맞춰요",
    "강한 역광 · 초점 원이 좁아져요",
  ][index];
  return {
    environment,
    speed: [1.12, 0.8, 1][index] * (kit ? 0.85 : 1.3),
    radius: (kit ? 17 : 0) - (index === 2 ? 8 : 0),
  };
}
export type Capture = {
  phase: Phase;
  candidate: number;
  stamp: number;
  miss: boolean;
  effect?: CameraEffect;
};
export function useTool(m: CameraRun, effect: CameraEffect) {
  if (m.effect || m.phase === "print" || m.phase === "done") return false;
  m.effect = effect;
  return true;
}
export function focusRadius(m: CameraRun) {
  return (
    (m.phase === "prop" ? 46 : m.turn === 0 ? 55 : 51) +
    (m.wide ? 11 : 0) +
    (m.effect === "wide" ? 22 : 0) +
    (m.radius ?? 0)
  );
}
export function cameraRun(turn: number, route: number, still = false, wide = false): CameraRun {
  return {
    turn,
    route,
    still,
    wide,
    phase: [2, 4, 6, 7].includes(turn) ? "prop" : "eyes",
    reticle: { x: 240, y: 246 },
    focus: 0,
    precision: 0,
    candidate: -1,
    misfire: false,
    tone: 0,
    wash: 0,
    clock: 0,
  };
}
export const tones = ["미인화", "은빛", "햇살", "달빛"] as const;
export const hasPrint = (turn: number) => turn === 3 || turn === 5 || turn === 7;
export const targets = (turn: number, route: number) =>
  turn === 0
    ? [0, 1, 2].map((n) => ({ x: 85 + 155 * n, y: 145 }))
    : [{ x: (turn + route) % 2 === 0 ? 160 : 320, y: 144 }];
export function composition(m: CameraRun) {
  const t = m.still || m.effect === "steady" ? 0 : m.clock;
  const heads = targets(m.turn, m.route).map(({ x, y }, n) => ({
    x: x + (m.turn ? 20 + 4 * m.turn : 7) * Math.sin(t * (m.turn === 6 ? 1.7 : 1) + n * 2),
    y: y + (m.turn ? 11 : 4) * Math.sin(t * 1.6 + n),
  }));
  const prop = {
    x: 480 - targets(m.turn, m.route)[0].x + 14 * Math.sin(t * 1.3),
    y: 185 + 14 * Math.sin(t * 1.8),
  };
  return { heads, prop };
}
export function captureState(m: CameraRun): Capture {
  return {
    phase: m.phase,
    candidate: m.candidate,
    stamp: m.tone + (m.precision >= 0.57 ? 4 : 0),
    miss: m.misfire,
    effect: m.effect,
  };
}
export function aim(m: CameraRun, p: Spot, pressed: boolean) {
  if (m.phase === "done") return;
  m.reticle = { x: Math.max(0, Math.min(p.x, 480)), y: Math.max(0, Math.min(300, p.y)) };
  if (m.phase !== "print" || !pressed) return;
  // Start at either edge of the negative. Reversing direction does not erase a developed strip.
  if (!m.tone) {
    if (p.x <= 105) m.tone = 2;
    else if (p.x >= 375) m.tone = 3;
    else {
      m.misfire = true;
      return;
    }
  }
  m.misfire = false;
  m.wash = Math.max(m.wash, Math.min(1, (m.tone === 2 ? p.x : 480 - p.x) / 412));
  if (m.wash >= 1) m.phase = "done";
}
export function expose(m: CameraRun, delta: number, pressing: boolean) {
  if (m.phase === "done" || m.phase === "print") return;
  const dt = Math.min(delta, 60) / 1000;
  m.clock += dt;
  const { heads, prop } = composition(m);
  const subjects = m.phase === "prop" ? [prop] : heads;
  const dist = subjects.map((p) => Math.hypot(p.x - m.reticle.x, p.y - m.reticle.y));
  const d = Math.min(...dist),
    id = m.turn === 0 ? dist.indexOf(d) : m.route;
  const radius = focusRadius(m);
  if (m.effect === "hold" && m.focus > 0 && (!pressing || d > radius)) return;
  if (!pressing || d > radius || id !== m.candidate) {
    if ((!pressing && m.focus > 0) || (pressing && d > radius)) m.misfire = true;
    m.focus = 0;
    m.precision = 0;
    m.candidate = id;
    if (!pressing || d > radius) return;
  }
  m.misfire = false;
  const speed = m.effect === "quick" ? 2 : m.effect === "steady" ? 1.25 : 1;
  const amount = (speed * (m.speed ?? 1) * dt) / (m.phase === "prop" ? 0.34 : m.turn === 0 ? 0.42 : 0.54);
  m.focus += amount;
  m.precision += amount * (1 - d / radius);
  if (m.focus < 1) return;
  if (m.phase === "prop") {
    m.phase = "eyes";
    m.focus = 0;
    m.precision = 0;
    return;
  }
  m.phase = hasPrint(m.turn) ? "print" : "done";
  if (m.phase === "done") m.tone = 1;
}
export function canReply(c: Capture, turn: number, index: number) {
  return c.phase === "done" && (turn > 0 || index === c.candidate);
}
export const details = [
  [
    "빛 번진 네 컷 사진",
    "접힌 우산 끝",
    "손때 묻은 인화지",
    "린 감독의 필름통",
    "젖은 사진 귀퉁이",
    "바람에 들린 표",
    "첫날의 카메라",
  ],
  [
    "한쪽 이어폰",
    "물 위를 걷는 파도",
    "마이크 앞 숨소리",
    "작은 녹음기",
    "낡은 헤드폰",
    "창가의 이어폰",
    "우리의 녹음기",
  ],
  [
    "접힌 종이 귀퉁이",
    "물방울 맺힌 책",
    "빈칸 남은 원고",
    "예원 작가의 책",
    "연필로 쓴 한 줄",
    "접힌 초대장",
    "마지막 책갈피",
  ],
];
export function cameraHint(turn: number, c: Capture, person: string) {
  if (c.phase === "done")
    return (
      (c.stamp >= 4 ? "★ 눈빛까지 선명해요. " : "") +
      (turn
        ? "한 장 남겼어요. 아래에서 말을 건네요."
        : person + "의 얼굴이 담겼어요. 아래에서 같은 이름을 눌러요.")
    );
  if (c.phase === "print") return "왼쪽 끝에서 오른쪽으로 밀면 햇살, 반대로 밀면 달빛이 남아요.";
  if (c.phase === "prop") return "빛나는 소품을 꾹 눌러요. 원이 차면 손을 떼고 눈을 맞춰요.";
  if (c.miss) return "초점이 풀렸어요. 원 안에 눈을 맞추고 다시 꾹 눌러요.";
  return turn === 0
    ? "함께할 사람의 눈을 꾹 눌러요. 원이 차면 첫 사진이 찍혀요."
    : "눈높이의 원을 꾹 누르고 움직임을 따라가요.";
}
