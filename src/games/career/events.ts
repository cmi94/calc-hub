import type { RoundEvent } from "../RoundCard";

type WorkEvent = RoundEvent & {
  station: 0 | 1 | 2;
  label: string;
  bonus: number;
  result: string;
  regular: string;
};

// Four alternatives per department. The ordinary order is always available.
export const events: WorkEvent[] = [
  {
    id: "career-trim",
    title: "재단실에 남은 종이",
    station: 0,
    label: "재단실",
    bonus: 30,
    story: "봉 기사가 옆 반에서 자르고 남은 종이를 쌓아 뒀어요. 이번 주문에 딱 맞는 크기예요.",
    rule: "종이 대신 재단실에서 자투리를 챙겨요.",
    result: "자투리 한 묶음을 살렸어요. 봉 기사가 폐지 상자를 치웠어요.",
    regular: "새 종이를 썼어요. 남은 종이는 메모지로 잘라 뒀어요.",
  },
  {
    id: "career-night",
    title: "교대 직전의 빈 인쇄기",
    station: 1,
    label: "야간조",
    bonus: 40,
    story: "야간조가 큰 주문을 끝냈어요. 다음 원고가 오기 전 딱 한 건을 더 찍을 수 있대요.",
    rule: "인쇄 차례에 야간조 기계를 써요.",
    result: "교대 전에 마지막 한 묶음까지 찍고 롤러를 닦았어요.",
    regular: "기존 인쇄 일정대로 찍었어요. 야간조는 먼저 퇴근했어요.",
  },
  {
    id: "career-counter",
    title: "직접 찾으러 온 손님",
    station: 2,
    label: "안내실",
    bonus: 30,
    story: "복자문구 사장님이 근처에 물건을 떼러 왔어요. 가게로 돌아가는 길에 들를 수 있대요.",
    rule: "배달 차례에 안내실에서 직접 건네요.",
    result: "사장님이 포장을 풀어 보고 한 부 더 주문했어요.",
    regular: "사장님이 먼저 출발했어요. 가게에 평소대로 보냈어요.",
  },
  {
    id: "career-sample",
    title: "제지사에서 온 견본",
    station: 0,
    label: "견본실",
    bonus: 40,
    story: "단풍이 새 종이로 인쇄해 볼 거래처를 찾고 있어요. 손님도 샘플 사용에 동의했어요.",
    rule: "종이 대신 견본실에서 시험 용지를 받아요.",
    result: "단풍이 잉크가 번지지 않은 첫 장을 견본첩에 붙였어요.",
    regular: "손에 익은 종이를 썼어요. 시험 용지는 다음 주문에 쓰기로 했어요.",
  },
  {
    id: "career-proof",
    title: "전화로 바뀐 한 글자",
    station: 1,
    label: "교정실",
    bonus: 50,
    story: "손님이 이름 한 글자를 고쳤어요. 교정실에선 첫 장을 찍어 바로 확인해 준대요.",
    rule: "인쇄 차례에 교정실에서 확인본도 찍어요.",
    result: "손님이 직접 이름을 확인하고 교정지에 서명했어요.",
    regular: "수정한 파일을 평소대로 인쇄하고 사진으로 확인받았어요.",
  },
  {
    id: "career-truck",
    title: "학교 앞 주차 금지",
    station: 2,
    label: "합배송",
    bonus: 40,
    story: "운동회로 학교 앞 주차장이 닫혔어요. 진이 후문으로 가는 납품차에 빈자리를 찾았어요.",
    rule: "배달 차례에 합배송 칸에서 짐을 실어요.",
    result: "한 차에 같이 실어 후문으로 들였어요. 진이 손수레를 접었어요.",
    regular: "학교 바깥에 차를 세우고 손수레로 나눠 날랐어요.",
  },
  {
    id: "career-stock",
    title: "창고 정리하는 날",
    station: 0,
    label: "창고",
    bonus: 30,
    story: "진이 재고를 세다가 작년에 받아 둔 미개봉 상자를 찾았어요. 규격도 같아요.",
    rule: "종이 차례에 창고의 묵은 상자를 열어요.",
    result: "먼저 들어온 종이부터 꺼냈어요. 창고에 새 상자 자리가 났어요.",
    regular: "납품 일정대로 새 묶음을 받았어요. 창고 상자에는 날짜를 적어 뒀어요.",
  },
  {
    id: "career-small",
    title: "동네 작가의 소량 주문",
    station: 1,
    label: "소량기",
    bonus: 30,
    story: "동네 작가가 초판을 조금만 찍고 싶대요. 소량 전용 기계라면 여분 용지를 줄일 수 있어요.",
    rule: "인쇄 차례에 소량기로 필요한 부수만 찍어요.",
    result: "딱 맞게 찍었어요. 작가가 첫 부에 서명을 남겼어요.",
    regular: "일반 인쇄기를 쓰고 여분은 작가의 전시용으로 챙겼어요.",
  },
  {
    id: "career-hall",
    title: "도서관 개관 전날",
    station: 2,
    label: "행사장",
    bonus: 50,
    story: "솔이 내일 쓸 자료를 정리하고 있어요. 창고보다 행사장에 바로 놓는 편이 빠르대요.",
    rule: "배달 차례에 행사장으로 바로 가져가요.",
    result: "솔과 함께 자료를 좌석마다 놓았어요. 아침 준비가 끝났어요.",
    regular: "평소처럼 창고에 납품했어요. 솔이 내일 카트로 옮기기로 했어요.",
  },
  {
    id: "career-return",
    title: "돌아온 종이 한 상자",
    station: 0,
    label: "검수대",
    bonus: 50,
    story: "송장만 잘못 붙인 종이가 돌아왔어요. 진이 상자 안쪽까지 확인해 달래요.",
    rule: "종이 차례에 검수대에서 포장을 확인하고 받아요.",
    result: "포장에 손상이 없어요. 반품 대신 이번 주문에 썼어요.",
    regular: "정규 입고분을 썼어요. 반품은 진이 따로 검사했어요.",
  },
  {
    id: "career-align",
    title: "롤러를 바꾼 오후",
    station: 1,
    label: "시험기",
    bonus: 40,
    story: "봉 기사가 새 롤러를 달았어요. 주문을 찍으면서 테두리 위치도 봐 줄 사람이 필요해요.",
    rule: "인쇄 차례에 시험기로 가서 여백을 맞춰요.",
    result: "가장자리 흰 줄이 사라졌어요. 봉 기사가 조정값을 적어 뒀어요.",
    regular: "원래 기계로 무사히 찍었어요. 시험기 점검은 봉 기사가 이어갔어요.",
  },
  {
    id: "career-rain",
    title: "소나기에 젖은 하역장",
    station: 2,
    label: "지하문",
    bonus: 40,
    story: "새로 포장한 상자에 빗물이 튀어요. 관리실에서 오늘만 지하 출입문을 열어 줬어요.",
    rule: "배달 차례에 지하문으로 상자를 보내요.",
    result: "마른 상자를 그대로 건넸어요. 손님이 포장까지 살려 썼대요.",
    regular: "비닐을 덧씌워 원래 하역장으로 보냈어요.",
  },
];

// Retain the entire draw order as a deterministic consequence of the played choices.
export function drawCard(used: number[], round: number, finishes: number, choice: number, helper: boolean) {
  const remaining = events.flatMap((_, i) => (used.includes(i) ? [] : [i]));
  const seed = (round - 1) * 5 + finishes * 3 + used.length * 7 + choice + Number(helper);
  return [...used, remaining[seed % remaining.length]];
}
