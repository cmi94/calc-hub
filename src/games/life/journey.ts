export const ages = [8, 13, 18, 23, 27, 32, 38, 45, 52, 58, 65, 72, 80];
const towns = ["목포 선창", "대전 중앙시장", "서울 골목길"];
const friends = ["뱃사람 유리", "상인 다정", "기관사 정우"];
const childhood = ["주워 온 라디오", "내가 그린 지도", "빌린 야구 글러브"];
const passions = ["고치는 일", "그리는 일", "사람을 모으는 일"];
const professions = ["수리공", "그림 작가", "축제 기획자"];
const careerFriends = ["정비사 서진", "편집자 하연", "기획자 강산"];
const shops = ["기찻길 수리소", "다락방 작업실", "마을 공연장"];
const master = ["기술 명장", "그림책 작가", "축제 감독"];
const firstVoices = [
  "나도 아빠처럼 배를 몰 거야. 멀미가 나면 나랑 수평선을 보자.",
  "내 가게가 생기면 첫 손님은 너야. 제일 큰 수박부터 골라 놔.",
  "난 커서 기관사가 될 거야. 역 이름은 벌써 거꾸로도 욀 수 있어.",
];
const lateVoices = [
  "내가 배를 몰고 멀리 나가도 네가 처음 엮어 준 그물은 늘 태우고 다녀.",
  "아직도 우리 첫 심부름값을 가게 구석에 붙여 놨어. 시간 나면 놀러 와.",
  "이젠 내가 안내 방송을 해. 가끔 네가 듣고 있을까 봐 역 이름은 또박또박 읽고 있어.",
];
export function passengerQuote(t: JourneyState, member: string) {
  if (member === t.people[0]) return (t.log.length < 5 ? firstVoices : lateVoices)[t.town];
  if (careerFriends.includes(member))
    return t.owned
      ? "첫날엔 둘 다 엄청 떨었지. 이젠 네 가게 간판이 기차에서도 보여."
      : "퇴근길에 같이 볼 땅이 있어. 작은 역 바로 옆이야.";
  const lines: Record<string, string> = {
    "동창 민서": [
      "눈 내리던 날에 네 목소리가 라디오에서 나오던 거, 기억나?",
      "우리 손으로 만든 노선도를 잊을 수가 없어.",
      "분식집에서 운동회라니. 우리가 아니었다면 누가 그런 생각을 했겠어?",
    ][t.seed],
    "룸메이트 담": "예전에 살던 방 있잖아. 거길 지날 때마다 네 코 고는 소리가 들리는 것 같아.",
    "선배 보람": "작업실 창가에 네가 쓰던 의자, 다른 후배가 잘 쓰고 있단다.",
    "역장 아라": "짐이 많이 무거우면 내게 맡겨요. 집에 갈 때쯤 다시 찾으러 와요.",
    "이웃 하루": "첫날 문 열고 들어갔는데 얼마나 떨던지. 그날부터 단골인 거 알죠?",
    "골목 해설사 해솔": "옆 골목에도 오래된 얘기가 많아요. 나중에 같이 걸어요.",
    "이웃 정원": "다음 모임엔 제가 직접 담근 김치를 꺼내 올게요.",
    "동업자 지호": "긴 탁자 놓고 한 첫 회의 안건이 ‘뭘 먹을까’였죠.",
    "제자 나루":
      t.wish === 4
        ? "첫 수업 날 선생님 자리도 꼭 비워 둘게요."
        : "제 손이 아직 서툴러도 옆에 계시니 안심이 돼요.",
  };
  return lines[member];
}

