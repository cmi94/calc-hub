export const cast = [
  { name: "윤슬", role: "사진가", line: "찍고 나서 웃으면 어떡해요. 한 장 더!", keepsake: "네 컷 사진" },
  { name: "도하", role: "음향 기사", line: "잠깐만요. 저 소리, 같이 들어 볼래요?", keepsake: "파도 녹음" },
  {
    name: "가온",
    role: "동네 책방 주인",
    line: "결말 대신 첫 문장만 읽어 드릴까요?",
    keepsake: "손글씨 책갈피",
  },
] as const;

type Reply = {
  label: string;
  response: string;
  spark: number;
  trust: number;
  recollect: boolean;
};
type Scene = { place: string; cue: string; line: string; replies: Reply[] };
const reply = (label: string, response: string, spark: number, trust: number, recollect = false): Reply => ({
  label,
  response,
  spark,
  trust,
  recollect,
});
const scene = (place: string, cue: string, line: string, ...replies: Reply[]): Scene => ({
  place,
  cue,
  line,
  replies,
});

export const days = [
  "7월 1일",
  "7월 3일",
  "7월 9일",
  "7월 18일",
  "7월 26일",
  "8월 4일",
  "8월 16일",
  "8월 31일",
];
export const routes: Scene[][] = [
  [
    scene(
      "극장 앞 사진관",
      "영화제 자원봉사자 명찰을 만들러 나왔다. 자판기에서 사진 한 장이 더 나온다.",
      "네 컷 중에 마지막 사진은 왜 그렇게 웃었어요?",
      reply("그쪽이 렌즈 뒤에서 윙크했잖아요.", "윤슬이 사진 뒷면에 작은 눈웃음을 그려 건넸다.", 3, 0, true),
      reply(
        "웃는 얼굴 고르기 어려워요. 같이 볼래요?",
        "윤슬이 둘이 고른 사진에 동그라미를 쳐서 내게 건넸다.",
        1,
        2,
        true,
      ),
      reply("얼른 가죠. 다른 사람들 기다리겠어요.", "윤슬이 네 컷짜리 사진을 조용히 가방에 넣었다.", 0, 1),
    ),
    scene(
      "골목 어귀",
      "소나기가 쏟아진다. 우산은 하나, 카메라는 두 대. 저쪽에서 윤슬이 멈춰 선다.",
      "우리 그냥 여기서 비 그칠 때까지 사진이나 찍을까요?",
      reply(
        "내가 우산 들게요. 찍고 싶은 거 다 찍어요.",
        "내 어깨가 젖은 걸 본 윤슬이 우산을 내 쪽으로 기울였다.",
        1,
        3,
      ),
      reply(
        "이번엔 내가 찍어 줄게요. 한 장만 어때요?",
        "윤슬은 빗속에서 두 손으로 자기만 한 하트를 만들었다.",
        3,
        1,
      ),
      reply("이왕 젖었는데 극장까지 뛰어가요!", "우리는 둘 다 물웅덩이를 밟았다. 필름은 무사했다.", 2, 0),
    ),
    scene(
      "편집실",
      "윤슬이 전시용 사진을 추린다. 잘 나온 내 얼굴 옆에 졸다가 하품하는 사진도 있다.",
      "전시에 내고 싶은 게 있는데, 혹시 싫은 컷 있어요?",
      reply("그 하품 사진은 우리만 봐요.", "윤슬이 사진을 작은 봉투에 넣고 ‘우리만’이라고 적었다.", 2, 2),
      reply("사진 속 사람들이 먼저 보면 더 좋겠어요.", "두 사람은 허락을 구하는 짧은 편지부터 썼다.", 0, 3),
      reply("전시 제목을 ‘잠 못 든 밤’으로 할까요?", "한참 웃고 나서도 윤슬은 내 대답을 기다렸다.", 2, -1),
    ),
    scene(
      "야외 상영장",
      "상영 날, 인화한 사진에 빛이 샜다. 윤슬이 줄줄이 걸어 둔 사진을 걷기 시작한다.",
      "결국 다 망쳤네. 한 시간 뒤면 관객이 오는데.",
      reply(
        "남은 사진을 같이 고를까요? 옆에 있을게요.",
        "윤슬이 벽 한쪽을 가리켰다. 작은 전시가 다시 시작됐다.",
        1,
        3,
      ),
      reply(
        "우리 실루엣으로 빈자리를 채워 볼래요?",
        "빛바랜 사진 앞에 선 두 사람의 그림자가 한 장에 담겼다.",
        3,
        1,
      ),
      reply("다음에 또 기회가 있잖아요.", "윤슬은 한참 뒤에야 ‘오늘도 중요했어요’라고 답했다.", 0, -1),
    ),
    scene(
      "새벽 매표소",
      "마지막 관객이 돌아갔다. 윤슬이 주머니에서 작은 사진을 꺼낸다.",
      "처음 같이 찍은 그날, 기억나요?",
      reply("마지막 칸에서 눈이 마주쳤죠.", "서로의 손에 들린 사진을 대 보니 꼭 한 장이 됐다.", 2, 2, true),
      reply(
        "비 오던 날도 좋았어요. 또 걷고 싶어요.",
        "윤슬은 날씨 앱에서 비 오는 날을 찾아 동그라미 쳤다.",
        3,
        0,
      ),
      reply("그날 무슨 생각이었는지 말해 줄래요?", "‘처음으로, 나도 사진 속에 들어가고 싶었어요.’", 0, 3),
    ),
    scene(
      "옥상 난간",
      "가을부터 윤슬은 다른 도시에서 사진을 배운다. 옥상에 남은 건 둘뿐이다.",
      "앞으로는 한 달에 한 번밖에 못 볼지도 몰라요.",
      reply(
        "그럼 매달 서로의 동네를 한 장씩 보내요.",
        "이달의 첫 사진은 나란히 걸린 운동화 두 켤레였다.",
        2,
        2,
      ),
      reply("아직 여름이잖아요. 지금 한 장 더 찍어요.", "윤슬이 타이머를 켜고 내 어깨에 턱을 기댔다.", 3, 0),
      reply("연락하기 힘든 날엔 미리 말해 주기로 해요.", "윤슬이 달력에 바쁜 날짜를 표시했다.", 0, 3),
    ),
  ],
  [
    scene(
      "포구 방파제",
      "상영 전에 틀 동네 소리를 모으러 왔다. 도하가 헤드폰 한쪽을 건넨다.",
      "눈 감고 들어 봐요. 뭐가 제일 크게 들려요?",
      reply(
        "긴장한 내 심장 소리요.",
        "도하가 웃음을 터뜨렸다. 보내 준 녹음에 파도와 웃음소리가 섞여 있었다.",
        3,
        0,
        true,
      ),
      reply("물이 빠질 때 작은 돌들이 구르는 소리요.", "도하가 내 이름으로 파도 소리를 저장했다.", 1, 2, true),
      reply("잘 모르겠어요. 어디서부터 들으면 돼요?", "도하가 마이크에 달린 작은 버튼부터 가르쳐 줬다.", 0, 2),
    ),
    scene(
      "심야 영사실",
      "시험 상영이 끝났다. 도하가 아직도 잡음을 찾고 있다.",
      "똑같은 3초를 백 번이나 들었는데, 난 왜 계속 걸리지?",
      reply("난 문밖에서 들을게요. 관객인 것처럼.", "도하가 내게 처음으로 녹음기의 재생 버튼을 맡겼다.", 1, 3),
      reply(
        "그 소리로 우리만의 박자를 만들어 볼까요?",
        "손가락으로 탁자를 두드리며 한참 즉흥 연주를 했다.",
        3,
        1,
      ),
      reply("아무도 모를 거예요. 이만 나가요.", "도하는 혼자 남아 같은 3초를 다시 들었다.", 0, -1),
    ),
    scene(
      "해변의 버스 정류장",
      "버스가 오려면 15분. 도하가 휴대폰을 주머니에 넣는다.",
      "오늘은 다른 사람 말을 너무 많이 들었어요.",
      reply("말없이 옆에 앉아 아이스크림을 나눈다.", "차가 도착할 때쯤 도하의 어깨에서 힘이 풀렸다.", 1, 3),
      reply(
        "쪽지에 ‘내일 둘이서만 볼래요?’라고 쓴다.",
        "도하가 쪽지 한 귀퉁이에 크게 동그라미를 그렸다.",
        3,
        1,
      ),
      reply("그래도 내 얘기는 재밌을걸요?", "도하는 고개를 끄덕였지만 시선은 멀리 가 있었다.", 1, -1),
    ),
    scene(
      "야외 상영장",
      "첫 영화가 시작되는데 스피커 한쪽이 조용하다. 이미 관객이 웅성거린다.",
      "내가 선을 살펴볼 테니 2분만 벌어 줄래요?",
      reply(
        "미리 맞춰 둔 신호로 관객에게 상황을 알린다.",
        "도하가 두 손을 번쩍 들었다. 우리끼리의 ‘됐어!’였다.",
        0,
        3,
      ),
      reply(
        "관객과 손뼉으로 파도 소리를 낸다.",
        "스피커가 켜지고 손뼉 사이로 진짜 파도 소리가 흘러나왔다.",
        3,
        1,
      ),
      reply("따라가서 등을 비춰 준다.", "불빛은 도움이 됐지만 관객을 안내할 사람이 없었다.", 2, -1),
    ),
    scene(
      "종점 분식집",
      "도하가 상영 전 음향 파일을 만든다. 마지막 두 칸이 비어 있다.",
      "영화가 끝난 뒤에 딱 한 소리를 남긴다면?",
      reply(
        "처음 녹음했던, 돌멩이가 굴러가는 파도.",
        "두 사람은 처음 헤드폰을 나눠 꼈던 자세로 돌아갔다.",
        2,
        2,
        true,
      ),
      reply("같이 웃다가 숨을 들이쉬는 소리.", "마이크를 대자마자 둘 다 웃음이 터졌다.", 3, 0),
      reply("아예 비워 두고 관객에게 맡겨요.", "도하는 빈 구간에 ‘우리 동네’라는 제목을 달았다.", 0, 3),
    ),
    scene(
      "불 꺼진 극장",
      "도하는 내일부터 예전처럼 야간 근무로 돌아간다.",
      "내가 자는 시간에 보내는 메시지에도 답장이 필요해요?",
      reply(
        "일어나서 들어 줘요. 목소리를 남겨 둘게요.",
        "아침 여덟 시에 도착할 첫 번째 음성 편지를 예약했다.",
        2,
        2,
      ),
      reply("보고 싶을 땐 좋아하는 소리 하나만 보내요.", "도하가 그 자리에서 내 웃음소리를 녹음해 줬다.", 3, 0),
      reply("각자 편한 시간에 답하는 걸로 해요.", "도하의 메모장에 서로의 쉬는 날이 빠짐없이 적혔다.", 0, 3),
    ),
  ],
  [
    scene(
      "모퉁이 책방",
      "영화제 안내책자를 접는 중이다. 가온이 남은 종이로 책갈피를 만들고 있다.",
      "그쪽을 한 줄로 소개해 줄래요? 여기 써 드릴게요.",
      reply("오늘부터 이 책방에 자주 올 사람.", "가온이 책갈피 뒤편에 영업시간까지 써 줬다.", 3, 0, true),
      reply("맨 뒷장까지 넘겨야 알 수 있는 사람.", "가온은 내 문장 끝에 조그만 말줄임표를 그렸다.", 1, 2, true),
      reply("대신 가온 씨의 한 줄이 궁금해요.", "‘끝까지 못 읽은 책도 버리지 못하는 사람.’", 0, 2),
    ),
    scene(
      "시장 골목",
      "간판의 불이 하나둘 꺼진다. 가온은 내일 읽을 동화책을 고르느라 저녁을 놓쳤다.",
      "손님한테 잘 어울리는 책은 고르겠는데 내 밥은 참 어렵네요.",
      reply(
        "못 먹는 거 있어요? 두 가지 골라 볼게요.",
        "가온이 고른 칼국수엔 내 몫의 만두 두 알도 들어 있었다.",
        1,
        3,
      ),
      reply("오늘은 저랑 심야 데이트 어때요?", "가온은 가게 앞 메뉴판에 손가락으로 하트를 그렸다.", 3, 0),
      reply(
        "빵 하나 놓고 갈게요. 먼저 들어가요.",
        "다음 날 책방에 들르니 따뜻한 식빵 한 봉지가 기다렸다.",
        0,
        2,
      ),
    ),
    scene(
      "극장 휴게실",
      "영화제 낭독회 원고에 가온의 옛 연애 이야기가 한 줄 보인다.",
      "여기서부터는 좀 부끄러운데, 어디까지 읽을까요?",
      reply("내가 뒷줄에 앉아 있을게요. 편한 데까지만.", "가온은 다음 문단 첫 줄에 내 자리를 표시했다.", 1, 3),
      reply("이제 새 이야기를 같이 쓰고 싶어요.", "가온의 엄지손가락이 다음 장을 천천히 넘겼다.", 3, 0),
      reply("그 사람은 아직도 가끔 생각나요?", "가온은 원고를 덮고 물을 한 모금 마셨다.", 0, -1),
    ),
    scene(
      "야외 상영장",
      "낭독을 맡은 배우가 교통 체증에 갇혔다. 빈 마이크가 놓인 무대.",
      "둘이서 반씩 읽을까요? 내가 틀리면 어쩌죠?",
      reply("틀린 데부터 내가 이어서 읽을게요.", "가온이 긴 문장을 넘길 때마다 내가 다음 줄을 받았다.", 2, 2),
      reply("관객도 한 문장씩 참여시키면 어때요?", "낭독을 마친 가온이 내게 손바닥을 내밀었다.", 3, 1),
      reply("내가 혼자 끝낼게요. 앉아 있어요.", "가온은 객석에서 자기 대사를 소리 없이 따라 읽었다.", 0, -1),
    ),
    scene(
      "책방의 긴 탁자",
      "낭독회가 끝나고 가온이 원고를 내민다. 표지에 내 이름도 있다.",
      "둘이 쓴 책이라면 첫 문장으로 뭘 쓸래요?",
      reply("처음 건넨 책갈피의 한 줄이요.", "책갈피의 문장을 다시 읽자 두 사람은 동시에 웃었다.", 2, 2, true),
      reply("‘당신은 생각보다 쉽게 내일이 됐다.’", "가온이 책방 입구 유리문에 그 문장을 옮겨 적었다.", 3, 0),
      reply("아직 비워 둬요. 끝을 알고 나서 써요.", "가온이 여백에 연필을 꽂아 뒀다.", 0, 3),
    ),
    scene(
      "책방 문 앞",
      "가온이 가을부터 매주 일요일을 휴무로 바꾼다는 안내문을 붙인다.",
      "내 시간을 좀 찾으려는데, 막상 하루가 비니까 어색해요.",
      reply("한 달에 한 번은 같이 동네를 벗어나요.", "가온이 일요일 첫 기차 시간을 내게 보여 줬다.", 2, 2),
      reply("첫 일요일 점심은 내가 예약할래요.", "가온은 차마 웃음이 가시기 전에 고개부터 끄덕였다.", 3, 0),
      reply("먼저 혼자 쉬어 보고 연락 줘요.", "며칠 뒤 가온이 쉬는 날 읽은 책 한 권을 내밀었다.", 0, 3),
    ),
  ],
];

