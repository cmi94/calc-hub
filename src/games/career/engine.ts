import { prepare, dispatch, confirm, review, type Turn } from "./turn";
import { drawCard, events } from "./events";

export const jobs = [
  { title: "신입", skill: 1, trust: 1, salary: 3200 },
  { title: "대리", skill: 4, trust: 3, salary: 3900 },
  { title: "과장", skill: 7, trust: 6, salary: 4800 },
  { title: "팀장", skill: 10, trust: 9, salary: 6100 },
  { title: "임원", skill: 13, trust: 12, salary: 8400 },
  { title: "사장", skill: 17, trust: 16, salary: 13000 },
];
export const years = 12;
export const perks = ["발명 수첩", "단골 장부", "시차 출근"];
export const keepsakes = [
  ["입사 동기 진", "처음 찍은 사원증", "지금은 뻣뻣해 보여도 사진 보면서 웃을 날이 올 거야."],
  ["복자문구 사장님", "꼭꼭 접은 쪽지", "아이들이 네 이름을 물어보더라. 가게에 또 들러 줘."],
  ["개발팀 단풍", "그림이 든 잉크병", "우리 처음엔 종이 한 장 사기도 아까웠는데 여기까지 왔다."],
  ["인쇄기사 봉", "활자로 찍은 이름표", "언젠가 종이에 네 이름을 한 번 찍어 주고 싶었어."],
  ["해외팀 솔", "바다 건너 엽서", "한글을 모르는 아이도 네 수첩에 꿈을 그리더라."],
  ["인사팀 호두", "낡은 책상 열쇠", "사장님, 첫날 맡기신 열쇠를 돌려드릴게요. 그 책상 아직 있어요."],
];
export const offices = [
  { name: "골목 사무실", staff: 1, shops: 5, project: "", reward: 0 },
  { name: "직영 매장", staff: 3, shops: 25, project: "단골 사인회", reward: 200 },
  { name: "잉크 개발실", staff: 8, shops: 80, project: "신제품 특허", reward: 400 },
  { name: "제본 공장", staff: 25, shops: 300, project: "야간조 자동화", reward: 800 },
  { name: "해외 지사", staff: 120, shops: 900, project: "해외 전시회", reward: 1500 },
  { name: "모눈 본사", staff: 400, shops: 2400, project: "취임식", reward: 0 },
];
const projects = [
  { skill: 0, trust: 0, stamina: 0, result: "" },
  { skill: 1, trust: 4, stamina: -1, result: "복자문구 사장님이 맨 뒤에 줄을 섰다. ‘나도 한 권 부탁해!’" },
  {
    skill: 4,
    trust: 1,
    stamina: -2,
    result: "단풍이 첫 특허증을 접어 보였다. 종이를 펴니 잉크가 하나도 묻어나지 않았다.",
  },
  { skill: 1, trust: 2, stamina: 3, result: "제본기가 혼자 돌아가는 동안 봉 기사는 딸과 저녁을 먹었다." },
  {
    skill: 3,
    trust: 3,
    stamina: -3,
    result: "해외팀에서 소포가 왔다. 세계 각지의 아이들이 그린 모눈문구 팬클럽 배지가 쏟아졌다.",
  },
];

