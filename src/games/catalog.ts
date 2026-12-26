export const games = [
  {
    slug: "bungeoppang",
    title: "막차 붕어빵",
    genre: "타이쿤",
    lead: "새벽 도매가를 보고 간판값을 정해요. 줄 선 손님을 챙겨 나흘간의 겨울장에서 우승하세요.",
    calc: "/games/bungeoppang?mode=profit",
    label: "순이익 계산기",
    art: "bun",
  },
  {
    slug: "career",
    title: "신입사원부터 사장까지",
    genre: "커리어",
    lead: "사무실을 누비며 인쇄 주문을 완성해요. 동료와 일손을 나눠 내 브랜드를 키워요.",
    calc: "/salary",
    label: "연봉 실수령액",
    art: "career",
  },
  {
    slug: "home",
    title: "내 집 마련 시뮬레이터",
    genre: "생활",
    lead: "가구를 옮기고 집을 고쳐요. 이웃과 함께 살고 싶은 동네를 가꿔요.",
    calc: "/mortgage",
    label: "주택담보대출",
    art: "home",
  },
  {
    slug: "dealer",
    title: "중고차 딜러 키우기",
    genre: "타이쿤",
    lead: "핸들을 잡고 시운전부터 주차까지. 실력으로 차의 가치를 끌어올려요.",
    calc: "/car-installment",
    label: "자동차 할부",
    art: "dealer",
  },
  {
    slug: "chicken",
    title: "퇴사 후 치킨집 창업",
    genre: "타이쿤",
    lead: "노릇하게 튀겨 양념을 묻히고 손님에게 건네요. 동네 맛집에서 직영점까지!",
    calc: "/retirement",
    label: "퇴직금 계산기",
    art: "chicken",
  },
  {
    slug: "love",
    title: "영사실의 여름",
    genre: "연애",
    lead: "독립영화제에서 만난 세 사람. 눈을 맞추고 셔터를 눌러 둘만의 필름을 남겨요.",
    calc: "/mbti-compatibility",
    label: "MBTI 궁합",
    art: "love",
  },
  {
    slug: "life",
    title: "대한민국 인생 시뮬레이터",
    genre: "인생",
    lead: "골목을 걸으며 인연을 찾아요. 어릴 적 배달부터 어른이 된 뒤의 약속까지.",
    calc: "/life-remaining",
    label: "나이·기대수명",
    art: "life",
  },
] as const;
export type Entry = (typeof games)[number];
export type Slug = Entry["slug"];
export type PlayEvents = { onStart: () => void; onFinish: (score: number) => void };

export const recentKey = "dgy:recent-game:v1";