export const endings = [
  { title: "우리만의 시사회", clue: "첫날의 기념품을 함께 추억하고 옥상에서 데이트를 신청한 뒤 고백하기" },
  { title: "다음 계절의 연인", clue: "설렘과 신뢰를 모두 쌓고 솔직하게 고백하기" },
  { title: "한 걸음씩", clue: "조금 더 서로를 알아갈 시간 남기기" },
  { title: "가장 좋은 관객", clue: "친구로 다음 영화제를 기약하기" },
  { title: "엔딩 크레디트", clue: "마음을 서두르거나 이 여름을 추억으로 남기기" },
] as const;

const epilogues = [
  [
    "가을 첫날, 다른 도시에서 봉투가 왔다. 마지막 칸의 눈웃음이 담긴 사진 뒷면에 다음 넉 달의 기차표가 붙어 있었다.",
    "매달 한 번, 역 앞 사진관에서 새 사진을 찍었다. 윤슬은 마지막 칸마다 여전히 윙크를 한다.",
    "첫눈이 내리면 다시 그 골목을 걷기로 했다. 휴대폰 사진첩에는 둘이 같이 고른 지도 한 장이 남았다.",
    "이듬해 우리는 새 봉사자들의 사진을 나란히 걸었다. 한가운데엔 모두가 하품하는 단체 사진도 있었다.",
    "기차가 떠나는 날 윤슬이 내 사진을 돌려줬다. 그 여름 내가 얼마나 크게 웃었는지 처음 알았다.",
  ],
  [
    "도하가 양쪽 이어폰에 하나씩 다른 파도를 넣어 보냈다. 나란히 귀를 맞대야 둘의 웃음소리가 들렸다.",
    "우리가 처음으로 함께 산 건 이어폰 분배기였다. 쉬는 날 아침에는 잠이 덜 깬 목소리로 영화를 골랐다.",
    "정류장에 함께 앉아 있는 시간이 조금씩 길어졌다. 어느 저녁엔 두 사람 모두 첫 버스를 보내 버렸다.",
    "새 영화제의 시작은 3초간의 침묵이다. 도하가 선물한 그 시간에 나는 객석에서 손뼉을 세 번 친다.",
    "두 사람은 각자의 막차를 탔다. 종종 바다를 지날 때면 헤드폰 없이도 작은 돌멩이 소리가 들렸다.",
  ],
  [
    "첫 문장이 적힌 책갈피를 나란히 놓았다. 책방에서 단 두 부만 찍은 작은 책, 그 뒷장에 우리는 서로의 내일을 썼다.",
    "일요일마다 번갈아 읽을 책을 골랐다. 내 책마다 가온이 쓴 짧은 연애편지가 숨어 있었다.",
    "책방에는 두 사람의 단골 자리가 생겼다. 일요일 점심엔 가끔 문을 닫은 그 자리에서 난생처음 쓴 글을 읽었다.",
    "다음 낭독회 사회를 맡아 달라는 연락이 왔다. 가온이 내 목소리에 어울리는 긴 문장을 한가득 골라 놓았다.",
    "돌아오는 버스에서 가온의 첫 원고를 다시 읽었다. 마지막 페이지는 비어 있었고 나는 조용히 그 장을 덮었다.",
  ],
];

