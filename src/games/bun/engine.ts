export const stops = [
  {
    name: "학교 앞 리어카",
    guest: 4,
    goal: 4000,
    open: "슈크림 출시 · 보온 덮개",
    story: "종례 종이 울리면 나래가 교문에서 달려와요. 동생 몫까지 팥으로 두 봉지.",
  },
  {
    name: "시장 골목 포장마차",
    guest: 5,
    goal: 12500,
    open: "고구마 출시 · 네 번째 틀",
    story: "장은 끝났지만 골목의 홍등은 이제 불을 밝혀요. 첫 슈크림을 기다리는 건 누구일까요?",
  },
  {
    name: "기차역 푸드트럭",
    guest: 6,
    goal: 24000,
    open: "치즈 출시 · 자동 뒤집개",
    story: "퇴근 열차가 들어와요. 진우는 고구마 한 봉지 들고 별을 보러 간대요.",
  },
  {
    name: "강변 붕어빵 본점",
    guest: 7,
    goal: 0,
    open: "별 다섯 개 단골 도장",
    story: "강변 공연이 끝나면 소라와 단골들이 모여요. 다섯 팀 주문을 채우면 야시장이 열려요.",
  },
] as const;
export const menus = [
  { name: "팥", cost: 300, extra: 0 },
  { name: "슈크림", cost: 400, extra: 250 },
  { name: "고구마", cost: 450, extra: 350 },
  { name: "치즈", cost: 550, extra: 550 },
] as const;
export const prices = [800, 1000, 1200];
export const guests = ["나래", "진우", "소라", "보리"];
export const weather = ["첫눈", "학교 축제", "찬바람", "겨울 야시장"];
export const upgrades = [
  { name: "구리 화구", price: 2200, info: "양면 굽는 시간 25% 단축", level: 0 },
  { name: "보온 덮개", price: 3300, info: "익은 뒤 1.5초 더 보관", level: 1 },
  { name: "네 번째 틀", price: 4800, info: "한 번에 4마리 굽기", level: 2 },
  { name: "자동 뒤집개", price: 6200, info: "앞면이 익으면 자동으로 뒤집기", level: 3 },
];
export type Shop = {
  level: number;
  day: number;
  cash: number;
  tools: number[];
  best: number;
  total: number;
  stamp: boolean;
  star: boolean;
  regulars: number[];
  memories: number[];
};
export const initial = (): Shop => ({
  level: 0,
  day: 1,
  cash: 0,
  tools: [],
  best: 0,
  total: 0,
  stamp: false,
  star: false,
  regulars: [0, 0, 0, 0],
  memories: [0, 0, 0, 0],
});
export function validShop(s: Shop) {
  const ok = (n: number) => Number.isSafeInteger(n) && n >= 0;
  return (
    !!s &&
    [s.day, s.level, s.best, s.total, s.cash].every(ok) &&
    s.day > 0 &&
    s.level < 4 &&
    typeof s.star === "boolean" &&
    (!s.star || s.stamp) &&
    (!s.stamp || s.level === 3) &&
    typeof s.stamp === "boolean" &&
    Array.isArray(s.tools) &&
    s.tools.every((n) => ok(n) && n < 4 && upgrades[n].level <= s.level) &&
    Array.isArray(s.regulars) &&
    s.regulars.length === 4 &&
    s.regulars.every(ok) &&
    Array.isArray(s.memories) &&
    s.memories.length === 4 &&
    s.memories.every((n) => ok(n) && n <= 3)
  );
}
export function buy(shop: Shop, index: number): Shop {
  if (index === -1) {
    const price = stops[shop.level].goal;
    return !price || price > shop.cash ? shop : { ...shop, level: shop.level + 1, cash: shop.cash - price };
  }
  const item = upgrades[index];
  return !item || item.price > shop.cash || shop.level < item.level || shop.tools.includes(index)
    ? shop
    : { ...shop, cash: shop.cash - item.price, tools: [...shop.tools, index] };
}
export type Order = { who: number; menu: number; count: number };
export const ordersFor = (s: Shop, tier: number): Order[] =>
  Array.from({ length: stops[s.level].guest }, (_, i) => {
    const day = s.day - 1;
    const menu = s.level === 0 ? 0 : (day + i + s.level) % (s.level + 1);
    const base = [2, 3, 2, 4, 3, 4, 4][i];
    return {
      who: (i + day) % 4,
      menu,
      count: Math.max(
        1,
        base +
          1 -
          tier +
          +((day % 4 === 1 || day % 4 === 3) && i % 2 === 0) +
          +(i > 0 && (day * 3 + i) % 5 === 0),
      ),
    };
  });