export const storyGoals = [
  "고향을 고르면 훗날 다시 만날 동네 친구가 생겨요.",
  "간직한 물건과 어울리는 일을 택하면 첫 수입이 늘어요.",
  "손재주를 익히면 선배의 작업실에 들어갈 수 있어요.",
  "다음 역에선 어린 시절의 꿈이 첫 일자리로 이어질 수 있어요.",
  "새 동료와 일터가 기다려요.",
  "일을 익히며 돈을 모아 두면 내 공간을 열 수 있어요.",
  "가게를 열면 직접 기획할 일이 생겨요. 나중에도 기회가 와요.",
  "솜씨를 갈고닦고 이웃과 어울리면 후배를 가르칠 수 있어요.",
  "재주를 닦고 인연을 쌓아 후배를 만나 보세요.",
  "후배와 함께라면 다음 역에 특별 수업이 열려요.",
  "길러 온 재주와 인연에 따라 마지막 여행지가 달라져요.",
  "처음 가져온 보물이 편지 한 장으로 돌아와요.",
  "제목을 고르면 내 인생의 결말이 차표첩에 남아요.",
];
const souvenirs = [
  "열세 살에 고친 라디오에서 아직도 첫차 안내 방송이 흘러나온다.",
  "어릴 때 그린 지도를 펼치자 늙은 골목과 새 골목이 포개진다.",
  "글러브에 손을 넣어 보니 손바닥에 새긴 친구 이름이 아직 남아 있다.",
];

// Four deliberately fictional resources, ordered as money, skill, people, and energy.
export const resources = ["여윳돈", "재주", "인연", "활력"] as const;
type Stats = [number, number, number, number];
type Action = {
  name: string;
  detail: string;
  change: Stats;
  meeting?: string;
  gate?: string;
  locked?: string;
};
type Stop = { place: string; event: string; goal: string; actions: Action[] };
export type JourneyState = {
  seed: number;
  log: { age: number; name: string; detail: string; change: Stats; meeting?: string }[];
  stats: Stats;
  people: string[];
  town: number;
  toy: number;
  job: number;
  projects: string[];
  owned: boolean;
  mentor: boolean;
  wish: number;
  rank: number;
};
export const destinations = [
  {
    name: "세대를 잇는 플랫폼",
    hint: "내 공간을 열고 후배에게 일을 물려주기",
    line: "문패에서 내 이름을 떼어 네 손에 쥐여 줬다. 다음 주 수업에는 내가 수강생으로 갈 거야.",
  },
  {
    name: "마을의 불빛",
    hint: "인연을 넓히고 여러 사람과 동네 잔치를 열기",
    line: "내가 가진 가장 큰 방은 이 골목이었어. 누구네 집 초인종을 눌러도 내 자리가 하나씩 있었거든.",
  },
  {
    name: "손끝의 역사",
    hint: "재주를 갈고닦아 고향에 작품 남기기",
    line: "내 서명은 구석에 조그맣게 썼어. 나 대신 오래 남을 건 그 위에 놓인 네 손때였으면 해서.",
  },
  {
    name: "느린 여행자",
    hint: "활력을 아껴 첫차로 여행 떠나기",
    line: "급행이 지나간 뒤 느린 열차에 탔다. 평생 지나치던 간이역마다 이제는 내려 보려고.",
  },
  {
    name: "골목의 후원자",
    hint: "함께 준비할 이웃이 적을 때 모아 둔 돈으로 잔치 열기",
    line: "우리 동네 역 앞 의자엔 누구의 이름도 없단다. 앉는 사람마다 잠시 자기 것이면 됐지.",
  },
  {
    name: "나에게 부치는 편지",
    hint: "마지막 환승 때 여덟 살의 나에게 편지 쓰기",
    line: "여덟 살의 나에게 보낼 편지에는 딱 한 줄만 썼어. 그때 그 선택, 꽤 괜찮았어.",
  },
] as const;

function action(name: string, detail: string, change: Stats, meeting?: string): Action {
  return { name, detail, change, meeting };
}
function special(gate: string, met: boolean, item: Action): Action {
  return { ...item, gate, locked: met ? undefined : gate };
}
const stop = (place: string, event: string, goal: string, ...actions: Action[]): Stop => ({
  place,
  event,
  goal,
  actions,
});
export function makeJourney(seed: number): JourneyState {
  return {
    seed,
    log: [],
    stats: [4, 1, 1, 5],
    people: [],
    town: 0,
    toy: 0,
    job: -1,
    projects: [],
    owned: false,
    mentor: false,
    rank: 0,
    wish: -1,
  };
}

