import type { RoundEvent } from "../RoundCard";
import type { LifeSave } from "./journey";

export type CrossingEvent = RoundEvent & {
  service: "letter" | "pickup" | "relay";
  side: number;
  used: string;
  usual: string;
};

const rules = {
  letter: "★ 창구에서 편지를 받거나 금빛 길 건너 분홍 봉투를 직접 찾아요.",
  pickup: "★ 수령처로 빈손으로 가거나 노란 상자를 챙겨 금빛 길로 가요.",
  relay: "노란 상자를 들고 ★ 배달처에 맡기거나 금빛 길 건너 친구에게 직접 전해요.",
};

function passage(
  id: string,
  title: string,
  story: string,
  service: CrossingEvent["service"],
  side: number,
  used: string,
  usual: string,
): CrossingEvent {
  return { id: "life-" + id, title, story, service, rule: rules[service], side, used, usual };
}

// No parcel is required at school or at the last stop. Later stations have a collection or delivery desk.
export const events: CrossingEvent[] = [
  passage(
    "photo",
    "오래된 사진관의 이전",
    "사진관 주인이 이삿짐에서 내 이름이 적힌 사진 봉투를 찾았다. 가족이 맡긴 쪽지도 들어 있단다.",
    "letter",
    2,
    "이전 접수처에서 봉투를 받았다. 사진 뒷면에도 가족의 글씨가 남아 있다.",
    "새 사진관 쪽으로 건넜다. 내 봉투는 가게 앞에 따로 빼 두셨다.",
  ),
  passage(
    "depot",
    "비 때문에 바뀐 우편 배달",
    "우편함에 빗물이 들어갔다. 집배원이 오늘은 관리실 창구와 건너편 보관함에서 우편을 나눠 준다.",
    "letter",
    6,
    "창구에서 마른 봉투를 건네받았다. 비닐까지 씌워 주셨다.",
    "비를 피해 건넜다. 우편함 대신 건너편 보관함에 편지를 두셨다.",
  ),
  passage(
    "reunion",
    "학교 개교 기념일",
    "동네 학교에서 예전 손편지를 전시했다. 담당 선생님이 내 편지를 돌려주려고 안내 데스크를 열었다.",
    "letter",
    4,
    "안내 선생님이 내 이름을 찾아 편지를 건넸다. 연필 자국이 그대로다.",
    "전시관 쪽으로 건넜다. 선생님이 게시판 옆에 내 봉투를 따로 두셨다.",
  ),

  passage(
    "parcel",
    "이사 날의 택배",
    "동생이 이사 준비로 정신없는 나 대신 택배를 받았다. 건너는 길목까지 가져다줄 수 있단다.",
    "pickup",
    4,
    "동생에게 상자를 받았다. 테이프 끝에 새집 주소도 적어 놨다.",
    "짐을 챙겨 직접 건넜다. 동생에게 먼저 들어가라고 전화를 걸었다.",
  ),
  passage(
    "bakery",
    "출근 전 빵집 들르기",
    "출근길에 주문한 간식을 찾아야 한다. 빵집 사장님이 출근 시간에 맞춰 다리 입구에 임시 수령대를 냈다.",
    "pickup",
    2,
    "수령대에서 상자를 안자 갓 구운 빵 냄새가 났다.",
    "본점에서 직접 챙겨 왔다. 덤으로 받은 식빵 끝을 한입 베어 물었다.",
  ),
  passage(
    "uniform",
    "세탁소의 단체 주문",
    "동료들이 맡긴 행사 조끼를 찾아야 한다. 세탁소 직원이 출근길 수령대에도 한 묶음을 가져다 뒀다.",
    "pickup",
    6,
    "수령대에서 조끼 상자를 받았다. 직원이 이름표 순서대로 정리해 줬다.",
    "가게에서 직접 확인한 조끼를 들고 건넜다. 빠진 이름은 없었다.",
  ),

  passage(
    "relay",
    "동네 운동회 봉사단",
    "친구가 운동장에 구급품을 부탁했다. 자원봉사자도 천막에서 필요한 물건을 받아 나르는 중이다.",
    "relay",
    3,
    "봉사단이 상자를 전했다. 친구에게서 반창고까지 잘 받았다고 연락이 왔다.",
    "구급품을 안고 운동장 쪽으로 건넜다.",
  ),
  passage(
    "trolley",
    "경비원의 수레",
    "아파트 경비원이 오늘은 친구네 동까지 수레를 끌고 간다. 내 상자도 실어 준단다.",
    "relay",
    5,
    "경비원에게 맡긴 상자를 친구가 받았다. 답장에 따끈한 차 사진도 따라왔다.",
    "수레를 먼저 보내고 상자를 직접 들고 건넜다.",
  ),
  passage(
    "bus",
    "모임 장소가 바뀐 날",
    "동창 모임 장소가 바뀌었다. 총무가 길목 안내소에 친구에게 전할 기념품을 가져다 놓았다.",
    "pickup",
    2,
    "안내소에서 기념품을 찾았다. 총무가 친구 이름을 써 뒀다.",
    "출발 전에 기념품을 챙겼다.",
  ),
  passage(
    "bike",
    "자전거 수리 날",
    "친구의 자전거 부품이 도착했다. 가게에서 직접 찾아도 되고 길목의 이동 수리소에서 받아도 된다.",
    "pickup",
    6,
    "이동 수리소에서 부품 상자를 받았다.",
    "자전거 가게에서 친구가 주문한 부품을 직접 확인했다.",
  ),
  passage(
    "library",
    "움직이는 도서관",
    "사서가 책 꾸러미 한 칸을 비워 줬다. 다음 방문지가 책을 기다리는 친구네 골목이다.",
    "relay",
    4,
    "책을 받은 친구가 표지 사진을 보내 왔다. 앞장에 끼워 둔 메모도 찾았단다.",
    "도서관 차를 먼저 보내고 친구에게 줄 책을 안고 건넜다.",
  ),
  passage(
    "market",
    "장날의 마지막 심부름",
    "친구가 부탁한 귤을 찾으러 나왔다. 과일 가게 주인이 가까운 공동 수령대에도 한 상자를 준비했다.",
    "pickup",
    7,
    "공동 수령대에서 친구 몫의 귤을 받았다.",
    "가게에서 귤을 직접 골라 담았다.",
  ),
];