type Task = [choice: string, outcome: string];
type Problem = {
  topic: string;
  from: string;
  line: string;
  actions: [Task, Task, Task];
};
const first: Problem = {
  topic: "첫 출근, 서랍 속 하나만 고른다면?",
  from: "인사팀 호두",
  line: "선배들이 하나씩 두고 갔어요. 골라 봐요. 퇴근 전엔 제게 책상 열쇠도 맡겨 주세요.",
  actions: [
    ["발명 수첩", "첫 장에 잉크가 번지지 않는 펜을 그렸다."],
    ["단골 장부", "문구점 사장님 열 명의 이름을 외웠다."],
    ["시차 출근 신청서", "아침마다 느긋하게 커피를 마시게 됐다."],
  ],
};
const seasons: Problem[][] = [
  [
    {
      topic: "펜 끝에서 잉크가 새요",
      from: "품질팀 진",
      line: "네 책상 좀 봐. 잉크가 뚝뚝… 내일 학교에 이 펜을 보내도 될까?",
      actions: [
        ["밤새 심을 다시 깎는다", "진이 새 펜을 뒤집어 흔들었다. 시험지는 끝까지 멀쩡했다."],
        ["거래처와 교환 일정을 잡는다", "솔직한 설명에 사장님이 다음 물량도 맡겼다."],
        ["펜을 방향별로 세워 두고 퇴근한다", "아침에 보니 펜촉을 아래로 둔 자리만 새까맸다."],
      ],
    },
    {
      topic: "아무도 안 오는 팝업 매장",
      from: "영업팀 연두",
      line: "하루 종일 팔린 게 지우개 딱 한 개야. 퇴근길 손님을 잡아 보자.",
      actions: [
        ["이름 새기는 기계를 만든다", "줄이 길어져 옆 가게에 의자까지 빌렸다."],
        ["동네 그림 모임을 초대한다", "단골들이 남긴 그림으로 전시회가 열렸다."],
        ["밖에서 아이스크림을 먹는다", "누가 동네 아이들인지 멀리서 보니 알겠다."],
      ],
    },
    {
      topic: "동료가 만든 기획서를 잃어버렸다",
      from: "기획팀 단풍",
      line: "원본을 지우고 그 위에 고양이 사진을 저장했어. 세상에…",
      actions: [
        ["복구 도구를 직접 짠다", "한 시간 전 파일을 살리고 자동 저장도 붙였다."],
        ["동료들과 기억을 맞춰 복원한다", "함께 고친 문구에 처음으로 전원이 동의했다."],
        ["오늘은 손을 떼고 백업을 찾는다", "저녁에 단풍이 예전 메일에서 사본을 찾았다."],
      ],
    },
    {
      topic: "딱 한 번만 찍는 졸업장",
      from: "인쇄기사 봉",
      line: "빛에 따라 색이 바뀌는 종이를 부탁받았어. 시간이 걸릴 텐데.",
      actions: [
        ["금박에 홀로그램을 더한다", "햇빛을 받은 졸업장에 교정 풍경이 떠올랐다."],
        ["졸업생들의 사인을 모은다", "서로의 이름을 발견한 아이들이 웃었다."],
        ["샘플 한 장만 만들고 쉰다", "좋은 샘플 하나가 말 열 마디보다 낫다."],
      ],
    },
  ],
  [
    {
      topic: "뒷골목 문구점을 지켜라",
      from: "복자문구 사장님",
      line: "이제 다들 온라인에서 사나 봐요. 문 닫기 전에 한 번만 더 해볼까 해요.",
      actions: [
        ["동네 전용 주문기를 만든다", "방과 후 준비물 예약 주문이 쌓였다."],
        ["근처 학교와 꾸러미를 기획한다", "졸업한 아이들까지 가게에 찾아왔다."],
        ["지난 영수증을 가볍게 정리한다", "가장 많이 팔리는 품목이 풀이라는 걸 찾았다."],
      ],
    },
    {
      topic: "팀원의 첫 발표가 내일이다",
      from: "막내 밤이",
      line: "전 긴장하면 목소리가 안 나와요. 제 대신 발표해 주실 수 있나요?",
      actions: [
        ["말이 필요 없는 시연을 만든다", "접히는 노트 시연에 박수가 터졌다."],
        ["함께 올라가 첫 문장만 돕는다", "밤이가 질문까지 혼자 받았다."],
        ["발표 자료를 반으로 덜어낸다", "일찍 잔 밤이가 여유롭게 무대에 올랐다."],
      ],
    },
    {
      topic: "전국에서 쏟아지는 한정판 주문",
      from: "물류팀 우주",
      line: "이번 주만 평소 열 배야. 창고에는 포장지가 얼마 안 남았어.",
      actions: [
        ["한 장으로 접히는 상자를 설계한다", "테이프 없이 접히는 특허를 냈다."],
        ["상점들과 수령 날짜를 나눈다", "신규 상점들이 배송 거점이 됐다."],
        ["사전 예약으로 바꾸고 퇴근한다", "납기를 벌어 팀원들 주말을 지켜냈다."],
      ],
    },
    {
      topic: "인수한 공장은 불이 꺼진 채다",
      from: "인쇄기사 봉",
      line: "모두 일자리를 잃을까 봐 걱정이야. 다시 기계를 돌릴 수 있을까?",
      actions: [
        ["오래된 재단기를 개조한다", "그동안 버리던 자투리로 수첩을 만들었다."],
        ["현장 장인에게 새 라인을 맡긴다", "장인과 신입의 짝꿍 제도가 생겼다."],
        ["휴일에는 공장을 열지 않는다", "예방 정비를 끝내고 월요일 아침 불을 켰다."],
      ],
    },
  ],
  [
    {
      topic: "해외에서 온 첫 주문서",
      from: "해외팀 솔",
      line: "우리 공책을 사고 싶대. 그런데 여기는 오른쪽에서 왼쪽으로 글을 써.",
      actions: [
        ["양쪽에서 펼치는 공책을 발명한다", "뒤집어 쓰는 공책이 해외 박람회에 뽑혔다."],
        ["현지 작가에게 표지를 맡긴다", "시장 벽화가 공책 표지에 담겼다."],
        ["초도 물량을 줄여 시험한다", "소량 배송에서 제본 오류를 찾아냈다."],
      ],
    },
    {
      topic: "큰 회사가 손을 내밀었다",
      from: "기획팀 단풍",
      line: "우리 상표를 빼면 전국 매장에 깔아 준대. 모눈 이름, 포기할까?",
      actions: [
        ["잉크만 공급하는 역제안을 낸다", "상표는 남기고 기술료를 받게 됐다."],
        ["동네 상점들과 독자 유통망을 만든다", "처음 거래하던 단골들이 우리 편에 섰다."],
        ["계약서를 덮고 주말을 보낸다", "월요일에 보니 놓친 독점 조항이 눈에 들어왔다."],
      ],
    },
    {
      topic: "창립 기념일에 남길 선물",
      from: "막내 밤이",
      line: "아이들이 어른이 되어서도 쓰는 물건을 남기고 싶어요.",
      actions: [
        ["평생 고쳐 쓰는 만년필을 만든다", "무상 수리 첫날 밤이가 할머니를 모시고 왔다."],
        ["장학생들의 첫 작품집을 낸다", "다음 인쇄 비용이 하루 만에 모였다."],
        ["먼저 내 어린 시절을 돌아본다", "오래된 필통에서 첫 발명의 단서를 주웠다."],
      ],
    },
  ],
];
const final: Problem = {
  topic: "이사회에 가져갈 마지막 한 장",
  from: "인사팀 호두",
  line: "작은 책상에서 시작한 지 벌써 12년이에요. 모눈의 다음 장을 보여주세요.",
  actions: [
    ["새로운 제품의 도면", "첫 직장 동료들이 새 설계도를 들여다본다."],
    ["상점 사장님들의 편지", "한 줄씩 읽다 보니 회의가 한 시간 늘어났다."],
    ["사람이 지치지 않는 근무표", "창립 이후 처음으로 전 직원이 제시간에 퇴근했다."],
  ],
};
export type Career = {
  turn?: Turn;
  previousTask?: number;
  cards: number[];
  plates: number[];
  finishes: number;
  rush: number;
  work: ReturnType<typeof startWork>;
  stars: number;
  round: number;
  year: number;
  rank: number;
  skill: number;
  trust: number;
  stamina: number;
  perk: number;
  income: number;
  projectUsed: boolean;
  journal: string[];
};
function create(round: number, finishes = 0): Career {
  return {
    cards: [],
    plates: [],
    finishes,
    rush: 0,
    work: startWork(),
    stars: 0,
    round,
    year: 0,
    rank: 0,
    skill: 1,
    trust: 1,
    stamina: 8,
    perk: -1,
    income: 0,
    projectUsed: false,
    journal: [],
  };
}
export function problem(s: Career): Problem {
  if (s.year === 0) return first;
  if (s.year >= years - 1) return final;
  const phase = s.year <= 3 ? 0 : s.year <= 7 ? 1 : 2;
  const deck = seasons[phase];
  const offset = s.year - [1, 4, 8][phase];
  return deck[(offset + s.round - 1) % deck.length];
}

