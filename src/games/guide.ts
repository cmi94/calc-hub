import type Phaser from "phaser";
import type { Slug } from "./catalog";

// The native dialog makes the playfield inert. Stop the scene clock and delayed actions as well.
export function watchGuide(game: Phaser.Game) {
  const dialog = document.querySelector<HTMLDialogElement>("[data-game-guide]");
  let pausedHere = false;
  const sync = () => {
    if (dialog?.open && !game.isPaused) {
      game.pause();
      pausedHere = true;
    } else if (!dialog?.open && pausedHere) {
      game.resume();
      pausedHere = false;
    }
  };
  dialog?.addEventListener("guideopen", sync);
  dialog?.addEventListener("close", sync);
  sync();
  return () => {
    dialog?.removeEventListener("guideopen", sync);
    dialog?.removeEventListener("close", sync);
  };
}

type Guide = { goal: string; steps: [string, string, string]; keys: string };
export const guides: Record<Slug, Guide> = {
  bungeoppang: {
    goal: "나흘 중 사흘, 도장을 받아 겨울장 우승하기",
    steps: [
      "판매가를 바꾸면 손님 줄도 바뀌어요. 장을 보고 틀을 눌러 반죽을 부어요.",
      "맛과 양을 고르고 틀을 다시 눌러 속을 넣어요. 노랑은 뒤집기, 초록은 판매! 같은 색은 가로로 쓸어요.",
      "말풍선의 부탁에 맞춰 선물을 건네고, 마감 뒤 번 돈으로 가게를 넓혀요.",
    ],
    keys: "숫자로 해당 틀 조작 · Esc로 일시정지",
  },
  career: {
    goal: "12년 안에 사장으로 첫 출근하기",
    steps: [
      "첫해엔 종이 → 인쇄 → 배달 순서로 칸을 눌러요. 승진 뒤엔 주문서를 따라가요.",
      "동료가 합류하면 일을 나눠 걸어갈 거리를 줄여요.",
      "짝수 해엔 납품을 마치고 별책 표지를 직접 그려 볼 수 있어요.",
    ],
    keys: "방향키로 이동 · 표지는 숫자로 점 잇기",
  },
  home: {
    goal: "12계절 안에 계약하고 비상금과 여유 지키기",
    steps: [
      "아래 물건을 집고 원하는 칸을 눌러요. 물이 새면 공구로 먼저 수리해요.",
      "이웃의 부탁과 나란히 놓을 가구를 확인해요. 세 계절마다 물길도 고칠 수 있어요.",
      "계약할 동네를 고르고 계절마다 활동을 하나씩 골라요. 생활비도 남겨 두세요.",
    ],
    keys: "1~3으로 선택 · 방향키로 이동 · Enter로 놓기",
  },
  dealer: {
    goal: "여덟 번째 경매 마감까지 내 전시장 열기",
    steps: [
      "인기 차종과 고장 위험을 비교해요. 진단하면 매입 전에 결함을 알 수 있어요.",
      "차를 좌우로 움직여 민트색 문을 통과해요. 주차 구간에선 P칸에 맞춰 멈춰요.",
      "차를 손질하거나 바로 가격을 붙여요. 가격을 바꾸면 계약할 손님도 달라져요.",
    ],
    keys: "← → 로 운전 · 스페이스로 주차",
  },
  chicken: {
    goal: "열흘 안에 역전 직영점을 키워 2호점 열기",
    steps: [
      "바로 튀기거나 예상 손님에 맞춰 메뉴와 수량을 조절해요.",
      "닭다리를 기름에 넣고 흰 눈금이 두 점 사이에 들어오면 상자로 옮겨요.",
      "매장 손님에게 소스를 건네거나 단체 주문에 맞게 한 상자씩 담아요.",
    ],
    keys: "스페이스로 집기·놓기 · 방향키로 이동",
  },
  love: {
    goal: "여덟 장의 사진으로 여름극장 시사회 열기",
    steps: [
      "함께할 사람의 눈을 꾹 누르고 움직임을 따라가요. 빛나는 소품이 있으면 먼저 찍어요.",
      "인화할 때 사진의 한쪽 끝에서 반대쪽으로 밀어요. 시작한 쪽에 따라 빛이 달라져요.",
      "편집할 때는 두 컷을 차례로 필름에 올려요. 끝 컷이 누구에게 갈지 정해요.",
    ],
    keys: "방향키로 조준 · 스페이스로 촬영 · 좌우로 인화 · 1~3으로 편집",
  },
  life: {
    goal: "세 시절의 편지를 모으며 여든 살 종착역까지",
    steps: [
      "길을 눌러 건너고 문에 도착해 같은 글자의 일을 골라요. 길가의 분홍 편지도 살펴보세요.",
      "소포가 있으면 먼저 챙겨요. 친구가 기다리는 구간에서는 문으로 가기 전 들러요.",
      "분기역에서 신호를 이어요. 화물은 여윳돈을, 급행은 지름길을 줘요.",
    ],
    keys: "방향키로 걷기 · 분기역에서 ↑로 연결한 뒤 ← → 로 선택",
  },
};