const opening = passage(
  "school",
  "입학식 편지함",
  "담임 선생님이 첫 등굣길에 가족이 쓴 편지를 나눠 준다. 교문 옆 창구나 운동장 편지함에서 받을 수 있다.",
  "letter",
  5,
  "선생님이 봉투를 건넸다. 내 이름 옆에 작은 꽃이 그려져 있다.",
  "운동장을 향해 건넜다. 우리 반 편지는 분홍 편지함에 들어 있다.",
);

// The same seed and committed choices reproduce the incident even after a reload.
// A different departure ticket changes the order; replaying the same ticket keeps it.
export function crossingEvent(save: Pick<LifeSave, "history" | "seed">): CrossingEvent | undefined {
  if (save.history.length > events.length) return;
  if (!save.history.length) return opening;
  const pools = [events.slice(0, 3), events.slice(3, 6), events.slice(6)];
  let card: CrossingEvent | undefined;
  for (const [index, choice] of save.history.entries()) {
    const step = index + 1;
    const group = step <= 2 || step === 12 ? 0 : step <= 5 ? 1 : 2;
    const deck = pools[group];
    const key = save.seed + choice + save.history[0] * 3 + step;
    card = deck.splice(key % deck.length, 1)[0];
  }
  if (!card) return;
  const step = save.history.length;
  const relay = step >= 6 && step < 12 && card.service === "pickup";
  const rail = step >= 8 && step < 12;
  return {
    ...card,
    rule:
      card.rule +
      (relay ? " 받은 뒤 깃발로 가요." : "") +
      (rail ? " ★ 육교는 열차 신호와 상관없이 건너요." : ""),
  };
}

export function starLane(card: CrossingEvent, bridge: number, alternate: number) {
  const lanes = [2, 3, 4, 5, 6, 7, 1].filter((x) => x !== bridge && x !== alternate);
  return lanes.sort((a, b) => Math.abs(a - card.side) - Math.abs(b - card.side))[0];
}
