import type { RoundEvent } from "../RoundCard";
import type { State } from "./engine";

const situations = [
  {
    effect: "matinee",
    stage: 0,
    title: "영화표에 남은 용돈",
    story: "동네 극장 조조 할인이 끝났어요. 학생 셋이 남은 용돈으로 저녁값을 맞춰 봐요.",
    rule: "할인가를 걸면 학생 셋이 더 와요. 준비한 수량과 비교해 가격을 정하세요.",
  },
  {
    effect: "rain",
    stage: 0,
    title: "장대비에 바뀐 약속",
    story: "빗줄기가 굵어져 세 사람이 매장 대신 모임 대표에게 포장을 부탁했어요.",
    rule: "매장 예상 손님은 세 명 줄고 단체 주문은 최대 세 마리 늘어요. 단체 몫부터 셀지 고르세요.",
  },
  {
    effect: "relay",
    stage: 0,
    title: "야간조 교대 시간",
    story: "인수인계가 짧아졌어요. 조장 은영이 시계를 보며 첫 상자를 기다려요.",
    rule: "첫 상자를 잘못 건네면 한 명이 더 돌아가요. 최대 세 명이고 솔이 한 명을 붙잡아 줘요.",
  },
  {
    effect: "sample",
    stage: 0,
    title: "단체 예약 시식",
    story: "모임 총무가 첫 조각을 먹어 본 뒤 바삭하면 예산을 더 쓰겠대요.",
    rule: "첫 상자를 노릇하게 건지면 단체 제안이 마리당 2천 원 올라요. 매장과 비교하세요.",
  },
  {
    effect: "wrap",
    stage: 0,
    title: "긴 회의에 치킨무 두 봉",
    story: "모임이 두 방으로 나뉘었어요. 총무가 양쪽 끝 상자에 치킨무를 따로 넣어 달래요.",
    rule: "단체 포장의 첫 칸과 마지막 칸은 치킨무예요. 매장 손님만 받으면 포장을 건너뛰어요.",
  },
  {
    effect: "honey",
    stage: 0,
    title: "어린이 합창단 간식",
    story: "연습을 마친 아이들이 같은 꿀 소스를 고르기로 했어요. 모자 색은 제각각이에요.",
    rule: "매장 소스 주문을 받으면 오늘은 전부 꿀이에요. 모자 순서를 맞춰 연속 팁을 노려요.",
  },
  {
    effect: "crumb",
    stage: 0,
    title: "제분소 공동 구매",
    story: "시장 상인회가 후라이드용 튀김가루를 한꺼번에 들여왔어요.",
    rule: "후라이드로 튀기면 마리당 재료비 1천 원을 돌려받아요. 다른 맛을 유지해도 돼요.",
  },
  {
    effect: "fair",
    stage: 0,
    title: "동네 맛집 지도",
    story: "도서관에서 만든 맛집 지도에 오늘의 인기 메뉴와 가격대가 같이 실렸어요.",
    rule: "인기 메뉴를 가운데 가격 이하로 팔면 예상 손님이 두 명 늘어요. 가장 비싼 가격엔 늘지 않아요.",
  },
  {
    effect: "rally",
    stage: 0,
    title: "모임에 합류한 가족",
    story: "인솔자 희수가 두 가족을 더 데려온대요. 회비 안에서 넉넉하게 주문하고 싶대요.",
    rule: "기본가나 할인가로 팔면 단체 요청이 최대 네 마리 늘어요. 매장 몫도 살펴요.",
  },
  {
    effect: "spicy",
    stage: 1,
    title: "댄스팀의 매운맛 도전",
    story: "연습실에서 매운 양념을 먹어 보는 영상이 유행해요. 네 사람이 직접 가게에 오겠대요.",
    rule: "매콤 양념을 준비하면 예상 손님이 네 명 늘어요. 다른 메뉴엔 평소대로 와요.",
  },
  {
    effect: "variety",
    stage: 1,
    title: "어제 먹은 맛 말고요",
    story: "모임 총무가 지난번에 잘 팔렸던 메뉴 대신 색다른 한 끼를 부탁해요.",
    rule: "어제와 다른 메뉴로 튀기면 단체 제안이 마리당 3천 원 올라요.",
  },
  {
    effect: "train",
    stage: 2,
    title: "막차 승객의 부탁",
    story: "승무원 재이가 옆자리 손님을 생각해 열차에 들고 탈 상자에는 마늘을 빼 달래요.",
    rule: "마늘 바삭은 매장 예상 손님이 세 명 줄어요. 양념이나 후라이드로 바꾸면 단체가 두 마리를 더 찾아요.",
  },
] as const;

type ChickenEvent = RoundEvent & { effect: (typeof situations)[number]["effect"]; stage: number };
export const events: ChickenEvent[] = situations.map((card) => ({ ...card, id: "chicken-" + card.effect }));

export function kitchenEvent(s: State, level: number) {
  const last = s.log.at(-1);
  if (s.phase !== "sale" || !(s.kitchen || s.handoff)) return;
  if (s.aid)
    return {
      ...events.find((e) => e.effect === "relay")!,
      id: "chicken-help",
      title: "옆집 야간조 교대",
      story: "일을 마친 은영 씨가 동료 네 명의 간식을 찾으러 왔어요. 교대 전에 나눠 줘야 해요.",
      rule: "노릇하게 튀기면 네 마리 팁 4천 원, 첫 전달까지 실수가 없으면 5천 원을 더 받아요.",
    };
  const deck = events.filter(
    (card) =>
      card.stage <= level &&
      (card.effect !== "variety" || (last?.sold ?? 0) > 0) &&
      !s.log.some((day) => day.incident?.id === card.id),
  );
  // Under 24 total sales the player may still have only the first recipe
  // on night ten. A takeaway group can order the original fried chicken too.
  if (!deck.length)
    return {
      ...events.find((card) => card.effect === "train")!,
      story: "막차에 오르기 전 시장에 들른 승객들이 나눠 먹을 치킨을 주문했어요. 마늘은 빼 달래요.",
      rule: "후라이드 단체 주문이 최대 두 마리 늘어요. 남은 수량을 보고 매장과 단체 중 먼저 챙길 쪽을 골라요.",
    };
  const draw =
    s.seed + (s.tours ?? 0) * 5 + s.log.length * 7 + (last ? last.sold + 3 * last.extra + last.waste : 0);
  return deck[draw % deck.length];
}