// The briefing and the actual turn use the same quote, including the ceiling
// on energy and the recurring bonus earned by the first career choice.
export function options(s: Career) {
  const moves = problem(s).actions.map(([title, result], i) => {
    const lucky = (s.year + s.round) % 3;
    const [skill, trust, stamina] = (
      s.year === 0
        ? [
            [2, 0, 0],
            [0, 2, 0],
            [1, 1, 2],
          ]
        : [
            [3 + Number(s.perk === 0), Number(lucky === 0), -3],
            [Number(lucky === 1), 3 + Number(s.perk === 1), -2],
            [Number(lucky !== 1), Number(lucky !== 0), 4 + Number(s.perk === 2) * 2],
          ]
    )[i];
    return {
      title,
      result,
      skill,
      trust,
      bonus: 0,
      stamina: Math.min(10 - s.stamina, stamina),
      locked: s.stamina + stamina < 0,
    };
  });
  if (s.rank > 0 && !s.projectUsed && !done(s)) {
    const task = projects[s.rank];
    moves.push({
      ...task,
      title: offices[s.rank].project,
      bonus: offices[s.rank].reward,
      stamina: Math.min(10 - s.stamina, task.stamina),
      locked: s.stamina + task.stamina < 0,
    });
  }
  return moves;
}
function done(s: Career) {
  return s.year >= years || s.rank === jobs.length - 1;
}
function annual(s: Career, choice: number): Career {
  const move = options(s)[choice];
  if (done(s) || !move || move.locked) return s;
  const skill = s.skill + move.skill;
  const trust = s.trust + move.trust;
  const goal = jobs[s.rank + 1];
  const rise = skill >= goal.skill && trust >= goal.trust;
  const rank = rise ? s.rank + 1 : s.rank;
  const note = rise ? " → " + jobs[rank].title + " 승진! " + offices[rank].name + " 발령" : "";
  // Legacy years had no delivery. Replaying old choices must preserve their exact pay.
  const delivered = order(s).target === -1;
  const event = workEvent(s);
  return {
    ...s,
    turn: undefined,
    previousTask: choice + Number(s.work.helper) * 4,
    cards: s.turn
      ? s.cards
      : rank === jobs.length - 1 || s.year + 1 >= years
        ? s.cards
        : drawCard(s.cards, s.round, s.finishes, choice, s.work.helper),
    year: s.year + 1,
    skill,
    trust,
    rank,
    stamina: s.stamina + move.stamina,
    perk: s.year === 0 ? choice : s.perk,
    projectUsed: !rise && (s.projectUsed || choice === 3),
    income: s.income + jobs[s.rank].salary + move.bonus + (delivered ? fee(s) : 0),
    work: startWork(),
    stars: s.stars + Number(delivered && perfect(s)),
    rush: s.rush + Number(delivered && urgent(s).success),
    journal: [
      ...s.journal,
      move.result +
        (move.bonus ? " 성과급 " + move.bonus + "만 원" : "") +
        note +
        (delivered ? " · 납품 +" + fee(s) + "만" : "") +
        (delivered && event
          ? " · " + event.card.title + " — " + (s.work.special ? event.card.result : event.card.regular)
          : ""),
    ],
  };
}