export function workName(t: JourneyState) {
  if (t.job < 0) return t.log.length < 4 ? "학생" : "진로 탐색";
  if (t.rank >= 2) return master[t.job];
  if (t.rank === 1) return "선임 " + professions[t.job];
  return professions[t.job];
}

export function nextStop(t: JourneyState): Stop {
  const [money, skill, ties, energy] = t.stats;
  const town = towns[t.town],
    friend = friends[t.town];
  const passion = passions[t.toy],
    toy = childhood[t.toy];
  const occupation = professions[t.job],
    colleague = careerFriends[t.job],
    shop = shops[t.job];
  let station: Stop;
  switch (t.log.length) {
    case 0:
      station = stop(
        "첫 승차",
        "여덟 살, 주머니엔 동전 네 닢과 빈 차표 한 장. 여든에 돌아올 고향을 차표에 찍는다.",
        "고향을 고르면 훗날 다시 만날 동네 친구가 생겨요.",
        action(towns[0], "그물코를 엮던 유리와 첫 배가 돌아올 때까지 달렸다.", [0, 1, 0, 2], friends[0]),
        action(towns[1], "다정과 함께 심부름을 돌고 동전을 반씩 나눴다.", [2, 0, 1, 0], friends[1]),
        action(towns[2], "정우와 지하철 노선도를 외웠다. 세상은 생각보다 넓었다.", [0, 2, 1, 0], friends[2]),
      );
      break;
    case 1:
      station = stop(
        town,
        "이사를 하루 앞둔 밤. 책상 위에는 상자 하나와 세 가지 보물. 딱 하나만 가져갈 수 있다.",
        "나중에 이 물건과 어울리는 직업을 택하면 여윳돈을 2 더 받아요.",
        action(childhood[0], "잡음 사이로 멀리 지방 방송이 잡혔다. 내가 고친 첫 물건이었다.", [0, 2, 0, -1]),
        action(childhood[1], "떠나기 전날 이웃에게서 그림 한 장씩을 받아 지도를 완성했다.", [0, 1, 2, 0]),
        action(childhood[2], "새 동네 공터에서 캐치볼을 시작했다. 점점 사람이 모였다.", [0, 0, 2, 1]),
      );
      break;
    case 2: {
      const [place, incident, invitation, outcome] = [
        [
          "눈 내린 운동장",
          "폭설로 강당에 모일 수 없다.",
          "라디오로 졸업식 중계",
          "민서가 졸업생 이름을 읽자 집집마다 다른 박자의 박수가 들려왔다.",
        ],
        [
          "버스 종점",
          "학교 가는 버스가 다음 달부터 사라진다.",
          "정류장 추억 지도 그리기",
          "새 노선도 귀퉁이에 우리가 그린 지도가 실렸다.",
        ],
        [
          "학교 앞 분식집",
          "단골 분식집이 오늘로 마지막 장사란다.",
          "단골들과 마지막 운동회",
          "달리기 꼴찌도 떡볶이 한 접시를 받았다.",
        ],
      ][t.seed];
      station = stop(
        place,
        incident + " 졸업 무렵, 딱 하루를 어떻게 쓸까?",
        "재주 4를 모으면 23세에 작업실 문이 열려요.",
        action("동네 사진관에서 아르바이트", "졸업사진 봉투를 정리하고 첫 일당을 받았다.", [3, 1, 0, -1]),
        action("친구들과 " + invitation, outcome, [0, 2, 2, -1], "동창 민서"),
        action(
          "집에서 보물을 꺼내 본다",
          toy + ". 손으로 만지작거리다 보니 어릴 적 꿈이 떠올랐다.",
          [0, 1, 0, 2],
        ),
      );
      break;
    }
    case 3:
      station = stop(
        "청년 작업장",
        "스물셋. 한 달 뒤면 살던 방의 계약이 끝난다. " + passion + "에 눈이 간다.",
        "다음 정거장에서 직업을 선택해요. 어릴 적 재능을 살리면 추가 수입이 생겨요.",
        action("일을 더 잡아 생활비 벌기", "통장은 든든해졌지만 가장 좋던 토요일을 잃었다.", [4, 0, 0, -2]),
        action("친구와 동네 한 바퀴", "같이 살면 덜 외롭겠다는 이야기를 꺼냈다.", [0, 0, 2, 2], "룸메이트 담"),
        special(
          "재주 4 이상",
          skill >= 4,
          action(
            "선배의 작업실에서 기술 배우기",
            "선배가 비어 있던 창가 자리를 내 몫으로 비워 줬다.",
            [-1, 3, 1, 0],
            "선배 보람",
          ),
        ),
      );
      break;
    case 4:
      station = stop(
        "첫 출근",
        "오랫동안 좋아한 건 " + passion + ". 잘하는 일을 택할까, 전혀 낯선 길로 가 볼까?",
        "직업마다 일터와 동료가 달라져요. 재주 7이면 선임이 됩니다.",
        ...professions.map((name, i) =>
          action(
            name + (t.toy === i ? " · 오랜 꿈" : ""),
            [
              "정비사 서진이 공구함을 열었다. ‘이 스패너, 이제부터 같이 써요.’",
              "편집자 하연이 빈 액자를 건넸다. ‘첫 그림은 여기 걸어요.’",
              "기획자 강산이 무대에 올라 외쳤다. ‘오늘 가장 큰 박수는 새 동료에게!’",
            ][i],
            [t.toy === i ? 4 : 2, i === 0 ? 2 : 1, i === 2 ? 2 : 1, i === 1 ? 1 : 0],
            careerFriends[i],
          ),
        ),
      );
      break;
    case 5:
      station = stop(
        ["철도 정비창", "출판 골목", "문화센터"][t.job],
        colleague +
          "에게 연락이 왔다. " +
          [
            "막차가 끊긴 작은 역을 고쳐 보고 싶단다.",
            "옛 역의 풍경을 그려 달란다.",
            "비어 있는 역에서 공연을 해 보잔다.",
          ][t.job],
        "재주 7과 여윳돈 6을 갖추면 38세에 나만의 공간을 열 수 있어요.",
        action(
          ["낡은 매표기 정비", "기념 엽서 원화 작업", "작은 개막 공연 기획"][t.job],
          "첫 사례비를 손에 쥐었다. 내 이름이 역에 남기 시작했다.",
          [3, 2, 0, -1],
        ),
        action(
          "지역 주민과 함께 현장 조사",
          "다 잊힌 줄 알았던 역의 증언이 쏟아졌다.",
          [0, 1, 3, 1],
          "역장 아라",
        ),
        special(
          "선임 · 재주 7 이상",
          t.rank >= 1,
          action(
            "내 이름으로 장기 계약 따기",
            "처음으로 다른 사람의 일감까지 책임지는 자리에 섰다.",
            [5, 1, 2, -2],
          ),
        ),
      );
      break;
    case 6:
      station = stop(
        "빈 간이역",
        ["대합실 지붕 수리가 끝났다.", "폐선 산책길이 막 열렸다.", "근처에 어린이 공원이 생겼다."][t.seed] +
          " " +
          colleague +
          "과 빈 가게를 한참 들여다본다.",
        "공간을 열면 간판과 전용 일이 생겨요. 52세에 한 번 더 기회가 와요.",
        action("당분간 본업에 집중", "쌓인 주문을 처리하며 다음 기회를 기다렸다.", [4, 2, 0, -1]),
        action("잠시 멈추고 고향에 내려가기", town + "에서 어릴 적 친구와 해 질 때까지 걸었다.", [0, 0, 2, 3]),
        special(
          "선임 · 여윳돈 6 이상",
          t.rank >= 1 && money >= 6,
          action(
            shop + " 개업",
            "새 간판을 걸었다. 문을 처음 두드린 손님은 어릴 적 그 친구였다.",
            [-6, 3, 3, 0],
            "이웃 하루",
          ),
        ),
      );
      break;
    case 7:
      station = stop(
        t.owned ? shop : "고향행 열차",
        friend + "의 제안이 왔다. ‘우리 어릴 때 놀던 골목에서 하루만 같이 일해 볼래?’",
        "재주와 인연이 각각 8이면 58세에 후배를 만나요. 재주 12면 한 번 더 승진해요.",
        action(
          "일터에서 경험 더 쌓기",
          occupation + "의 손길이 필요하다는 연락이 끊이지 않았다.",
          [3, 2, 0, -1],
        ),
        action(
          "고향 친구를 데리고 골목 답사",
          "그때 우리가 못 보던 작은 가게들이 눈에 들어왔다.",
          [0, 0, 3, 2],
          "골목 해설사 해솔",
        ),
        special(
          shop + " 운영 중",
          t.owned,
          action(
            ["골목 무료 수리의 날", "동네 그림 장터 열기", "마당극 순회공연"][t.job],
            "잘하는 일을 나누자 처음으로 다음 달 예약이 꽉 찼다.",
            [5, 1, 3, -1],
          ),
        ),
      );
      break;
    case 8:
      station = stop(
        t.owned ? shop : town,
        "쉰둘, 골목을 떠날지 다시 뿌리내릴지 생각하는 밤. 내 손에 남은 게 뭘까?",
        "다음 정거장에서 인연 8과 재주 8을 갖추면 후배에게 경험을 나눠요.",
        action("내가 배운 일 정리하기", "매일 쌓이던 쪽지를 모으니 노트 한 권이 됐다.", [1, 3, 0, 1]),
        action(
          "이웃들과 모임 꾸리기",
          "밥상을 펴니 오래전에 잃었던 이름도 돌아왔다.",
          [0, 0, 3, 2],
          "이웃 정원",
        ),
        t.owned
          ? special(
              "내 공간 보유",
              true,
              action(
                "공간을 옆 칸까지 넓히기",
                "옆 가게와 벽을 터서 함께 쓰는 긴 탁자를 놓았다.",
                [-3, 2, 4, 1],
                "동업자 지호",
              ),
            )
          : special(
              "재주 7과 여윳돈 6 이상",
              skill >= 7 && money >= 6,
              action(
                shop + " 문 열기",
                "십여 년을 기다린 자리에 내 간판이 걸렸다.",
                [-6, 2, 3, 0],
                "이웃 하루",
              ),
            ),
      );
      break;
    case 9:
      station = stop(
        t.owned ? shop : "저녁 학교",
        "아이들이 어른이 된 골목. " + colleague + "과 함께 첫 수업을 부탁받았다.",
        "제자를 만나면 65세에 함께하는 특별 수업이 열려요.",
        action("퇴근 후 취미로 한 강좌 맡기", "서로의 이야기를 듣다 보니 수업이 길어졌다.", [2, 1, 1, 0]),
        action("지친 몸을 쉬게 하기", "내일 아침 일정을 비웠다. 정말 오랜만에 푹 잤다.", [0, 0, 1, 4]),
        special(
          "재주 8과 인연 8 이상",
          skill >= 8 && ties >= 8,
          action(
            "후배 나루의 멘토 되기",
            "나루가 내 모양대로 굳은 도구를 쥐었다. 조금 미안해 새것을 사 주었다.",
            [-1, 2, 3, 0],
            "제자 나루",
          ),
        ),
      );
      break;
    case 10:
      station = stop(
        "다시 문을 연 역",
        "환갑도 훌쩍 지나고, 옛 역에서 기념행사가 열린다. 나의 오랜 직업, " +
          workName(t) +
          ". 내게 어울리는 자리는 어디일까?",
        "재주 12면 작품을, 인연 12나 여윳돈 13이면 마을 잔치를 남겨요.",
        action("고향 친구와 여행 준비", "숲길이 끝나면 늘 다른 역이 나왔다.", [0, 0, 2, 3]),
        action("임시 기념품 가게 운영", "평생 벌던 일당보다 첫날 번 동전 한 닢이 더 또렷했다.", [4, 2, 0, 0]),
        special(
          "제자 나루와 함께",
          t.mentor,
          action(
            "마지막 수업을 나루에게 맡기기",
            "열차가 다시 떠난 뒤에도 교실의 불은 꺼지지 않았다.",
            [2, 2, 3, 1],
          ),
        ),
      );
      break;
    case 11:
      station = stop(
        "마지막 환승",
        "내가 떠나도 남아 있을 한 가지를 고른다면?",
        "마지막 역에서 고향의 보물과 내 선택의 결과가 편지 한 장으로 돌아와요.",
        action("여덟 살의 나에게 편지 쓰기", "나는 첫 차표를 봉투 속에 넣었다.", [0, 0, 1, 1]),
        special(
          "활력 5 이상",
          energy >= 5,
          action("첫차 타고 떠나기", "한 정거장씩 걸으며 잊어버린 역들의 이름을 적었다.", [0, 0, 1, -2]),
        ),
        special(
          "재주 12 이상",
          skill >= 12,
          action(
            ["고향 시계탑 고치기", "역사에 벽화 그리기", "마지막 축제 연출"][t.job],
            "고향역 앞에 내 이름이 작게 새겨졌다.",
            [0, 1, 1, 0],
          ),
        ),
        special(
          "인연 12 또는 여윳돈 13 이상",
          ties >= 12 || money >= 13,
          ties >= 12
            ? action(
                "이웃들과 마을 잔치 열기",
                "주방을 맡은 친구가 손을 흔들었다. 밥상을 펴는 일은 내 차지였다.",
                [0, 0, 2, 0],
              )
            : action(
                "잔칫돈을 보태 마을 잔치 열기",
                "내가 보탠 돈으로 의자를 샀다. 앉을 자리가 생기자 지나가던 사람들도 하나둘 모였다.",
                [-8, 0, 2, 0],
              ),
        ),
        special(
          "내 공간과 제자 나루",
          t.owned && t.mentor,
          action(
            "나루에게 가게 열쇠 건네기",
            "첫 수업 때처럼 나루가 긴장한 손으로 열쇠를 쥐었다.",
            [0, 1, 2, 1],
          ),
        ),
      );
      break;
    default:
      station = stop(
        town,
        "여든. " + souvenirs[t.toy] + " " + friend + (t.town === 1 ? "과" : "와") + " 마지막 페이지를 펼쳤다.",
        "여덟 살의 나에게 보낼 편지의 제목을 고르세요. 결말은 차표첩에 남아요.",
        action("내가 지켜 온 일", "한 사람의 직업 옆에 내가 만난 사람들의 이름을 썼다.", [0, 1, 0, 0]),
        action("끝까지 남은 얼굴들", "첫 장부터 다시 읽으며 친구들과 한참을 웃었다.", [0, 0, 1, 0]),
        action(
          "아직 보지 못한 풍경",
          "창문을 조금 열었다. 낯선 냄새에 떠나고 싶은 마음이 일었다.",
          [0, 0, 0, 1],
        ),
      );
  }
  return {
    ...station,
    actions: station.actions.map((a) => {
      const costs = a.change.flatMap((v, i) => (v + t.stats[i] < 0 ? [resources[i] + " " + -v + " 필요"] : []));
      return costs.length ? { ...a, locked: a.locked || costs.join(" · ") } : a;
    }),
  };
}