export const lastChoices = [
  "오늘부터 우리, 연인으로 만나 볼래요?",
  "천천히 알아가고 싶어요. 다음 주에도 만날래요?",
  "내년에도 좋은 친구로 같이 일해요.",
  "이 여름은 여기까지 간직할게요.",
];

export const turnCount = days.length;
// A detour taken on the second evening changes the next scene and its choices.
const detours = [
  scene(
    "빨래방",
    "소나기가 그친 지 일주일. 얼룩이 안 빠지는 운동화를 들고 윤슬과 빨래방에 왔다.",
    "사실 그날 뛰고 싶진 않았거든요. 말하는 게 좀 늦었네요.",
    reply("내가 먼저 물어봤어야 했어요. 미안해요.", "윤슬이 마른 운동화를 꺼내며 내 손등을 톡 쳤다.", 1, 3),
    reply("따뜻한 차 한 잔 하면서 쉬다 갈까요?", "건조기가 멎을 때까지 우리는 창밖을 보며 손을 녹였다.", 2, 1),
    reply("그래도 생각보다 잘 뛰던걸요?", "윤슬은 고개를 돌려 신발 끈을 단단히 묶었다.", 1, -1),
  ),
  scene(
    "밤샘 영사실",
    "지난주에 그냥 넘기자던 그 소리. 영사실 문을 여니 또 그 대목이다.",
    "어젯밤에도 결국 못 잡았어요. 아무도 모를 거라는 말, 조금 서운했어요.",
    reply(
      "나도 제대로 들어 볼게요. 가르쳐 줄래요?",
      "책상 밑 낡은 선이 문제였다. 도하는 그 선을 기념으로 묶어 줬다.",
      1,
      3,
    ),
    reply("마음이 쓰여서 간식이라도 사 왔어요.", "도하는 한참 웃더니 내 몫의 단팥빵을 떼어 줬다.", 2, 1),
    reply("진짜 아무도 모르던데요.", "자리를 뜨는 내 뒤로 헤드폰을 쓰는 소리가 났다.", 0, -1),
  ),
  scene(
    "아침 빵집",
    "며칠 전 가온이 건넨 따끈한 식빵을 사러 왔다. 앞에 선 사람도 가온이다.",
    "우리 이러다 매일 같은 시간에 만나는 거 아니에요?",
    reply("내일도 이 시간에요. 두 사람 몫을 살게요.", "가온이 내일 일정을 비워 뒀다.", 3, 1),
    reply("가끔은 같이 천천히 먹고 가면 좋겠어요.", "아침 해가 닿는 창가 자리에 둘이 나란히 앉았다.", 2, 2),
    reply("오늘은 급해서요. 나중에 연락할게요.", "그날 오후 가온에게서 빵집 휴무일이 적힌 쪽지가 왔다.", 0, 1),
  ),
];
// Trust unlocks the projection booth and its crew. Collecting a personal keepsake
// independently opens the vault on the fifth evening.
export const guestNames = ["린 감독", "상우 기사", "예원 작가"];
const crewReplies = [
  reply(
    "린 감독과 빈 벽에 사진을 영사한다.",
    "린 감독 덕에 망친 사진이 처음으로 큰 화면에 걸렸다. 윤슬이 내 손을 잡았다.",
    3,
    2,
  ),
  reply(
    "상우 기사와 관객석 뒤의 보조 스피커를 켠다.",
    "첫 음이 울릴 때 도하가 내게 윙크했다. 상우 기사가 둘을 보고 씩 웃었다.",
    3,
    2,
  ),
  reply(
    "예원 작가에게 함께 세 목소리로 읽자고 청한다.",
    "세 목소리가 겹쳤다. 마지막 문장은 가온과 내게 남겨졌다.",
    3,
    2,
  ),
];
const vaultReplies = [
  reply(
    "필름 보관실에서 네 컷 사진을 함께 현상한다.",
    "처음 본 마지막 칸, 윤슬의 시선은 렌즈가 아닌 나를 향하고 있었다.",
    3,
    2,
    true,
  ),
  reply(
    "필름 보관실에서 파도 녹음의 뒷부분을 튼다.",
    "내가 떠난 뒤 도하의 한마디가 남아 있었다. ‘내일도 같이 걷고 싶다.’",
    3,
    2,
    true,
  ),
  reply(
    "필름 보관실에서 손글씨 책갈피의 접힌 뒷장을 편다.",
    "가온이 나와 함께 읽을 책을 이미 다섯 권이나 적어 뒀다.",
    3,
    2,
    true,
  ),
];
const terraceReplies = [
  reply(
    "둘만의 옥상에서 필름으로 첫 데이트 초대장을 만든다.",
    "윤슬은 표에 ‘두 사람 모두 입장 완료’라고 도장을 찍었다.",
    3,
    2,
  ),
  reply("둘만의 옥상에서 첫 데이트 초대 방송을 녹음한다.", "도하는 조그맣게 ‘수신 완료’라고 답했다.", 3, 2),
  reply(
    "둘만의 옥상에서 첫 데이트 초대장을 함께 접는다.",
    "가온은 종이비행기를 접어 내 손에 착륙시켰다.",
    3,
    2,
  ),
];
export const loveGoals = [
  "대화할 동료를 고르세요. 영화제가 끝나도 친구로 지낼 수 있어요.",
  "첫날의 기념품을 받으면 숨은 쪽지를 읽고 나중에 필름 보관실에 갈 수 있어요.",
  "상영 날 전까지 신뢰 4를 모으면 동료에게 도움을 청할 수 있어요.",
  "오늘까지 신뢰 4를 쌓으면 {동료}에게 상영 날 도움을 청할 수 있어요.",
  "다음 만남에서는 첫날의 기념품으로 보관실에 갈 수 있어요.",
  "설렘 8과 신뢰 6을 채우면 둘만의 옥상 초대가 열려요.",
  "설렘 7과 신뢰 6을 채운 뒤 마음을 전하면 연인이 될 수 있어요.",
  "마지막 답을 고르면 두 사람의 결말이 필름첩에 남아요.",
];