function score(s: Career) {
  return (
    100 * s.rank +
    Math.min(s.skill, s.trust) * 3 +
    s.stamina +
    Math.floor(s.income / 1000) +
    s.stars * 6 +
    s.rush * 4 +
    s.plates.length * 8
  );
}

export const career = {
  key: "dagyesan.career.2",
  legacyKey: "dagyesan.career.1",
  restoreDecision: annual,
  create,
  advance,
  done,
  score,
};
function startWork() {
  return {
    cell: 7,
    step: 0,
    steps: 0,
    errors: 0,
    helper: false,
    special: false,
    note: "",
    marks: 0,
    misprint: false,
  };
}
export const designs = [
  { name: "진의 체크", points: [4, 8, 3], line: "첫 출고표에 진이 직접 사인했어요." },
  { name: "복자문구 연", points: [2, 6, 8, 4, 2], line: "문구점 앞에서 아이들이 연을 날려요." },
  { name: "단풍의 산", points: [7, 2, 9, 7], line: "잉크병마다 단풍이 그린 산이 찍혔어요." },
  { name: "봉 기사의 집", points: [7, 4, 2, 6, 9, 7], line: "봉 기사가 이 표지에 가족사진을 넣었어요." },
  { name: "솔의 편지", points: [1, 5, 3, 9, 7, 1], line: "먼 바다를 건넌 첫 답장이 왔어요." },
  { name: "호두의 왕관", points: [1, 8, 3, 9, 7, 1], line: "종이 왕관을 신입에게 씌워 줬어요." },
];
export function pressJob(s: Career) {
  if (done(s) || s.year % 2 === 0 || order(s).target !== -1) return null;
  const id = (Math.floor(s.year / 2) + s.round - 1) % designs.length;
  const design = designs[id];
  return { ...design, id, complete: s.work.marks === design.points.length };
}
export const stationNames = ["종이", "인쇄", "배달", "진에게", "빨강", "파랑", "제본", "통관"];
export const routes = [
  "진에게 종이 조달 위임",
  "두 색 잉크 맞추기",
  "제본기 자동 인쇄",
  "수출품 통관",
  "첫 취임 연설",
];
export const gridDistance = (a: number, b: number) =>
  Math.abs((a % 5) - (b % 5)) + Math.abs(Math.floor(a / 5) - Math.floor(b / 5));