export function arrive(t: JourneyState, index: number): JourneyState {
  const step = t.log.length;
  if (step >= ages.length || !Number.isInteger(index)) return t;
  const opt = nextStop(t).actions[index];
  if (!opt || opt.locked) return t;
  const { name, detail, change, meeting } = opt;
  const stats = t.stats.map((n, i) => n + change[i]) as Stats;
  const job = step === 4 ? index : t.job;
  return {
    ...t,
    stats,
    log: [...t.log, { age: ages[step], name, detail, change, meeting }],
    people: meeting ? [...new Set([...t.people, meeting])] : t.people,
    town: step === 0 ? index : t.town,
    toy: step === 1 ? index : t.toy,
    job,
    rank: job < 0 ? 0 : stats[1] >= 12 ? 2 : stats[1] >= 7 ? 1 : 0,
    projects: opt.gate ? [...t.projects, name] : t.projects,
    owned: t.owned || ([6, 8].includes(step) && index === 2),
    mentor: t.mentor || (step === 9 && index === 2),
    wish: step === 11 ? index : t.wish,
  };
}

export function finale(t: JourneyState) {
  if (t.log.length !== ages.length) return null;
  const sponsored = t.log[11].change[0] < 0;
  const id = t.wish === 4 ? 0 : t.wish === 3 ? (sponsored ? 4 : 1) : t.wish === 2 ? 2 : t.wish === 1 ? 3 : 5;
  const score = Math.min(
    100,
    t.stats.reduce((total, v) => total + Math.min(v, 15), 0) + t.people.length * 3 + t.projects.length * 4,
  );
  return { id, ...destinations[id], score, town: towns[t.town], title: t.log.at(-1)?.name };
}