export const backOfKeepsake = [
  [
    "사진 속 윤슬이 두 손으로 몰래 가리킨 건 나였다.",
    "고이 접힌 필름에 작은 글씨가 보인다. ‘나도 같이 찍히고 싶었던 사람.’",
  ],
  [
    "파도 사이로 누가 웃는 소리가 난다. 도하가 웃으면 이렇게 맑은 소리가 나는구나.",
    "녹음 끝에 한 줄이 더 있다. ‘왼쪽 이어폰은 이제 당신 자리.’",
  ],
  [
    "가온의 책갈피에 희미한 연필 자국이 있다. ‘내일도 와 줘요.’",
    "책갈피 뒤에 날짜가 하나 더 있다. ‘우리의 다음 장은 언제로 할까요?’",
  ],
];

export const quietGoals = [
  loveGoals[0],
  loveGoals[1],
  "상영 준비를 함께하면 든든한 동료가 생겨요.",
  "서로 믿고 준비하면 {동료}에게 상영 날 도움을 청할 수 있어요.",
  loveGoals[4],
  "마음이 가까워지면 둘만의 옥상 초대가 열려요.",
  "두 사람의 속도를 생각하며 마지막 약속을 골라요.",
  loveGoals[7],
];
function getScene(history: number[], turn: number) {
  const route = history[0] ?? 0;
  if (turn === 3 && history[2] === 2) return detours[route];
  const base = routes[route][turn - 1];
  if (turn === 5 && history[1] === 2) {
    return {
      ...base,
      line: [
        "처음 같이 웃던 순간이 생각나요?",
        "그날 바닷가 기억나요? 마지막에 어떤 소리를 남길까요?",
        "첫 만남부터 쓴다면, 어떤 문장으로 시작할까요?",
      ][route],
      replies: [
        reply("사실 자세히는 기억이 안 나요.", "우리는 서로 조금씩 다르게 기억한 첫날의 얘기를 나눴다.", 1, 1),
        ...base.replies.slice(1),
      ],
    };
  }
  return base;
}