export function order(s: Career) {
  const seed = s.year + (s.round - 1) * 3;
  const positions = [0, 2, 4, 14, 12, 10];
  const pick = (i: number) => positions[(seed * 5 + i) % 6];
  const stations = [pick(0), pick(1), pick(3), 5, pick(2), pick(4), 9, pick(5)];
  const count = [s.finishes > 0 ? 4 : 3, 4, 6, 7, 8, 8][s.rank];
  const ink = 4 + (seed % 2);
  const recipe = [
    0,
    ...(s.rank >= 2 ? [ink] : []),
    1,
    ...(s.rank >= 3 ? [6] : []),
    ...(s.rank >= 4 ? [7] : []),
    2,
  ];
  const target = recipe[s.work.step] ?? -1;
  const stationsUsed = stations.slice(0, count);
  const shortest = (tasks: number[]) =>
    tasks.reduce((total, task, i) => total + gridDistance(i ? stations[tasks[i - 1]] : 7, stations[task]), 0);
  const direct = recipe.slice();
  if (s.rank >= 3) direct.splice(direct.indexOf(1), 1);
  const limit =
    Math.min(shortest(direct), count > 3 ? shortest([3, ...direct.slice(1)]) : Infinity) +
    2 +
    Number(s.finishes >= 2) +
    (s.turn?.plan === 1 ? 2 : 0);
  const title = ["모눈 수첩", "입학 카드", "비밀 일기장", "필사 노트", "소풍 초대장", "기차 여행 지도"][
    seed % 6
  ];
  return { stations: stationsUsed, recipe, target, limit, title };
}
export function perfect(s: Career) {
  return s.work.errors === 0 && s.work.steps <= order(s).limit;
}

// Purple desks replace one specific operation. None occupies the starting
// square, an ordinary desk, or either of the helper stations.
export function workEvent(s: Career, ticket = order(s)) {
  const index = s.cards.at(-1);
  if (index === undefined || done(s) || (s.turn && !s.turn.started)) return null;
  const card = events[index];
  const cell = [1, 3, 6, 8, 11, 13][(index + s.year + s.round) % 6];
  const open = ticket.target === card.station;
  const passed = s.work.step > ticket.recipe.indexOf(card.station);
  return { card, cell, open, passed };
}

// Distinguish intentional use of a temporary desk from walking across the
// same tile in a saved route from before event cards existed.
export function walkAction(s: Career, cell: number) {
  const event = workEvent(s);
  return (event?.open && event.cell === cell ? 400 : 100) + cell;
}
// The star can become unreachable before the meter runs out. Include both shortcuts.
export function deliveryForecast(s: Career) {
  const ticket = order(s);
  const { recipe, stations, limit } = ticket;
  const event = workEvent(s, ticket);
  let costs = new Map([[s.work.cell, 0]]);
  for (const id of recipe.slice(s.work.step)) {
    const cells = [stations[id]];
    if (id === 0 && stations[3] !== undefined) cells.push(stations[3]);
    if (id === event?.card.station) cells.push(event.cell);
    // At a bindery the printer may be skipped entirely.
    const next = id === 1 && s.rank >= 3 ? new Map(costs) : new Map<number, number>();
    for (const cell of cells) {
      next.set(cell, Math.min(...Array.from(costs, ([from, cost]) => cost + gridDistance(from, cell))));
    }
    costs = next;
  }
  const needed = Math.min(...costs.values());
  const left = limit - s.work.steps;
  const rush = urgent(s);
  const bonusPossible =
    s.work.errors === 0 && (rush.mode === 1 ? needed < left : rush.success || s.work.step === 0);
  return { needed, left, canStar: !s.work.errors && needed <= left, bonusPossible };
}
export function urgent(s: Career) {
  const kind = (s.year + s.round + s.finishes - 1) % 3;
  const eligible = s.rank > 0 || s.finishes > 0;
  const mode = kind === 2 && !eligible ? 0 : kind;
  const { limit } = order(s);
  const label = ["직접 종이 챙기고 실수 없이 납품", limit - 1 + "칸 안에 배달", "진과 함께 완성"][mode];
  const success = s.work.errors === 0 && [!s.work.helper, s.work.steps < limit, s.work.helper][mode];
  return { label, success, mode };
}
export function fee(s: Career) {
  const extra = s.work.special ? (workEvent(s)?.card.bonus ?? 0) : 0;
  return (
    (perfect(s) ? 120 : 40) * (s.rank + 1) +
    (s.work.helper ? 30 : 0) +
    (urgent(s).success ? 80 : 0) +
    extra -
    cartRent(s)
  );
}
export function cartRent(s: Career) {
  return s.turn?.plan === 1 ? 20 : 0;
}