export type LifeSave = {
  history: number[];
  sidings?: number[];
  mail?: number[];
  seed: number;
  album: number[];
  runs: number;
  best: number;
};
const fresh: LifeSave = { history: [], seed: 0, album: [], runs: 0, best: 0 };
export function lifeState(save: LifeSave) {
  return save.history.reduce(
    (prior, index, i) => withFare(arrive(prior, index), save.sidings?.[i] ?? 0),
    makeJourney(save.seed),
  );
}
function withFare(state: JourneyState, path: number): JourneyState {
  if (path !== 2) return state;
  const stats: Stats = [...state.stats];
  stats[0] += 2;
  return { ...state, stats };
}
export function chooseLife(save: LifeSave, index: number, stamp = 0) {
  const state = lifeState(save);
  const opt = arrive(state, index);
  if (state === opt) return save;
  const path = Math.floor(stamp / 4);
  const sidings = [...(save.sidings ?? save.history.map(() => 0)), path];
  const next = withFare(opt, path);
  const end = finale(next);
  const history = [...save.history, index];
  const mail = [...(save.mail ?? save.history.map(() => 0)), stamp % 4];
  return end
    ? {
        ...save,
        history,
        mail,
        sidings,
        runs: save.runs + 1,
        best: Math.max(end.score, save.best),
        album: [...new Set([...save.album, end.id])],
      }
    : { ...save, history, mail, sidings };
}
const nonnegative = (n: unknown): n is number => Number.isSafeInteger(n) && Number(n) >= 0;
export function readLife(raw: string | null): LifeSave {
  if (!raw) return fresh;
  try {
    const save: LifeSave = JSON.parse(raw);
    if (
      nonnegative(save.seed) &&
      save.seed <= 2 &&
      nonnegative(save.best) &&
      save.best <= 100 &&
      nonnegative(save.runs) &&
      (save.sidings === undefined ||
        (Array.isArray(save.sidings) &&
          save.sidings.length === save.history.length &&
          save.sidings.every(
            (v, i) => nonnegative(v) && (v === 0 || ([3, 6, 8, 10].includes(i) && v <= 2)),
          ))) &&
      (save.mail === undefined ||
        (Array.isArray(save.mail) &&
          save.mail.length === save.history.length &&
          save.mail.every((v) => nonnegative(v) && v <= 3))) &&
      Array.isArray(save.album) &&
      save.album.every((v) => nonnegative(v) && v < destinations.length) &&
      Array.isArray(save.history) &&
      save.history.length <= ages.length &&
      save.history.every(nonnegative) &&
      lifeState(save).log.length === save.history.length
    )
      return { ...save, album: [...new Set(save.album)] };
  } catch {
    /* Invalid local saves fall back to the departure station. */
  }
  return fresh;
}
