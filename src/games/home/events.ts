import type { RoundEvent } from "../RoundCard";

type HouseholdEvent = RoundEvent & {
  // Ranked using the actual vacant squares, even in a nearly full room.
  anchors: number[];
  activity: { title: string; cash: number; ease: number; reason: string };
  fallback: string;
};

export const events: HouseholdEvent[] = [
  {
    id: "home-windows",
    title: "창틀에 새 페인트",
    anchors: [12, 15],
    story: "관리인 봉 씨가 벗겨진 창틀을 칠해요. 붓이 닿는 쪽에 새 가구를 두지 말아 달래요.",
    rule: "빈자리 중 창 반대편에 가까운 곳을 골라요.",
    activity: {
      title: "봉 씨와 창틀 칠하기",
      cash: 15,
      ease: 1,
      reason: "봉 씨가 덧칠하는 법을 알려 줬어요. 일손을 보탠 값도 받았어요.",
    },
    fallback: "가구를 먼저 들이고 봉 씨가 다음에 와서 칠하기로 했어요.",
  },
  {
    id: "home-photo",
    title: "오후 햇살을 빌려요",
    anchors: [1, 2],
    story: "옆집 솔이가 중고 물건 사진을 찍으러 왔어요. 새 가구를 배경으로 쓰고 싶대요.",
    rule: "빈자리 중 창에 가까운 곳을 골라요.",
    activity: {
      title: "중고 물건 촬영회",
      cash: 25,
      ease: 1,
      reason: "솔이가 올린 사진을 보고 내 중고 자전거까지 사 갔어요.",
    },
    fallback: "집을 내 취향대로 꾸몄어요. 솔이는 사진을 옥상에서 찍었어요.",
  },
  {
    id: "home-hall",
    title: "옆집에 피아노가 와요",
    anchors: [0, 3],
    story: "옆집에 큰 피아노가 들어와요. 복도에 내놓을 짐을 현관 안에 잠깐 놓을 수 있냐고 해요.",
    rule: "빈자리 중 문 반대편에 가까운 곳을 골라요.",
    activity: {
      title: "이웃 이삿짐 맡기",
      cash: 0,
      ease: 4,
      reason: "짐을 찾으러 온 이웃이 저녁에 첫 곡을 들려줬어요.",
    },
    fallback: "새 가구부터 자리를 잡았어요. 짐은 관리실에서 맡았어요.",
  },
  {
    id: "home-reading",
    title: "도서관 휴관일",
    anchors: [4, 8],
    story: "동네 도서관이 서가를 옮겨요. 독서 모임 친구들이 우리 집에서 책을 읽어도 되냐고 해요.",
    rule: "빈자리 중 왼쪽 벽에 가까운 곳을 골라요.",
    activity: {
      title: "우리 집 작은 낭독회",
      cash: -12,
      ease: 5,
      reason: "찻잎과 과자를 차렸어요. 다들 좋아하는 한 줄씩 읽고 갔어요.",
    },
    fallback: "이웃들은 서가 정리가 끝난 뒤 도서관에서 만나기로 했어요.",
  },
  {
    id: "home-cable",
    title: "공유기 선을 바꾸는 날",
    anchors: [7, 11],
    story: "통신 기사가 왼쪽 벽을 따라 새 선을 빼요. 솔이도 이참에 집에서 영상 수업을 듣자고 해요.",
    rule: "빈자리 중 오른쪽 벽에 가까운 곳을 골라요.",
    activity: {
      title: "솔이와 온라인 수업",
      cash: -8,
      ease: 4,
      reason: "끊기던 화면이 선명해졌어요. 둘이 천천히 손뜨개를 배웠어요.",
    },
    fallback: "배치는 그대로 두고 선을 문 위로 돌렸어요. 수업은 다음에 들어요.",
  },
  {
    id: "home-table",
    title: "반찬통이 모이는 저녁",
    anchors: [0, 3, 12, 15],
    story: "이웃들이 남는 반찬을 가져온대요. 반찬통을 늘어놓을 자리가 필요해요.",
    rule: "빈자리 중 구석에 가까운 곳을 골라요.",
    activity: {
      title: "반찬 나눠 담기",
      cash: 6,
      ease: 3,
      reason: "반찬통마다 이름을 붙여 돌렸어요. 장을 한 번 덜 봤어요.",
    },
    fallback: "가운데가 비좁아 반찬은 각자 문 앞에서 주고받았어요.",
  },
  {
    id: "home-family",
    title: "오랜만에 온 조카",
    anchors: [5, 6],
    story: "조카가 모형 집을 조립해 달래요. 설명서를 둘이 볼 수 있게 가운데 가구를 기준으로 자리를 잡아요.",
    rule: "빈자리 중 방 가운데에 가까운 곳을 골라요.",
    activity: {
      title: "조카와 모형 집 조립",
      cash: -6,
      ease: 4,
      reason: "풀과 색지를 사 와 지붕을 얹었어요. 조카가 우리 집이라고 적었어요.",
    },
    fallback: "조카가 가구 놓는 걸 구경하고 모형은 가져가서 마저 만들었어요.",
  },
  {
    id: "home-box",
    title: "과일 공동 구매",
    anchors: [13, 14],
    story: "동네 과일 가게가 주말마다 과일 상자를 나눠 줄 사람을 구해요. 우리 동을 맡아 달래요.",
    rule: "빈자리 중 현관에 가까운 곳을 골라요.",
    activity: {
      title: "주말 과일 상자 나누기",
      cash: 85,
      ease: 0,
      reason: "주말마다 과일 상자를 나눴어요. 가게에서 석 달 치 수당을 받았어요.",
    },
    fallback: "가구는 내가 고른 곳에 뒀어요. 과일은 각자 가게에서 찾아가요.",
  },
  {
    id: "home-curtain",
    title: "옆집 작가의 밤샘 마감",
    anchors: [2, 3],
    story: "작가가 창에 비치는 불빛 때문에 잠들기 어렵대요. 오른쪽 창 앞에 가림막을 함께 달기로 했어요.",
    rule: "빈자리 중 오른쪽 창에 가까운 곳을 골라요.",
    activity: {
      title: "가림막 천 고르기",
      cash: -15,
      ease: 5,
      reason: "빛을 부드럽게 가리는 천을 골랐어요. 창 너머 작가가 고개를 끄덕였어요.",
    },
    fallback: "가구는 다른 곳에 놓았어요. 작가는 일단 기존 커튼을 닫았어요.",
  },
  {
    id: "home-cat",
    title: "고양이의 낮잠 자리",
    anchors: [0, 1],
    story: "동네 고양이가 빈 상자에서 잠들었어요. 솔이가 햇볕 드는 왼쪽 창 가까이 숨을 곳을 만들자고 해요.",
    rule: "빈자리 중 왼쪽 창에 가까운 곳을 골라요.",
    activity: {
      title: "고양이 숨숨집 만들기",
      cash: -5,
      ease: 4,
      reason: "작은 담요를 깔았어요. 상자 안에서 골골거리는 소리가 나요.",
    },
    fallback: "가구를 다른 쪽에 놓고 낮잠이 끝날 때까지 상자를 그대로 뒀어요.",
  },
  {
    id: "home-parcel",
    title: "헌책 수거차가 와요",
    anchors: [12, 8],
    story: "책방 주인이 졸업하고 남은 전공서를 사 간대요. 한꺼번에 묶어 내면 찾기 편하대요.",
    rule: "빈자리 중 현관 왼편에 가까운 곳을 골라요.",
    activity: {
      title: "헌책 골라 내놓기",
      cash: 22,
      ease: 0,
      reason: "책 사이의 편지는 따로 챙겼어요. 나머지를 넘기고 책값을 받았어요.",
    },
    fallback: "가구를 원하는 곳에 뒀어요. 헌책은 다음 수거일에 내놓기로 했어요.",
  },
  {
    id: "home-market",
    title: "비를 만난 벼룩시장",
    anchors: [11, 15],
    story: "골목 장터에 비가 쏟아져요. 솔이가 물건을 들고 오른쪽 현관 벽으로 잠깐 피하고 싶대요.",
    rule: "빈자리 중 현관 오른편에 가까운 곳을 골라요.",
    activity: {
      title: "현관 앞 벼룩시장",
      cash: 12,
      ease: 0,
      reason: "물건을 말리고 가격표를 다시 붙였어요. 내 도자기 그릇 한 세트도 팔렸어요.",
    },
    fallback: "가구는 계획대로 놓고 장터 물건은 건너편 처마로 옮겼어요.",
  },
];

export function drawCard(used: number[], round: number, finishes: number, action: number, room: number[]) {
  const remaining = events.flatMap((_, i) => (used.includes(i) ? [] : [i]));
  const layout = room.reduce((sum, item, cell) => sum + (item + 1) * (cell + 1), 0);
  const seed = (round - 1) * 5 + finishes * 3 + used.length * 7 + action + layout;
  return [...used, remaining[seed % remaining.length]];
}

export function eventSeats(room: number[], anchors: number[]) {
  const distance = (cell: number) =>
    Math.min(...anchors.map((i) => Math.abs((cell % 4) - (i % 4)) + Math.abs((cell >> 2) - (i >> 2))));
  return room
    .flatMap((v, i) => (v < 0 ? [i] : []))
    .sort((a, b) => distance(a) - distance(b) || a - b)
    .slice(0, 2);
}
