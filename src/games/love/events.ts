import type { RoundEvent } from "../RoundCard";
import { turnCount } from "./story";

export type CameraEffect = "steady" | "wide" | "quick" | "hold";
export type CameraEvent = RoundEvent & {
  effect: CameraEffect;
  tool: string;
  used: string;
  candid: string;
};

const help = {
  steady: "흔들림이 멎고 초점이 빨리 차요.",
  wide: "주변까지 잡히도록 초점 원이 넓어져요.",
  quick: "미리 준비한 셔터로 짧게 눌러도 찍혀요.",
  hold: "손을 떼거나 눈을 놓쳐도 맞춘 초점이 남아요.",
};

function scene(
  id: string,
  title: string,
  story: string,
  effect: CameraEffect,
  tool: string,
  used: string,
  candid: string,
): CameraEvent {
  return {
    id: "love-" + id,
    title,
    story,
    effect,
    tool,
    used,
    candid,
    rule: tool + " 손잡이를 오른쪽 끝까지 밀면 " + help[effect] + " 그대로 찍어도 돼요.",
  };
}

export const events: CameraEvent[] = [
  scene(
    "rain",
    "비를 피한 두 사람",
    "소나기에 촬영팀이 처마 밑으로 모였다. 우산을 든 채로 찍으려니 카메라가 흔들려서 막내가 삼각대를 내민다.",
    "steady",
    "삼각대",
    "카메라를 세우고 빈손으로 우산을 들었다. 처마 밑에서 어깨가 살짝 닿았다.",
    "손에 든 채로 찍었다. 우산 끝에서 빗물을 털다 둘이 웃어 버렸다.",
  ),
  scene(
    "ferry",
    "마지막 배가 뜨기 전",
    "항구에서 촬영하던 중 출항 방송이 들린다. 배가 떠나기 전에 손을 흔드는 모습을 찍어 달라는 부탁을 받았다.",
    "quick",
    "연사",
    "손을 흔들던 여러 컷 사이에 나를 보며 웃는 한 장이 섞여 있었다.",
    "조금 늦게 셔터를 눌렀다. 배를 끝까지 배웅하는 표정이 남았다.",
  ),
  scene(
    "curtain",
    "막 뒤의 리허설",
    "무대 담당 해수가 막을 여닫으며 공연 순서를 맞춘다. 얼굴이 가릴 때마다 렌즈가 앞쪽 커튼을 따라간다.",
    "hold",
    "초점잠금",
    "막이 열렸을 때 눈높이가 그대로였다. 반대편의 해수가 엄지를 들었다.",
    "막이 완전히 걷힐 때까지 기다렸다. 그새 길어진 미소를 담았다.",
  ),
  scene(
    "booth",
    "매표소 기념사진",
    "매표소를 지키던 아주머니가 창구 앞에서 같이 찍자고 부른다. 창구가 좁아 두 사람이 붙어 서도 어깨가 잘린다.",
    "wide",
    "줌아웃",
    "창구 양쪽에서 같은 표를 잡은 두 손까지 사진 속에 들어왔다.",
    "한 사람씩 번갈아 찍었다. 아주머니가 우리 둘 사진도 찍어 주셨다.",
  ),
  scene(
    "banner",
    "현수막 아래에서",
    "홍보팀이 막 단 영화제 현수막까지 나오게 찍어 달란다. 뒤로 더 물러나면 차도다.",
    "wide",
    "광각",
    "제목과 손끝을 한 컷에 넣었다. 사진을 본 홍보팀이 내년에도 꼭 오란다.",
    "가까이서 인물을 찍고 현수막은 따로 남겼다. 두 장을 나란히 붙였다.",
  ),
  scene(
    "record",
    "첫 인터뷰의 긴장",
    "영화 동아리의 첫 인터뷰다. 카메라 앞에서 발을 바꿔 디디던 상대가 어디에 서면 되는지 묻는다.",
    "steady",
    "발판",
    "바닥에 표시한 곳에서 한숨을 내쉬더니 내 쪽을 보고 웃었다.",
    "움직이는 대로 따라 찍었다. 어느새 긴장이 풀려 발끝으로 박자를 맞췄다.",
  ),
  scene(
    "gull",
    "갈매기 엑스트라",
    "간식 봉지를 본 갈매기가 난간에 내려앉았다. 촬영 감독이 새가 날아오르는 순간의 표정을 부탁한다.",
    "quick",
    "반셔터",
    "미리 셔터를 준비해 뒀다. 놀라 커진 눈과 하얀 깃털이 함께 찍혔다.",
    "새가 날아간 뒤에야 안도하며 웃는 얼굴을 담았다.",
  ),
  scene(
    "reel",
    "관객 입장 시작",
    "통로 옆에서 촬영하던 중 관객들이 들어온다. 앞사람이 지나갈 때마다 카메라가 엉뚱한 얼굴을 잡는다.",
    "hold",
    "거리잠금",
    "렌즈를 고정해 두자 사람들 사이에서 다시 눈이 마주쳤다.",
    "입장이 끝난 뒤 다시 찍었다. 뒤쪽 객석까지 환하게 웃었다.",
  ),
  scene(
    "lights",
    "일 초짜리 리허설",
    "조명팀이 객석을 짧게 한 번만 비춘단다. 불이 들어오면 객석 첫 줄의 상대를 찍기로 했다.",
    "quick",
    "고속촬영",
    "조명이 닿은 순간을 놓치지 않았다. 그 사진으로 표지를 만들자고 했다.",
    "불이 지나간 자리에 은은한 그림자가 남았다. 늦은 사진도 좋다고 했다.",
  ),
  scene(
    "ribbon",
    "돌풍이 부는 옥상",
    "바닷바람 때문에 손에 든 카메라가 자꾸 기운다. 촬영팀이 난간 안쪽에 고정대를 설치해 줬다.",
    "steady",
    "고정대",
    "고정대에 카메라를 얹었다. 바람에 앞머리가 날린 순간까지 또렷하다.",
    "바람이 잦아들 때까지 기다렸다. 그동안 못다 한 이야기를 들었다.",
  ),
  scene(
    "mirror",
    "분장실 단체 사진",
    "배우들이 분장을 마치고 다 같이 한 장 남기자고 한다. 자원봉사자가 짧은 초점거리의 렌즈를 찾아냈다.",
    "wide",
    "광각렌즈",
    "거울 속에서 몰래 손가락 하트를 그린 사람까지 담겼다.",
    "한 사람씩 찍은 사진을 붙였다. 나란히 놓인 우리 사진이 눈에 띄었다.",
  ),
  scene(
    "spark",
    "간판 불이 꺼진 틈",
    "전구를 갈던 시설 반장이 잠시 전기를 끊는다. 어두워지기 전에 상대와 거리를 맞춰 뒀다.",
    "hold",
    "수동초점",
    "불이 돌아왔을 때도 초점이 맞았다. 내 이름을 부르며 웃는 얼굴이 남았다.",
    "불이 켜지자 다시 눈을 맞췄다. 이번에는 내가 먼저 이름을 불렀다.",
  ),
];

const opening = scene(
  "badges",
  "명찰 사진이 필요해요",
  "동아리 총무가 명찰에 쓸 사진을 부탁했다. 영사실에서 인물 촬영용 모노포드를 빌려 왔다.",
  "steady",
  "모노포드",
  "받침대를 세웠다. 처음 만나는 사람과도 눈높이가 맞았다.",
  "카메라를 손에 들고 다가갔다. 명찰에 쓸 이름을 조심스럽게 물었다.",
);

// Rebuild the deck from confirmed answers only. A retake cannot redraw the event.
export function cameraEvent(history: readonly number[], runs: number): CameraEvent | undefined {
  if (history.length >= turnCount) return;
  if (!history.length) return opening;
  const deck = [...events];
  let card: CameraEvent | undefined;
  for (const [turn, choice] of history.entries()) {
    const index = (runs * 5 + turn * 7 + choice * 3) % deck.length;
    card = deck.splice(index, 1)[0];
  }
  return card;
}

export const lever = { start: 68, end: 208, y: 260 };
export function leverProgress(x: number) {
  return Math.max(0, Math.min(1, (x - lever.start) / (lever.end - lever.start)));
}