export function annualReport(s: Career) {
  return s.turn?.pending === undefined ? null : annual(s, s.turn.pending);
}

function advance(s: Career, action: number): Career {
  if (done(s) || !Number.isInteger(action)) return s;
  if (s.turn?.pending !== undefined) return action === confirm ? annualReport(s)! : s;
  if (action === prepare || action === prepare + 1) {
    if (s.turn || s.work.steps) return s;
    return { ...s, turn: { plan: action === prepare ? 0 : 1, started: false } };
  }
  if (s.turn && !s.turn.started) {
    if (action !== dispatch) return s;
    return {
      ...s,
      turn: { ...s.turn, started: true },
      cards: drawCard(s.cards, s.round, s.finishes, s.previousTask ?? 0, !!s.turn.plan),
    };
  }
  if (action >= review) {
    const choice = action - review;
    if (order(s).target !== -1 || annual(s, choice) === s) return s;
    return { ...s, turn: { plan: s.turn?.plan ?? 0, started: true, pending: choice } };
  }
  // Old books store the immediate annual decision. New books require confirmation.
  if (s.turn && action < 100) return s;
  if (action >= 201 && action <= 209) {
    const job = pressJob(s);
    if (!job || job.complete) return s;
    const mark = action - 200;
    const correct = job.points[s.work.marks] === mark;
    if (!correct && s.work.misprint) return s;
    const marks = s.work.marks + Number(correct);
    const complete = marks === job.points.length;
    return {
      ...s,
      work: { ...s.work, marks, misprint: !correct },
      plates: complete ? [...s.plates, job.id] : s.plates,
    };
  }
  const { stations, target } = order(s);
  if (target === -1) return annual(s, action);
  const temporary = action >= 400;
  const cell = action - (temporary ? 400 : 100);
  const work = s.work;
  if (cell < 0 || cell >= 15 || cell === work.cell) return s;
  const id = stations.indexOf(cell);
  const next = { ...work, cell, steps: work.steps + gridDistance(work.cell, cell), note: "" };
  if (temporary) {
    const event = workEvent(s);
    if (!event?.open || event.cell !== cell) return s;
    next.step++;
    next.special = true;
    next.note = event.card.label + " 완료 · 특별 수당 +" + event.card.bonus + "만";
  } else if (id === target) {
    next.step++;
    next.note = [
      "사각사각, 종이를 챙겼어요.",
      "철컥! 인쇄 끝.",
      "배달 성공!",
      "",
      "빨강 잉크를 채웠어요.",
      "파랑 잉크를 채웠어요.",
      "실로 단단히 묶었어요.",
      "통관 도장, 쾅!",
    ][id];
  } else if (id === 3 && target === 0) {
    next.step++;
    next.helper = true;
    next.note = "진이 종이를 날라 줬어요. 협업 수당 +30만!";
  } else if (id === 6 && target === 1) {
    next.step += 2;
    next.note = "봉 기사가 인쇄와 제본을 한 번에 끝냈어요!";
  } else if (id >= 0) {
    next.errors++;
    next.note =
      (id === 2 ? "빈손으로 배달할 수 없어요." : "여긴 다음에 들러요.") +
      " 먼저 " +
      stationNames[target] +
      "!";
  }
  return { ...s, work: next };
}
