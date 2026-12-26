import type { RoundEvent } from "../RoundCard";
import type { State } from "./engine";

const situations = [
  {
    effect: "alley",
    stage: 0,
    title: "골목 안 반찬 배달",
    story: "상인회에서 차 한 대를 같이 사요. 배송 골목이 좁아 경차만 들어가요.",
    rule: "경차는 시세보다 20만 원까지 더 받아도 상인회가 구매 후보에 들어와요.",
  },
  {
    effect: "family",
    stage: 0,
    title: "부모님 모실 차",
    story: "지호가 부모님과 여행을 떠나요. 짐칸보다 뒷좌석 승차감이 중요하대요.",
    rule: "결함 없는 세단이면 시세보다 40만 원 높아도 구매 후보가 한 명 늘어요. 수리한 차도 괜찮아요.",
  },
  {
    effect: "report",
    stage: 0,
    title: "매입 전 진단서",
    story: "건너편 매매상 민규가 입고 전 점검 기록이 있는 차를 골라 매장에 올려 준대요.",
    rule: "매입 전에 진단한 차는 도매가가 52만 원 올라요. 진단기도 인정해요.",
  },
  {
    effect: "detour",
    stage: 0,
    title: "부두 차선 도색",
    story: "도로팀이 작업 구간을 바꿨어요. 시승 안내원 유진이 반대편에 고깔을 세웠어요.",
    rule: "시승길 좌우가 바뀌어요. 한 번도 닿지 않으면 시세에 22만 원이 더 붙어요.",
  },
  {
    effect: "referral",
    stage: 0,
    title: "소리의 원인을 찾아서",
    story: "시승 손님이 전에 산 차에서 잡소리로 고생했대요. 이번엔 원인을 직접 보고 싶대요.",
    rule: "불편한 부위를 맞히면 한도 내 협상 성공률이 최대 20%p 올라요. 한도를 넘으면 가격표로 팔아 보세요.",
  },
  {
    effect: "photo",
    stage: 0,
    title: "중고차 촬영일",
    story: "사진사 해진이 홍보용 차량을 기다려요. 전시장에 바로 세울 수 있어야 한대요.",
    rule: "점검 뒤 직접 손질을 한 건이라도 성공하면 촬영료 24만 원을 시세에 보태요.",
  },
  {
    effect: "overflow",
    stage: 0,
    title: "인기 차종 입고 지연",
    story: "예약 차량이 항구에 묶였어요. 상담사 나현이 다른 차종을 소개할 매장을 찾아요.",
    rule: "인기 차종 외의 차를 가격표나 협상으로 팔면 소개비 38만 원을 더 받아요.",
  },
  {
    effect: "glass",
    stage: 0,
    title: "송홧가루 날리는 날",
    story: "유진이 차창에 쌓인 노란 가루를 가리켜요. “계약 전에 유리부터 닦죠.”",
    rule: "첫 손질은 앞유리예요. 손질에 모두 성공하면 시세보다 20만 원 높아도 구매 후보가 한 명 늘어요.",
  },
  {
    effect: "repair",
    stage: 0,
    title: "정비소 빈자리",
    story: "정비사 건우의 오후 예약이 비었어요. 미리 불량 부위를 알면 부품을 같이 주문할 수 있어요.",
    rule: "매입 전에 진단한 차는 수리비 20만 원을 아껴요. 결함이 없으면 수리할 필요가 없어요.",
  },
  {
    effect: "flowers",
    stage: 1,
    title: "화원 배송차 모집",
    story: "꽃집 연합의 행사 주문이 밀렸어요. 수빈이 큰 화분을 실을 차를 찾아요.",
    rule: "승합차를 접촉 없이 시승하면 배송팀이 45만 원을 더 줘요. 다른 매입처와 비교하세요.",
  },
  {
    effect: "courier",
    stage: 1,
    title: "서류 퀵서비스 계약",
    story: "법원 앞 인쇄소가 가벼운 서류만 나를 차를 찾고 있어요. 연료비를 줄이고 싶대요.",
    rule: "경차를 배송팀에 넘기면 76만 원 더 받아요. 다른 차는 기존 배송가 그대로예요.",
  },
  {
    effect: "show",
    stage: 2,
    title: "우리 집 첫 차 전시",
    story: "수집가 온이 가족 여행 사진전을 열어요. 전시할 세단 한 자리가 비었대요.",
    rule: "결함 없는 세단은 주행거리가 길어도 수집가가 사요. 5만 km 이하면 30만 원도 더 받아요.",
  },
] as const;

type DealerEvent = RoundEvent & { effect: (typeof situations)[number]["effect"]; stage: number };
export const events: DealerEvent[] = situations.map((card) => ({ ...card, id: "dealer-" + card.effect }));

export function auctionEvent(s: State, level: number) {
  const last = s.log.at(-1);
  if (s.phase !== "sale" && (s.phase !== "auction" || s.called === undefined)) return;
  const deck = events.filter(
    (card) => card.stage <= level && !s.log.some((day) => day.incident?.id === card.id),
  );
  const draw =
    s.seed + (s.tours ?? 0) * 5 + s.log.length * 7 + (last ? last.check + last.overhaul + last.gross : 0);
  return deck[draw % deck.length];
}