export function loveState(history: number[]) {
  const route = history[0] ?? 0;
  const partner = cast[route];
  const memories: Reply[] = [];
  let spark = 0,
    trust = 0;
  let trustChange = 0;
  let current: Scene | undefined;
  let crew = false;
  const turn = history.length;
  for (let i = 1; i <= Math.min(turn, turnCount - 2); i++) {
    current = getScene(history, i);
    let bonus: Reply | undefined;
    if (i === 4 && trust >= 4) {
      crew = true;
      bonus = crewReplies[route];
    }
    if (i === 5 && memories[0]?.recollect) bonus = vaultReplies[route];
    if (i === 6 && spark >= 8 && trust >= 6) bonus = terraceReplies[route];
    if (bonus) current = { ...current, replies: [...current.replies, bonus] };
    if (i === turn) break;
    const item: Reply = current.replies[history[i]];
    if (!item) throw new RangeError("잠긴 선택입니다.");
    memories.push(item);
    spark = Math.max(0, spark + item.spark);
    trustChange = Math.max(-trust, item.trust);
    trust += trustChange;
  }
  const keepsake = !!memories[0]?.recollect;
  const remembered = keepsake && !!memories[4]?.recollect;
  if (turn >= turnCount - 1) current = undefined;
  let ending = null;
  if (turn === turnCount) {
    const last = history[turnCount - 1];
    let index: number;
    if (last === 3) index = 4;
    else if (last === 2) index = 3;
    else if (last === 1) index = 2;
    else if (remembered && history[6] === 3) index = 0;
    else if (spark >= 7 && trust >= 6) index = 1;
    else if (trust >= 5) index = 2;
    else index = 4;
    const note =
      last !== 0
        ? [
            [
              "“좋아요. 다음 주엔 카메라 두고 나갈게요.”",
              "“그럼 다음 단체 사진엔 꼭 같이 서요.”",
              "“우리 사진은 내가 잘 보관할게요.”",
            ],
            [
              "“다음 주엔 버스 말고 걸어서 갈까요?”",
              "“좋아요. 내년에도 음향은 내가 맡을게요.”",
              "“마지막 파도는 같이 듣고 가요.”",
            ],
            [
              "“일요일엔 책방 앞에서 봐요.”",
              "“그럼 낭독회 사회자는 벌써 정해졌네요.”",
              "“오늘 읽은 데까지만 접어 둘게요.”",
            ],
          ][route][last - 1]
        : [
            "“나도요. 사실 먼저 보여 주고 싶은 게 있어요.”",
            "“내일도, 모레도, 제일 먼저 만나고 싶어요.”",
            "“좋아하지만 아직 시간이 조금 필요해요.”",
            "",
            "“미안해요. 내 마음은 아직 같은 곳에 있지 않아요.”",
          ][index];
    const score = Math.min(100, 3 * (spark + trust) + 2 * Math.min(spark, trust) + (remembered ? 12 : 0));
    ending = {
      ...endings[index],
      id: route * endings.length + index,
      score,
      note,
      story: epilogues[route][index],
    };
  }
  const previous = memories.at(-1);
  return {
    route,
    turn,
    partner,
    current,
    spark,
    trust,
    trustChange,
    previous,
    memories,
    keepsake,
    remembered,
    ending,
    crew,
  };
}

