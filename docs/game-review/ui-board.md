# 보드게임 100종에서 읽은 조작과 정보 배치

다계산에서 먼저 확인할 것은 **플레이어가 규칙을 다시 찾지 않고도 어디에 손댈지, 그 뒤 무엇이 바뀌었는지 알아차리는가**다. 같은 화면에 현재 행동과 완료 표식이 있으면 글을 덜 읽고도 이어갈 수 있다는 가설을 세웠다. 일곱 게임마다 관찰할 장면은 다르다.

## 어느 자료까지 대조했나

- [기존 100종 목록](board-100.md)의 BGG ID를 [TidyTuesday가 보관한 2022년 공개 자료](https://github.com/rfordatascience/tidytuesday/blob/main/data/2022/2022-01-25/readme.md)의 [상세 표](https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2022/2022-01-25/details.csv)에 연결했다. `id` 중복 0건, `primary`와 제목이 맞는 항목 100건, `boardgamemechanic`을 정렬해 [기존 태그](board-tags.json)와 대조한 결과 일치 100건이다. 순위와 적용 게임은 원래 표에서 가져왔다.
- 모든 행에서 `description`의 규칙 설명을 다시 읽었다. 추가로 **16종은 출판사의 규칙서, 4종은 출판사의 게임 소개**에서 관련 항목을 확인하고 해당 행에 링크했다. 번역판과 개정판은 구성품이나 용어가 다를 수 있다. 작품 이름은 해당 BGG 항목으로 연결된다. ‘공개 설명’으로 표시한 80개 행의 근거는 위 상세 표의 같은 ID다.
- 실제로 100개 상자를 열어 조작하거나 이용자의 시선과 반응을 측정하지는 않았다. 아래 ‘자료에서 확인한 규칙’에는 여러 출처를 합친 내용도 있다. ‘다계산에서 시험할 제안’은 설계자의 해석이다. 후보 중 어느 것을 선택해 구현했는지는 코드와 플레이 검수에서 따로 확인한다.

## 관찰한 규칙과 설계 판단을 나눠 읽기

**규칙의 빈도.** 같은 게임에 태그가 여러 개 붙는다. 100종 중 세트 수집 41종, 손패 관리 35종, 일꾼 배치 34종, 타일 배치 28종, 교통망·경로 구축 20종이다. 각 태그 이름을 그대로 세었다. 이 수치로 화면에 진행 막대가 몇 번 등장했는지는 알 수 없다.

**설계 후보의 빈도.** 게임마다 가장 실험해 볼 만한 질문 하나를 골랐다. ‘진행’은 현재 단계, ‘선택’은 대안 비교, ‘예고’는 앞으로 닥칠 조건, ‘누적’은 시간이 지나도 남는 변화, ‘연결’은 둘 사이의 길과 인접 관계, ‘위치’는 특정 칸의 적합성, ‘분업’은 담당자 구별이다. 합계가 100이 되도록 한 번씩만 분류했다. 여러 관점이 겹치면 다른 분류도 가능하다.

| 다계산 | 진행 | 선택 | 예고 | 누적 | 연결 | 위치 | 분업 | 합계 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 붕어빵 | 3 | 5 | 3 | 4 | 0 | 0 | 2 | 17 |
| 직장 | 5 | 3 | 2 | 3 | 2 | 2 | 3 | 20 |
| 내 집 | 2 | 4 | 0 | 2 | 4 | 11 | 0 | 23 |
| 딜러 | 2 | 0 | 0 | 1 | 3 | 1 | 1 | 8 |
| 치킨 | 2 | 2 | 1 | 0 | 0 | 0 | 3 | 8 |
| 연애 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 2 |
| 인생 | 2 | 2 | 9 | 2 | 5 | 0 | 2 | 22 |
| 합계 | 16 | 16 | 15 | 14 | 14 | 14 | 11 | 100 |

### 바로 대조할 장면

- **현재 단계와 끝난 일.** Brass: Birmingham에서 뒤집은 타일과 뒤집기 전 타일은 같은 자리에 놓이고 윗부분과 기호가 바뀐다. Mombasa에서는 사용 여부에 따라 카드의 위치까지 옮긴다. 엄지가 같은 자리를 빠르게 반복하는 붕어빵은 완료 표시가 제자리에 남아야 유리하다. 반대로 이미 마친 사무실 일은 따로 모아도 된다.
- **선택과 예고.** 7 Wonders Duel은 가려진 카드가 드러나면 새 후보가 된다. Grand Austria Hotel에서는 행동 칸에 모인 주사위 개수가 그 선택의 효과까지 바꾼다. 지금 누를 수 있는지와 누르면 무엇을 얻는지를 같은 자리에서 알려 주되, 아직 먼 목표까지 한꺼번에 펼치지 않는다.
- **위치와 연결.** Cascadia는 놓을 수 있는 동물의 종류를 칸에서 읽고, Ticket to Ride는 두 끝점을 잇는 경로를 판 위에서 추적한다. 가구 하나를 놓을 때는 맞는 칸을, 관을 돌릴 때는 연결된 부분과 막힌 끝을 따로 보여 주는 편이 적합하다. Calico의 색과 패턴처럼 중요한 차이를 두 가지 단서로 표현한다.
- **분업과 누적.** Viticulture의 일꾼과 방문객은 역할이 다르고 Splendor의 개발 보너스는 계속 보인다. 치킨집에서 직원에게 맡긴 주문을 내 차례와 구분하고, 연애에서는 편집한 사진이 어디에 남았는지 한 컷으로 알리는 방식을 시험한다. 보드게임 중 연애에 연결한 작품은 두 종뿐이라 관계·대사 검수는 [별도 비교 자료](love-life-text.md)와 함께 본다.

## 작품별 근거와 적용 후보

| 순위 | 작품 | 우선 질문 | 자료에서 확인한 규칙 | 근거 | 대상 | 다계산에서 시험할 제안 |
| ---: | --- | --- | --- | --- | --- | --- |
| 2 | [Pandemic Legacy: Season 1](https://boardgamegeek.com/boardgame/161936) | 진행 | 한 차례에 네 행동을 나눠 쓰고 이동과 치료도 각각 행동을 차지한다 | 공개 설명 | 인생 | 한 시절에 끝낸 심부름과 아직 들를 곳을 나란히 표시한다 |
| 3 | [Brass: Birmingham](https://boardgamegeek.com/boardgame/224517) | 진행 | 뒤집은 산업 타일은 검은 윗면과 점수 기호로 완료 상태를 드러낸다 | [규칙서](https://files.roxley.com/Brass-Birmingham-Rulebook-2018.11.20-highlights.pdf#page=8) | 붕어빵 | 도장 획득 시 같은 칸을 뒤집듯 바꾸고 모양으로도 완료를 남긴다 |
| 4 | [Terraforming Mars](https://boardgamegeek.com/boardgame/167791) | 선택 | 사업 카드를 손에 넣는 값과 실제로 실행하는 값이 다르다 | 공개 설명 | 내 집 | 집 계약금과 매 계절의 부담을 서로 다른 제목 아래 비교한다 |
| 5 | [Twilight Imperium: Fourth Edition](https://boardgamegeek.com/boardgame/233078) | 예고 | 전략 카드 한 장이 이번 라운드의 순서와 전용 행동을 함께 정한다 | 공개 설명 | 인생 | 분기역 표지에 지금 갈 길과 다음 역에서 얻을 것을 함께 싣는다 |
| 7 | [Gaia Project](https://boardgamegeek.com/boardgame/220308) | 누적 | 연구가 기술 발전과 추가 보상으로 이어진다 | 공개 설명 | 붕어빵 | 화구를 고를 때 다음 확장에서 바뀔 틀 한 칸을 미리 그린다 |
| 9 | [Through the Ages: A New Story of Civilization](https://boardgamegeek.com/boardgame/182028) | 예고 | 기술 발견과 인력 확보와 건설에 서로 다른 자원이 필요하다 | 공개 설명 | 직장 | 승진이 막힌 이유를 실력·신뢰 중 부족한 항목으로 좁힌다 |
| 11 | [Spirit Island](https://boardgamegeek.com/boardgame/162886) | 예고 | 탐사한 땅은 다음 차례에 건설 대상이 된다 | 공개 설명 | 치킨 | 현재 조리 건 옆에 다음 포장 요구를 작은 그림으로 예고한다 |
| 12 | [Great Western Trail](https://boardgamegeek.com/boardgame/193738) | 연결 | 가축 이동 중 길가의 건물을 활용하고 도착 후 철도로 보낸다 | 공개 설명 | 딜러 | 시운전 도로 끝과 정비 시작점을 한 동선으로 읽히게 한다 |
| 14 | [Scythe](https://boardgamegeek.com/boardgame/169786) | 누적 | 행동을 개선하면 같은 행동의 효율이 달라진다 | [제작사](https://store.stonemaiergames.com/products/scythe) | 직장 | 동료가 자동으로 맡은 작업은 순서표에서 담당자 이름으로 바꾼다 |
| 15 | [The Castles of Burgundy](https://boardgamegeek.com/boardgame/84876) | 위치 | 눈금에 맞는 창고에서 타일을 가져와 대기시킨 뒤 맞는 칸에 놓는다 | 공개 설명 | 내 집 | 고른 가구와 놓을 수 있는 칸에 같은 윤곽을 준다 |
| 16 | [7 Wonders Duel](https://boardgamegeek.com/boardgame/173346) | 선택 | 다른 카드가 덮지 않은 카드만 꺼내며 드러난 카드를 공개한다 | [규칙서](https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/en/7du-rules-us-15990558193s5I6.pdf#page=10) | 인생 | 아직 갈 수 없는 길에는 언제 열릴지만 적고 지금 가능한 선택지를 앞세운다 |
| 18 | [Terra Mystica](https://boardgamegeek.com/boardgame/120677) | 누적 | 주거지 등 건물 종류에 따라 이후 받을 자원이 달라진다 | 공개 설명 | 내 집 | 방을 꾸미기 전 새로 생길 활동을 해당 방 이름 바로 아래에 둔다 |
| 19 | [Concordia](https://boardgamegeek.com/boardgame/124361) | 선택 | 카드 한 장으로 행동을 고르고 끝에는 획득한 카드로 점수를 얻는다 | 공개 설명 | 직장 | 프로젝트에 지금 할 일과 경력에 남을 성과를 두 줄로 구분한다 |
| 20 | [Brass: Lancashire](https://boardgamegeek.com/boardgame/28720) | 진행 | 운하와 철도 시대가 끝날 때마다 정산한다 | 공개 설명 | 붕어빵 | 오늘 마감과 나흘 겨울장 결과의 위치와 제목을 다르게 둔다 |
| 22 | [A Feast for Odin](https://boardgamegeek.com/boardgame/177736) | 위치 | 개인판의 빈 공간을 덮고 섬으로 확장할 때 새 부담이 생긴다 | 공개 설명 | 내 집 | 집 안에서 아직 비어 있는 칸을 강조해 추가 배치를 유도한다 |
| 23 | [Wingspan](https://boardgamegeek.com/boardgame/266192) | 누적 | 새가 서식지에 들어갈수록 그곳에서 일어나는 효과가 이어진다 | [제작사](https://store.stonemaiergames.com/products/wingspan) | 붕어빵 | 한 줄에 함께 팔 수 있는 초록 틀을 같은 테두리로 묶는다 |
| 25 | [Viticulture Essential Edition](https://boardgamegeek.com/boardgame/183394) | 분업 | 일꾼과 방문객이 맡는 일이 다르고 와인 주문을 채운다 | [제작사](https://store.stonemaiergames.com/collections/all/products/viticulture-essential-edition) | 붕어빵 | 일손 호출 버튼에 진우와 나래의 역할과 횟수를 붙인다 |
| 26 | [Root](https://boardgamegeek.com/boardgame/237182) | 분업 | 세력마다 별도 행동 절차가 있고 하루를 세 시기로 나눈다 | [규칙서](https://rules.ledergames.com/?product=root) | 인생 | 동행인마다 편지와 소포 중 어떤 행동을 돕는지 곁에 표시한다 |
| 27 | [Orléans](https://boardgamegeek.com/boardgame/164928) | 분업 | 기사와 장인과 학자 등 직종마다 제공하는 기능이 다르다 | 공개 설명 | 직장 | 직원 모양과 맡은 작업 기호를 한 쌍으로 유지한다 |
| 29 | [Everdell](https://boardgamegeek.com/boardgame/199792) | 위치 | 건물과 주민으로 꾸미는 도시에는 열다섯 장 제한이 있다 | 공개 설명 | 내 집 | 방의 남은 자리와 교체할 물건을 한 판 안에서 비교한다 |
| 31 | [Puerto Rico](https://boardgamegeek.com/boardgame/3076) | 분업 | 총독 표식이 넘어가고 역할을 먼저 고를 사람이 바뀐다 | 공개 설명 | 직장 | 동료 차례가 끝나면 내 담당 책상에 같은 지시 기호를 옮긴다 |
| 32 | [Food Chain Magnate](https://boardgamegeek.com/boardgame/175914) | 분업 | 회사의 인력 조직을 카드로 구성한다 | 공개 설명 | 붕어빵 | 직원 소개를 급한 틀 부족과 주문 포장이라는 실제 상황에 붙인다 |
| 33 | [Caverna: The Cave Farmers](https://boardgamegeek.com/boardgame/102794) | 위치 | 동굴에 광산을 만들고 자원을 찾는다 | 공개 설명 | 내 집 | 수리 가능한 곳을 방 그림 위에 표시하고 조작 후 그 자리에서 변화를 알린다 |
| 34 | [Lost Ruins of Arnak](https://boardgamegeek.com/boardgame/312484) | 예고 | 탐험으로 새로운 일꾼 행동 장소가 생기고 조사 보너스가 놓인다 | [규칙서](https://filemanager.czechgames.com/storage/files/lost-ruins-of-arnak/rules/lost-ruins-of-arnak-rules-en.pdf#page=5) | 인생 | 다음에 바뀔 역 하나와 열릴 활동 하나를 짝으로 노출한다 |
| 36 | [Agricola](https://boardgamegeek.com/boardgame/31260) | 분업 | 시작 시 두 가족 말이 각자 한 행동을 맡는다 | 공개 설명 | 치킨 | 솔이 처리한 주문과 내가 맞춰야 할 주문의 경계를 표시한다 |
| 38 | [Eclipse: Second Dawn for the Galaxy](https://boardgamegeek.com/boardgame/246900) | 누적 | 개정판에서 그래픽을 바꾸면서도 전작 기호 체계를 유지했다 | 공개 설명 | 딜러 | 주간에서 야간으로 넘어가도 문과 장애물 모양의 뜻을 유지한다 |
| 40 | [Maracaibo](https://boardgamegeek.com/boardgame/276025) | 연결 | 순환 항로의 도시마다 행동과 납품 기회가 다르다 | 공개 설명 | 인생 | 소포를 든 뒤에만 배달할 역 표식과 목적지 방향을 드러낸다 |
| 42 | [Pandemic Legacy: Season 2](https://boardgamegeek.com/boardgame/221107) | 누적 | 일부 행동이 이후 판에도 영향을 미친다 | 공개 설명 | 인생 | 여정을 새로 시작할 때 직전 결말로 남은 변화만 따로 알린다 |
| 44 | [Barrage](https://boardgamegeek.com/boardgame/251247) | 진행 | 건설 바퀴가 한 바퀴 돌아야 투입한 기계와 자원을 되찾는다 | 공개 설명 | 직장 | 맡긴 원고가 돌아오기까지 남은 공정을 빈 칸 수로 알려 준다 |
| 45 | [Underwater Cities](https://boardgamegeek.com/boardgame/247763) | 위치 | 카드 색을 행동 칸과 맞추면 두 효과를 함께 얻는다 | 공개 설명 | 내 집 | 이웃 부탁과 배치 보너스가 겹치는 자리에 별과 선을 겹쳐 표시한다 |
| 46 | [Anachrony](https://boardgamegeek.com/boardgame/185343) | 예고 | 지난 차례를 연표에 기록해 대재앙까지 남은 시간을 읽는다 | 공개 설명 | 붕어빵 | 나흘 중 현재 일자와 결승이 얼마나 남았는지 한 줄에서 구별한다 |
| 47 | [Tzolk'in: The Mayan Calendar](https://boardgamegeek.com/boardgame/126163) | 진행 | 톱니바퀴가 돌면 같은 일꾼이 다른 행동 지점에 이른다 | 공개 설명 | 치킨 | 익힘 표시 위에 지금 건질 구간과 곧 지나칠 경계를 함께 그린다 |
| 48 | [Power Grid](https://boardgamegeek.com/boardgame/2651) | 선택 | 원자재 시장 가격이 움직이고 발전소 경매를 진행한다 | 공개 설명 | 붕어빵 | 도매가 변동과 내가 바꿀 판매가를 이웃하게 두되 조작 손잡이는 후자에만 둔다 |
| 50 | [Pax Pamir: Second Edition](https://boardgamegeek.com/boardgame/256960) | 예고 | 앞에 놓은 카드 열과 별개로 우세 판정 카드가 평가를 촉발한다 | 공개 설명 | 인생 | 지금까지의 선택과 평가가 이뤄질 나이를 다른 표식으로 구분한다 |
| 52 | [Clans of Caledonia](https://boardgamegeek.com/boardgame/216132) | 예고 | 매 라운드 해당 득점 타일이 그때의 보상을 정한다 | 공개 설명 | 붕어빵 | 겨울장 날짜 옆에 오늘만 바뀐 도장 조건을 고정한다 |
| 55 | [Le Havre](https://boardgamegeek.com/boardgame/35677) | 선택 | 새 상품이 놓이면 한 종류를 모두 가져가거나 건물을 쓴다 | 공개 설명 | 붕어빵 | 구울 틀 묶음과 남은 일손을 동시에 보고 선택하게 한다 |
| 56 | [On Mars](https://boardgamegeek.com/boardgame/184267) | 위치 | 판의 어느 쪽에 있는지에 따라 가능한 행동이 달라진다 | 공개 설명 | 직장 | 현재 층에서 실제로 쓸 수 있는 기계만 표시한다 |
| 57 | [The Gallerist](https://boardgamegeek.com/boardgame/125153) | 누적 | 작품을 사서 전시하고 예술가의 평판을 키운다 | 공개 설명 | 연애 | 편집 뒤 완성된 판본을 영화관에 남기는 짧은 기록을 보여 준다 |
| 60 | [Lisboa](https://boardgamegeek.com/boardgame/161533) | 연결 | 건물은 상점의 득점에, 상점은 수입에 영향을 준다 | 공개 설명 | 내 집 | 가구를 고르면 붙어 있는 가구 가운데 보너스에 관여할 이웃만 잇는다 |
| 66 | [Fields of Arle](https://boardgamegeek.com/boardgame/159675) | 선택 | 도구를 늘리는 일과 소나 운송 수단을 키우는 일이 나뉜다 | 공개 설명 | 내 집 | 꾸미기와 계절 활동은 시간이 지나는 쪽에만 달력 기호를 둔다 |
| 68 | [Race for the Galaxy](https://boardgamegeek.com/boardgame/28143) | 진행 | 선택된 역할에 대응하는 단계만 이번 라운드에 실행한다 | 공개 설명 | 치킨 | 매장과 단체 주문에 따라 실제로 거칠 조리·서빙 단계만 보여 준다 |
| 69 | [Robinson Crusoe: Adventures on the Cursed Island](https://boardgamegeek.com/boardgame/121921) | 예고 | 여섯 시나리오의 목표와 사건 카드의 결과가 구별된다 | 공개 설명 | 인생 | 삶의 큰 목표를 유지하며 당장 생긴 사건은 장면 가까이 둔다 |
| 72 | [The Voyages of Marco Polo](https://boardgamegeek.com/boardgame/171623) | 누적 | 방문 도시에 교역소를 놓으면 이후에도 행동과 자원을 얻는다 | 공개 설명 | 인생 | 이미 들른 역에는 그곳에서 얻은 동행이나 기억의 흔적을 남긴다 |
| 73 | [7 Wonders](https://boardgamegeek.com/boardgame/68448) | 진행 | 건설한 건물은 판 위에 놓고 불가사의 단계는 개인판의 해당 비용으로 짓는다 | [규칙서](https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders/en/sev-en02-rules-1716388903zBEZx.pdf#page=4) | 직장 | 승진의 다음 한 칸에 필요한 조건을 적고 지나온 직급은 줄여 둔다 |
| 74 | [Five Tribes](https://boardgamegeek.com/boardgame/157354) | 연결 | 이미 놓인 말들을 마을과 시장과 오아시스 등으로 옮긴다 | 공개 설명 | 직장 | 종이에서 인쇄기로 걸어갈 때 다음 책상만 경로 끝에 강조한다 |
| 76 | [Lords of Waterdeep](https://boardgamegeek.com/boardgame/110327) | 예고 | 건물을 사면 게임판에 새로운 행동이 열린다 | 공개 설명 | 직장 | 다음 사무실에 열릴 새 프로젝트를 승진 버튼 바로 옆에 예고한다 |
| 77 | [Dominant Species](https://boardgamegeek.com/boardgame/62219) | 진행 | 계획 때 말을 놓고 실행 때 그 말의 행동이 발생한다 | 공개 설명 | 내 집 | 가구를 고른 상태와 이미 놓은 상태를 윤곽과 채움으로 구분한다 |
| 78 | [Grand Austria Hotel](https://boardgamegeek.com/boardgame/182874) | 선택 | 같은 눈의 주사위를 행동 칸에 모으며 수량에 따라 혜택이 달라진다 | [규칙서](https://www.lookout-spiele.de/upload/en_grandaustriahotel.html_Rules_GrandAustriaHotel_EN.pdf#page=8) | 치킨 | 소스별 대기 손님 수를 병 옆에 묶어 다음 순서를 고르게 한다 |
| 80 | [Keyflower](https://boardgamegeek.com/boardgame/122515) | 위치 | 같은 색 일꾼으로 타일에 입찰하거나 일터를 사용한다 | 공개 설명 | 내 집 | 선택 물건을 바꾸면 배치 가능한 자리의 무늬도 함께 바꾼다 |
| 81 | [Architects of the West Kingdom](https://boardgamegeek.com/boardgame/236457) | 진행 | 완성한 건물 수가 정해진 수에 도달하면 끝난다 | 공개 설명 | 직장 | 남은 연수와 별책 완성 수를 구분해 승진 남은 기회가 보이게 한다 |
| 84 | [Caylus](https://boardgamegeek.com/boardgame/18602) | 위치 | 마지막 이용 가능한 건물을 표식 위치가 결정한다 | 공개 설명 | 직장 | 아직 갈 수 없는 층과 현재 작업 가능한 책상의 경계를 그린다 |
| 87 | [Troyes](https://boardgamegeek.com/boardgame/73439) | 분업 | 시민 집단을 주사위로 표현하고 서로 다른 분야에 동원한다 | 공개 설명 | 직장 | 동료를 고를 때 누구에게 어느 일을 맡기는지 자리를 맞춰 보여 준다 |
| 89 | [Mombasa](https://boardgamegeek.com/boardgame/172386) | 진행 | 쓴 행동 카드는 개인판 아래에서 위 휴식 칸으로 옮기며 회수 전엔 쓸 수 없다 | 공개 설명 | 직장 | 이번 해 마친 일은 목록에서 지우지 말고 완료 줄로 올린다 |
| 90 | [Eldritch Horror](https://boardgamegeek.com/boardgame/146021) | 선택 | 조우 단계에서 전투나 이야기 해결로 나뉘고 사건마다 다른 문장을 읽는다 | 공개 설명 | 인생 | 행동 선택은 짧은 동사로 쓰고 사연은 선택 전 펼쳐 보게 한다 |
| 93 | [Rising Sun](https://boardgamegeek.com/boardgame/205896) | 진행 | 계절마다 여러 절차를 거치며 겨울에는 최종 결과를 계산한다 | 공개 설명 | 인생 | 기차 여정에서 현재 나이와 남은 큰 시절을 따로 표시한다 |
| 96 | [The Isle of Cats](https://boardgamegeek.com/boardgame/281259) | 위치 | 모양이 다른 고양이를 배에 채우면서 같은 가족을 모은다 | 공개 설명 | 내 집 | 가구 자체가 들어갈 수 있는 칸과 이웃 보너스 칸을 다르게 보인다 |
| 97 | [Russian Railroads](https://boardgamegeek.com/boardgame/144733) | 진행 | 각 선로의 말과 기관차 수준이 득점 가능한 범위를 정한다 | 공개 설명 | 직장 | 실력과 신뢰가 승진 조건에 닿았는지 두 줄의 별도 표식으로 확인시킨다 |
| 98 | [Tigris & Euphrates](https://boardgamegeek.com/boardgame/42) | 예고 | 가장 약한 분야가 최종 점수를 정한다 | 공개 설명 | 인생 | 세 시절 중 아직 소인이 없는 때를 하나 골라 다음 편지의 가치를 알려 준다 |
| 103 | [Roll for the Galaxy](https://boardgamegeek.com/boardgame/132531) | 분업 | 주사위가 주민을 나타내고 개발과 정착과 운송에 배치된다 | 공개 설명 | 치킨 | 주방과 홀에 손이 얼마나 남았는지 각 행동 근처에서 보여 준다 |
| 106 | [Pandemic](https://boardgamegeek.com/boardgame/30549) | 예고 | 행동과 카드 보충을 거치며 질병 확산과 발병은 별도 관리한다 | [규칙서](https://cdn.svc.asmodee.net/production-zman/uploads/2024/09/Pandemic_Rulebook.pdf#page=6) | 인생 | 지금 움직일 수 있는 길과 곧 열차가 닿을 건널목을 나눠 표시한다 |
| 108 | [Yokohama](https://boardgamegeek.com/boardgame/196340) | 누적 | 상점을 짓고 판로를 늘리고 기술을 익혀 항구에서 사업을 키운다 | 공개 설명 | 직장 | 새 지점이 열리면 이전 지점부터 쌓은 기술은 남겨 보여 준다 |
| 110 | [Pandemic: Iberia](https://boardgamegeek.com/boardgame/198928) | 연결 | 마차와 배와 기차로 이동하며 철도망을 놓는다 | 공개 설명 | 인생 | 다리와 열차 갈림길에서 이동 수단별 다른 경로선을 그린다 |
| 111 | [Cartographers](https://boardgamegeek.com/boardgame/263918) | 위치 | 탐사한 도형을 지도에 그려 계절마다 목표를 평가한다 | [제작사](https://thunderworksgames.com/products/cartographers-board-game) | 내 집 | 수로를 돌리기 전 목표 모양과 이미 이은 물길을 한 화면에서 겹쳐 본다 |
| 115 | [Vinhos Deluxe Edition](https://boardgamegeek.com/boardgame/175640) | 선택 | 양면 보드가 두 판본을 지원하고 새 판본에서는 품평회가 간소해졌다 | 공개 설명 | 붕어빵 | 첫 장사 설명과 재도전의 짧은 도움을 같은 위치에서 바꾼다 |
| 116 | [PARKS](https://boardgamegeek.com/boardgame/266524) | 누적 | 등산객이 지나간 장소의 추억을 모으고 계절마다 길의 구성이 바뀐다 | 공개 설명 | 연애 | 사진을 남기면 장소와 상대를 붙여 다음 편집에서 고를 수 있게 한다 |
| 125 | [Stone Age](https://boardgamegeek.com/boardgame/34635) | 분업 | 구성원을 일터에 배치한 뒤 원하는 순서로 그곳의 일을 처리한다 | 공개 설명 | 치킨 | 조리 후 솔이 맡을 몫을 확인하고 남은 손님 중 순서를 정하게 한다 |
| 126 | [Age of Steam](https://boardgamegeek.com/boardgame/4098) | 연결 | 운송망과 기관차에 투자해 수익이 날 노선을 찾는다 | 공개 설명 | 딜러 | 시운전 때 지나야 할 문과 보너스 구간의 길을 구분한다 |
| 128 | [Kanban EV](https://boardgamegeek.com/boardgame/284378) | 진행 | 자동차 부품과 공급과 조립을 시간 제약 안에서 함께 관리한다 | 공개 설명 | 딜러 | 시운전에서 손질과 협상으로 넘어가는 현재 단계를 차량 이름 옆에 남긴다 |
| 129 | [It's a Wonderful World](https://boardgamegeek.com/boardgame/271324) | 누적 | 완성한 카드가 생산량을 늘리고 생산은 정해진 순서를 따른다 | 공개 설명 | 직장 | 자동 조달이 생기면 그 다음 인쇄가 새 첫 조작임을 안내한다 |
| 131 | [Ticket to Ride: Europe](https://boardgamegeek.com/boardgame/14996) | 예고 | 터널은 추가 비용을 부를 수 있고 역을 지을 수도 있다 | [규칙서](https://cdn.svc.asmodee.net/staging-daysofwonder/uploads/2024/07/7202-T2RE-Rules-EN.pdf#page=2) | 인생 | 급행을 고를 때 단축되는 길과 그 대신 포기하는 화물 보상을 함께 알린다 |
| 133 | [Istanbul](https://boardgamegeek.com/boardgame/148949) | 연결 | 이동한 뒤 조수를 남기거나 데려오며 그 장소의 일을 한다 | 공개 설명 | 직장 | 동료가 멈춘 지점과 내가 이어받을 배달 지점을 맞춰 준다 |
| 134 | [Welcome To...](https://boardgamegeek.com/boardgame/233867) | 선택 | 집 번호와 행동을 짝지은 세 가지 조합 중 하나를 고른다 | 공개 설명 | 내 집 | 계절 활동마다 얻는 것과 소모할 여유를 같은 순서로 놓는다 |
| 141 | [Xia: Legends of a Drift System](https://boardgamegeek.com/boardgame/82222) | 위치 | 매 게임 새 구성이 되는 판을 항해하며 탐색한다 | 공개 설명 | 딜러 | 차종이 바뀌어도 도로에서 내 위치와 진행 방향의 기준점은 고정한다 |
| 143 | [Rajas of the Ganges](https://boardgamegeek.com/boardgame/220877) | 선택 | 주사위와 일꾼 배치로 부와 명예를 함께 추구한다 | 공개 설명 | 직장 | 성과와 체력 중 어느 쪽을 얻는 행동인지 버튼 첫 낱말로 구분한다 |
| 145 | [Jaipur](https://boardgamegeek.com/boardgame/54043) | 선택 | 시장에서 물건을 가져오거나 한 종류를 팔며 대량 판매 혜택이 있다 | [규칙서](https://cdn.svc.asmodee.net/production-asmodeenl/uploads/2021/04/Spelregels-NL-Jaipur.pdf#page=2) | 붕어빵 | 한 틀 판매와 모아 팔기에 붙는 보너스를 판매 직전에 비교시킨다 |
| 149 | [Railways of the World](https://boardgamegeek.com/boardgame/17133) | 연결 | 기관차와 선로 타일과 열차 말로 노선을 확장한다 | 공개 설명 | 딜러 | 다음 구간의 길과 지금 탄 차량의 기호를 서로 다른 크기로 그린다 |
| 150 | [Castles of Mad King Ludwig](https://boardgamegeek.com/boardgame/155426) | 연결 | 방 입구가 모두 이어지면 일곱 종류 중 해당 보상을 받는다 | 공개 설명 | 내 집 | 수로가 끝까지 이어질 때만 마지막 칸에 이웃의 반응을 띄운다 |
| 151 | [Dinosaur Island](https://boardgamegeek.com/boardgame/221194) | 선택 | 위험이 낮은 종과 더 많은 관람객을 부르는 선택 사이에서 고민한다 | 공개 설명 | 치킨 | 평상 영업과 큰 주문을 비교할 때 수익보다 실패 위험을 먼저 읽게 한다 |
| 152 | [Ora et Labora](https://boardgamegeek.com/boardgame/70149) | 진행 | 일꾼 셋을 다 놓기 전에는 각자 배치한 곳에 머문다 | 공개 설명 | 붕어빵 | 이미 쓴 일손과 남은 일손을 한쪽에 모으고 다시 쓸 시점을 알려 준다 |
| 153 | [Marco Polo II: In the Service of the Khan](https://boardgamegeek.com/boardgame/283948) | 연결 | 옛 여행 경로와 새 목적지에 다른 행동과 새 물품이 주어진다 | 공개 설명 | 인생 | 두 번째 여행에서 바뀐 다리 위치를 첫 이동 전에 짧게 알린다 |
| 157 | [Cosmic Encounter](https://boardgamegeek.com/boardgame/39463) | 분업 | 대치하는 양측이 각각 동맹을 청할 수 있다 | 공개 설명 | 인생 | 동행인을 고르면 누구와 손잡았는지 다음 사건까지 같은 표식으로 남긴다 |
| 160 | [Concordia Venus](https://boardgamegeek.com/boardgame/256916) | 선택 | 공통 시작 카드에 새 카드를 더하고 행동 선택과 최종 평가에 쓴다 | 공개 설명 | 직장 | 새로 배운 기술은 재도전 때 할 수 있게 된 동작으로 소개한다 |
| 163 | [Suburbia](https://boardgamegeek.com/boardgame/123260) | 위치 | 육각 건물은 가까운 지역과 자원에 영향을 주고 목표도 바뀐다 | 공개 설명 | 내 집 | 이번에 배치할 가구의 주변 효과만 보여 주고 다른 안내는 줄인다 |
| 164 | [Ticket to Ride: Nordic Countries](https://boardgamegeek.com/boardgame/31627) | 연결 | 기관차를 사용할 수 있는 길이 터널과 페리와 특정 장거리 노선으로 한정된다 | [규칙서](https://cdn.svc.asmodee.net/production-daysofwonder/uploads/2024/07/7208-T2RNC-Rules-EN.pdf#page=2) | 인생 | 열차 아이콘은 실제로 급행을 탈 수 있는 갈림길에서만 켠다 |
| 167 | [Glen More II: Chronicles](https://boardgamegeek.com/boardgame/265188) | 진행 | 네 타일 더미가 네 라운드를 나타내며 매번 정산한다 | 공개 설명 | 내 집 | 계절 칸을 세 개씩 모아 물길 과제가 오는 시점을 짐작하게 한다 |
| 168 | [Village](https://boardgamegeek.com/boardgame/104006) | 예고 | 어느 구역에서 큐브를 가져오는지에 따라 할 행동과 보상 시점이 달라진다 | 공개 설명 | 인생 | 지금 받는 보상과 은퇴 때 회수할 약속에 다른 시간 표식을 붙인다 |
| 171 | [Captain Sonar](https://boardgamegeek.com/boardgame/171131) | 분업 | 실시간 방식에서는 각자 역할을 수행하면서 상대 위치를 추적한다 | 공개 설명 | 딜러 | 시운전 중 코치가 실수를 막아 준 순간을 운전대 밖 작은 표식으로 알린다 |
| 173 | [Calico](https://boardgamegeek.com/boardgame/283155) | 위치 | 색과 무늬가 다양한 천 조각을 놓아 이불을 만든다 | [규칙서](https://www.alderac.com/wp-content/uploads/2025/04/Calico_BaseGame_Rulebook_Optimized.pdf#page=2) | 내 집 | 수로의 목표와 막힌 곳을 색뿐 아니라 점선과 방향으로 구별한다 |
| 175 | [Nations](https://boardgamegeek.com/boardgame/126042) | 예고 | 성장 단계 뒤 두 사건이 공개되고 새 라운드에는 전시 카드가 바뀐다 | 공개 설명 | 인생 | 나이가 바뀌는 순간 새 선택과 달라진 사건만 눈에 띄게 한다 |
| 177 | [Praga Caput Regni](https://boardgamegeek.com/boardgame/308765) | 선택 | 여섯 행동은 그대로 있고 각각의 비용과 이득이 바뀐다 | 공개 설명 | 내 집 | 계절이 넘어가도 활동 위치는 유지하고 변한 효과만 표시한다 |
| 183 | [Splendor](https://boardgamegeek.com/boardgame/148228) | 누적 | 이미 산 발전 카드의 보너스와 명성은 계속 볼 수 있게 놓는다 | [규칙서](https://cdn.svc.asmodee.net/production-unboxnowcom/uploads/2022/02/Splendor-EN.pdf#page=4) | 붕어빵 | 붙여 놓은 장비의 현재 효과를 가게 화면에서도 작게 확인하게 한다 |
| 187 | [La Granja](https://boardgamegeek.com/boardgame/146886) | 누적 | 여섯 라운드 동안 밭과 시설과 수레와 일꾼을 늘린다 | 공개 설명 | 붕어빵 | 가게를 확장하면 장비와 일손 중 늘어난 항목만 전후로 비교한다 |
| 188 | [Cascadia](https://boardgamegeek.com/boardgame/295947) | 위치 | 지형 타일과 동물 토큰이 짝으로 나오고 허용하는 동물 기호가 타일에 있다 | [규칙서](https://www.alderac.com/wp-content/uploads/2025/04/Cascadia_BaseGame_Rulebook_Optimized.pdf#page=8) | 내 집 | 이웃이 원하는 물건 기호를 후보 가구와 도착 칸 양쪽에 붙인다 |
| 190 | [Carcassonne](https://boardgamegeek.com/boardgame/822) | 연결 | 먼저 지형 타일을 잇고 그 위의 도로나 성 등에 말을 놓는다 | [규칙서](https://cdn.svc.asmodee.net/production-zman/uploads/2024/09/carcassonne_v3_rulesheet_en-1.pdf#page=5) | 내 집 | 가구를 놓은 뒤에만 그 자리와 연결되는 선택 과제를 제안한다 |
| 192 | [Ticket to Ride](https://boardgamegeek.com/boardgame/9209) | 연결 | 목적지 표의 두 도시를 실제 선로로 이어 추가 점수를 얻는다 | [규칙서](https://cdn.svc.asmodee.net/production-daysofwonder/uploads/2024/07/7201-T2R-Rules-EN-20240423_LOWRES.pdf#page=2) | 인생 | 열차 분기에서 출발지와 목적지를 문장과 경로선 양쪽으로 확인시킨다 |
| 212 | [Galaxy Trucker](https://boardgamegeek.com/boardgame/31481) | 진행 | 우주선을 조립한 다음 비행판에 순서를 정하고 사건을 한 장씩 공개한다 | 공개 설명 | 딜러 | 정비 후에는 완료 표시를 남기고 다음 협상 상대만 한 명씩 앞세운다 |
| 219 | [Isle of Skye: From Chieftain to King](https://boardgamegeek.com/boardgame/176494) | 예고 | 열여섯 가지 득점 타일 중 한 판에는 네 가지만 평가한다 | 공개 설명 | 붕어빵 | 이번 겨울장 도전만 앞에 놓고 다음 대회 조건은 접는다 |
| 222 | [Modern Art](https://boardgamegeek.com/boardgame/118) | 선택 | 경매로 팔린 작품 종류별 수량이 라운드 말 가치에 영향을 준다 | 공개 설명 | 붕어빵 | 가격을 바꿀 때 예상 방문과 마감 후 실제 판매를 다른 말로 구별한다 |
| 234 | [Kingdomino](https://boardgamegeek.com/boardgame/204583) | 연결 | 같은 지형과 맞닿게 놓으며 고른 타일이 다음 선택 순서를 결정한다 | [규칙서](https://blueorangegames.com/webroot/img/games/rules/cfa0f38157341a002eab1100aab478ea-Kingdomino-Rules-US-2nd-Edition.pdf#page=2) | 내 집 | 가구를 옮길 때 어느 변이 붙는지 짧은 선으로 미리 보여 준다 |
| 271 | [My City](https://boardgamegeek.com/boardgame/295486) | 누적 | 개인판에 요소를 더하며 새 카드가 생기고 뒷면은 반복용이다 | 공개 설명 | 내 집 | 다시 시작하는 화면에 남은 도구와 새로 채울 방을 구분해 둔다 |