export type Cake = { menu: number; start: number; back: boolean };
export type Phase = "empty" | "front" | "flip" | "back" | "ready" | "burn";
export type Shift = {
  shop: Shop;
  tier: number;
  festival: boolean;
  orders: Order[];
  slot: (Cake | null)[];
  elapsed: number;
  period: number;
  selected: number;
  served: number[];
  made: number;
  sold: number;
  cost: number;
  gross: number;
  tips: number;
  gifts: number[];
  hint: string;
  until: number;
  closed: boolean;
  burns: number;
  late: number;
  perfect: number;
};
export const sum = (items: number[]) => items.reduce((a, b) => a + b, 0);
export const price = (tier: number, menu: number) => prices[tier] + menus[menu].extra;
export function shift(shop: Shop, tier: number, festival = false): Shift {
  const orders = ordersFor(shop, tier);
  return {
    shop,
    tier,
    festival: shop.stamp && festival,
    orders,
    slot: Array(shop.tools.includes(2) ? 4 : 3).fill(null),
    elapsed: 0,
    period: 5200,
    gifts: orders.map(() => -1),
    selected: orders[0].menu,
    served: orders.map(() => 0),
    made: 0,
    sold: 0,
    cost: 0,
    gross: 0,
    tips: 0,
    hint: "",
    until: 0,
    closed: false,
    burns: 0,
    late: 0,
    perfect: 0,
  };
}
export const indexOfGuest = (s: Shift) => Math.min(s.orders.length - 1, Math.floor(s.elapsed / s.period));
export const duration = (s: Shift) => s.orders.length * s.period;
export const need = (s: Shift, i = indexOfGuest(s)) => s.orders[i].count - s.served[i];
export const net = (s: Shift) => s.gross + s.tips - s.cost;
export function phase(s: Shift, i: number): { name: Phase; fill: number } {
  const cake = s.slot[i];
  if (!cake) return { name: "empty", fill: 0 };
  const cook = s.shop.tools.includes(0) ? 690 : 920;
  const age = s.elapsed - cake.start;
  const out = s.shop.tools.includes(1) ? 3450 : 1950;
  if (age < cook) return { name: cake.back ? "back" : "front", fill: age / cook };
  if (age >= cook + out) return { name: "burn", fill: 0 };
  return { name: cake.back ? "ready" : "flip", fill: 1 - (age - cook) / out };
}
function say(s: Shift, message: string) {
  s.hint = message;
  s.until = s.elapsed + 850;
}
export function tick(s: Shift, delta: number) {
  if (s.closed) return;
  const was = indexOfGuest(s);
  s.elapsed = Math.min(duration(s), s.elapsed + Math.max(0, delta));
  if (indexOfGuest(s) !== was) {
    if (!s.festival) s.selected = s.orders[indexOfGuest(s)].menu;
    s.until = 0;
  }
  if (s.shop.tools.includes(3)) {
    const speed = s.shop.tools.includes(0) ? 690 : 920;
    for (const c of s.slot)
      if (c && !c.back && s.elapsed >= c.start + speed) {
        c.start += speed;
        c.back = true;
      }
  }
  s.closed = s.elapsed >= duration(s);
}
export function tap(s: Shift, i: number) {
  if (s.closed || i < 0 || i >= s.slot.length) return;
  const step = phase(s, i);
  const buyer = indexOfGuest(s),
    order = s.orders[buyer];
  const cake = s.slot[i];
  if (!cake) {
    s.slot[i] = { menu: s.selected, start: s.elapsed, back: false };
    s.cost += menus[s.selected].cost;
    s.made++;
    s.until = 0;
    return "pour";
  }
  if (step.name === "burn") {
    s.slot[i] = null;
    s.burns++;
    say(s, "탄 빵을 치웠어요");
    return "miss";
  }
  if (step.name === "flip") {
    cake.back = true;
    cake.start = s.elapsed;
    s.until = 0;
    return "flip";
  }
  if (step.name !== "ready") {
    say(s, "색이 바뀔 때까지 기다려요");
    return;
  }
  if (!need(s) || cake.menu !== order.menu) {
    if (s.orders[buyer + 1]?.menu === cake.menu && need(s) === 0) {
      say(s, "다음 손님 몫으로 남겨둘게요");
      return;
    }
    s.slot[i] = null;
    s.late++;
    s.gross += 200;
    say(s, "주문 밖의 빵은 200원에 팔았어요");
    return "discount";
  }
  const pay = price(s.tier, cake.menu);
  s.slot[i] = null;
  s.gross += pay;
  s.sold++;
  s.served[buyer]++;
  let tip = 0;
  if (need(s) === 0) {
    tip = 200 + Math.min(300, s.shop.regulars[order.who] * 50);
    s.perfect++;
    if (!s.festival && s.orders[buyer + 1]) s.selected = s.orders[buyer + 1].menu;
  }
  s.tips += tip;
  say(s, tip ? "주문 완료! 단골 팁 +" + tip + "원" : "따끈한 한 마리 +" + pay + "원");
  return "sale";
}
// Optional requests while the next customer is still on the way.
export const wishes = [
  [
    [
      "동생 선물 포장할래요!",
      "리본",
      "물티슈",
      "동생이 좋아하겠다!",
      "나래가 첫 리본으로 머리를 묶은 동생의 사진을 두고 갔다.",
    ],
    [
      "눈사람이 추워요",
      "목도리",
      "우산",
      "동생이랑 묶어 줄게요!",
      "학교 앞 눈사람에게 목도리가 생겼다. 단추는 팥알 두 개.",
    ],
    [
      "눈사람이 녹아요…",
      "기념사진",
      "핫팩",
      "봄에도 볼 수 있어!",
      "나래의 앨범 첫 장. 목도리를 두른 눈사람 옆에서 리본을 맨 동생이 웃고 있다.",
    ],
  ],
  [
    ["책장 접기 싫어요…", "책갈피", "리본", "이제 안 접어도 돼!", "진우가 책갈피 뒷면에 작은 달을 그렸다."],
    [
      "별을 보고 싶어요",
      "망원경",
      "손거울",
      "저기 북극성이요!",
      "진우가 지붕 위 별자리에 붕어라는 이름을 붙였다.",
    ],
    [
      "별을 그리려는데…",
      "연필",
      "책갈피",
      "여기, 사장님 별!",
      "진우의 손그림 별자리가 밤마다 가게를 지켜 준다.",
    ],
  ],
  [
    ["손이 꽁꽁 얼었어", "핫팩", "부채", "기타 칠 수 있겠다!", "소라의 기타 소리가 언 손을 녹여 준 저녁."],
    [
      "공연 포스터 붙일게",
      "테이프",
      "핫팩",
      "첫 공연, 꼭 와요!",
      "소라가 그린 공연 포스터에 우리 가게가 실렸다.",
    ],
    [
      "막곡을 골라 줘요",
      "겨울 골목",
      "무음",
      "첫 공연 때 부른 그 곡!",
      "첫 줄에서 들은 앙코르. 소라가 우리 골목을 노래했다.",
    ],
  ],
  [
    ["냐옹… 발이 젖었어", "수건", "방울", "고르릉…", "보리가 젖은 발로 수건에 꽃무늬를 남겼다."],
    [
      "잘 곳이 없다냥",
      "빈 상자",
      "실타래",
      "여기가 내 집!",
      "가게 한구석 빈 상자에 보리의 이름을 써 넣었다.",
    ],
    ["친구도 데려왔다냥", "큰 담요", "방울", "같이 자자냥!", "보리 옆에 아기 고양이가 하나 더 웅크렸다."],
  ],
] as const;
export function request(s: Shift, i = indexOfGuest(s)) {
  const who = s.orders[i].who;
  const chapter =
    s.shop.memories[who] + s.gifts.slice(0, i).filter((g, j) => g === 1 && s.orders[j].who === who).length;
  const [prompt, right, other, reply, story] = wishes[who][Math.min(chapter, 2)];
  const swap = (i + chapter + s.shop.day) % 2 === 0;
  return { prompt, right, options: swap ? [other, right] : [right, other], reply, story, chapter };
}
export function gift(s: Shift, choice: string) {
  const i = indexOfGuest(s),
    q = request(s, i);
  if (s.closed || need(s) || s.gifts[i] !== -1 || !q.options.some((o) => o === choice)) return;
  s.gifts[i] = +(choice === q.right);
  return choice === q.right;
}
export function settle(s: Shift): Shop {
  if (!s.closed) throw new Error("아직 마감 전입니다.");
  const p = s.shop;
  const regulars = p.regulars.slice();
  s.orders.forEach((o, i) => {
    if (need(s, i) === 0) regulars[o.who]++;
  });
  const memories = p.memories.slice();
  s.orders.forEach((o, i) => {
    if (s.gifts[i] === 1) memories[o.who] = Math.min(3, memories[o.who] + 1);
  });
  return {
    ...p,
    memories,
    day: p.day + 1,
    cash: Math.max(0, p.cash + net(s)),
    total: p.total + s.sold,
    best: Math.max(p.best, net(s)),
    regulars,
    star: p.star || (s.festival && s.perfect === s.orders.length && !s.late && s.made === s.sold),
    stamp: p.stamp || (p.level === 3 && s.perfect >= 5),
  };
}
export function goal(shop: Shop) {
  const next = stops[shop.level + 1],
    left = stops[shop.level].goal - shop.cash;
  if (!next) {
    if (!shop.stamp) return "하루 5팀 완판으로 단골 명점 되기";
    if (!shop.star) return "별빛 야시장 · 할인과 폐기 없이 7팀 완판";
    if (sum(shop.memories) < 12) return "단골의 사연 모으기 · " + sum(shop.memories) + "/12";
    return "겨울 이야기 완성 · 하루 최고 순익에 도전";
  }
  return next.name + "까지 " + (left <= 0 ? "이전 가능" : left.toLocaleString("ko-KR") + "원");
}