export type LoveSave = {
  history: number[];
  cuts?: number[];
  prints?: number[];
  album: number[];
  best: number;
  runs: number;
};
export const freshLove: LoveSave = { history: [], album: [], best: 0, runs: 0 };
export function chooseLove(save: LoveSave, index: number, stamp = 0): LoveSave {
  const turn = save.history.length;
  if (
    turn >= turnCount ||
    !validChoice(index, turn) ||
    (turn > 0 && turn < turnCount - 1 && !loveState(save.history).current?.replies[index])
  )
    return save;
  const history = [...save.history, index];
  const ending = loveState(history).ending;
  const prints = [...(save.prints ?? save.history.map(() => 0)), stamp % 8];
  const cuts = [...(save.cuts ?? save.history.map(() => 0)), Math.floor(stamp / 8)];
  return ending
    ? {
        history,
        prints,
        cuts,
        runs: save.runs + 1,
        best: Math.max(save.best, ending.score),
        album: [...new Set([...save.album, ending.id])],
      }
    : { ...save, history, prints, cuts };
}

const integer = (input: unknown, limit: number): input is number =>
  Number.isSafeInteger(input) && (input as number) >= 0 && (input as number) < limit;
const validChoice = (value: number, i: number) => integer(value, i >= 4 ? lastChoices.length : cast.length);
export function readLove(raw: string | null): LoveSave {
  if (!raw) return freshLove;
  try {
    const saved: LoveSave = JSON.parse(raw);
    if (
      Array.isArray(saved.history) &&
      saved.history.length <= turnCount &&
      saved.history.every(validChoice) &&
      (saved.cuts === undefined ||
        (Array.isArray(saved.cuts) &&
          saved.cuts.length === saved.history.length &&
          saved.cuts.every(
            (v, i) => integer(v, 10) && (v === 0 || ([2, 4, 6].includes(i) && ![1, 5, 9].includes(v))),
          ))) &&
      (saved.prints === undefined ||
        (Array.isArray(saved.prints) &&
          saved.prints.length === saved.history.length &&
          saved.prints.every((v) => integer(v, 8)))) &&
      Array.isArray(saved.album) &&
      saved.album.every((n) => integer(n, cast.length * endings.length)) &&
      integer(saved.best, 101) &&
      integer(saved.runs, Number.MAX_SAFE_INTEGER)
    ) {
      loveState(saved.history);
      return { ...saved, album: [...new Set(saved.album)] };
    }
  } catch {
    /* A stale or truncated save must never block a new story. */
  }
  return freshLove;
}
