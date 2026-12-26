import type Phaser from "phaser";
import type { Slug } from "./catalog";

// The native dialog makes the playfield inert. Stop the scene clock and delayed actions as well.
export function watchGuide(game: Phaser.Game) {
  const dialogs = Array.from(
    document.querySelectorAll<HTMLDialogElement>("[data-game-guide], [data-game-reset-dialog]"),
  );
  let pausedHere = false;
  const sync = () => {
    const open = dialogs.some((dialog) => dialog.open);
    if (open && !game.isPaused) {
      game.pause();
      pausedHere = true;
    } else if (!open && pausedHere) {
      game.resume();
      pausedHere = false;
    }
  };
  for (const dialog of dialogs) {
    dialog.addEventListener("guideopen", sync);
    dialog.addEventListener("close", sync);
  }
  sync();
  return () => {
    for (const dialog of dialogs) {
      dialog.removeEventListener("guideopen", sync);
      dialog.removeEventListener("close", sync);
    }
  };
}

// Timed driving and cooking boards need to regain the keyboard as soon as a dialog closes.
export function focusRunningBoard() {
  const board = document.querySelector<HTMLCanvasElement>(
    '[data-game][data-phase="sale"] [data-stage][data-ready="true"] canvas',
  );
  if (!board) return;
  board.focus({ preventScroll: true });
  const bounds = board.getBoundingClientRect();
  if (bounds.top < (innerWidth >= 1024 ? 60 : 0) || bounds.bottom > innerHeight)
    board.scrollIntoView({ block: "center", behavior: "instant" });
}

type Guide = { goal: string; steps: [string, string, string]; keys: string };
export const guides: Record<Slug, Guide> = {
  bungeoppang: {
    goal: "5천 원으로 다시 시작해 빚 10억 원 갚기",
    steps: [
      "시세를 보고 장을 봐요. 영업은 17시부터 22시까지예요. 날씨와 가격에 따라 손님이 몰리거나 뜸해져요.",
      "운영 중 사건이 뜨면 추가 일감을 고를 수 있어요. 빈 틀을 쓸어 기름칠하고 한 번 더 눌러 반죽을 부어요. 팥을 반죽에 끌어 놓고 틀 아래에서 불을 조절해요. 2일째 슈크림, 3일째 피자, 4일째 단체 주문이 열려요. 노랑은 뒤집기, 초록은 매대에 놓기예요.",
      "손님을 누르면 매대에서 주문한 맛만 골라 포장해요. 마감 때 순익의 10%로 빚을 갚아요. 본점을 열고 상환 장부에서 가맹점을 늘리세요.",
    ],
    keys: "숫자로 해당 틀 조작 · Esc로 일시정지",
  },
  career: {
    goal: "12년 안에 사장으로 첫 출근하기",
    steps: [
      "올해 주문을 읽고 이동 방법을 골라요. 사무실에서 주문서를 받으면 현장 소식이 와요.",
      "종이 → 인쇄 → 배달 순서로 칸을 눌러요. 새 작업대와 동료로 걸음을 줄여 보세요.",
      "짝수 해엔 별책 표지를 그릴 수 있어요. 납품 결과를 확인하고 마감하면 내년 주문이 와요.",
    ],
    keys: "방향키로 이동 · 표지는 숫자로 점 잇기",
  },
  home: {
    goal: "12계절 안에 계약하고 비상금과 여유 지키기",
    steps: [
      "시세와 금리를 읽고 이번 계절에 살 집과 방을 꾸밀 방법을 골라요.",
      "가구나 공구를 집으면 이웃 소식이 열려요. 물이 새면 수리부터 하고 가구를 원하는 칸에 놓아요.",
      "이웃을 돕거나 생활비를 마련해요. 활동 결과를 확인하고 마감하면 계절이 바뀌어요.",
    ],
    keys: "1~3으로 선택 · 방향키로 이동 · Enter로 놓기",
  },
  dealer: {
    goal: "여덟 번째 경매 마감까지 내 전시장 열기",
    steps: [
      "시세를 보고 영업 방식을 골라요. 경매 호가를 받아 오늘의 사정을 확인하고 차를 사요.",
      "차를 움직여 민트색 문을 통과해요. 주차 구간에선 P칸에 맞춰 멈춰요.",
      "차를 손질하거나 바로 가격을 붙여요. 계약 결과를 보고 마감하면 다음 경매가 열려요.",
    ],
    keys: "← → 로 운전 · 스페이스로 주차",
  },
  chicken: {
    goal: "열흘 안에 역전 직영점을 키워 2호점 열기",
    steps: [
      "동네 손님과 도매가를 보고 메뉴, 가격, 수량을 준비해요.",
      "조리대로 닭을 옮기면 소식이 와요. 기름에 넣고 흰 눈금이 두 점 사이에 올 때 상자로 옮겨요.",
      "손님에게 소스를 건네거나 단체 주문을 담아요. 마감 뒤 다음 날 상권을 살펴요.",
    ],
    keys: "스페이스로 집기·놓기 · 방향키로 이동",
  },
  love: {
    goal: "여덟 장의 사진으로 여름극장 시사회 열기",
    steps: [
      "구도를 골라 촬영을 준비해요. 반셔터로 현장 사정을 살피고 빛나는 소품부터 찍어요.",
      "상대의 눈을 꾹 눌러 따라가요. 인화할 때는 사진 한쪽에서 반대쪽으로 밀어요.",
      "편집할 때 두 컷을 올려요. 대화 뒤 상대의 반응을 읽고 오늘 촬영을 마쳐요.",
    ],
    keys: "방향키로 조준 · 스페이스로 촬영 · 좌우로 인화 · 1~3으로 편집",
  },
  life: {
    goal: "세 시절의 편지를 모으며 여든 살 종착역까지",
    steps: [
      "다리 위치를 보고 길을 정해요. 첫걸음을 떼면 골목 소식과 별길을 확인할 수 있어요.",
      "편지와 소포를 챙기고 친구를 만나요. 분기역에서는 신호를 이어요.",
      "문에 도착해 같은 글자의 일을 골라요. 달라진 삶을 확인하고 다음 정거장을 준비해요.",
    ],
    keys: "방향키로 걷기 · 분기역에서 ↑로 연결한 뒤 ← → 로 선택",
  },
};
