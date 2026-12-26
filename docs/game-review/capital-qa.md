# 막차 붕어빵 재기 자금과 영업 기록

로컬 정적 빌드와 격리된 Playwright 프로필로 확인했다. 아래 값은 자동 조작 기록이다. 붕어빵은 초기 자본과 상환, 미리 굽기, 온열 매대를 [장부 10경로](capital-play-check.md)와 [조작 10경로](capital-touch-check.md)에서 검수했다. 10일 연속 장사와 단독 매대는 4196판, 영수증과 장부 문구 수정은 4197판, 보관 한도와 예산 안내는 4198판에서 확인했다. 10일 연속 영업에서는 재현용 난수를 주고 화면 갱신 시각을 5배로 빠르게 진행했다. 단독 매대 시험은 일반 속도다. 다른 6개 게임은 공유 조작법 파일 변경에 따른 회귀 검사다. 연속 10일간 영업하고 다시 준비와 개점을 확인한 뒤 별도 WebKit 두 화면에서 재료 소진과 가로 배치를 확인했다. 타이머에 찍힌 초는 자동 조작 구간에만 해당한다.

[변경 범위](capital.md) · [붕어빵](capital-play-check.md) · [직장과 내 집, 중고차](reset-work-check.md) · [연애와 인생, 치킨집](reset-story-check.md)

## 붕어빵 10일, 재도전과 터치 조작

[실행 코드](../../scripts/qa-bun.mjs)

```text
1 첫 주문과 단골의 부탁 · 1단계 5팀 도매 300원 · 난수 시드 53 재료 3600원 영업 순이익 8,525원 상환 852원 · 마감 보유 13373원 게임 60초 · 자동 조작 13.1초 {"guests":5,"gifts":5,"fills":11,"switches":0,"flips":11,"loss":0,"stocked":11,"sales":11,"bags":5,"bundled":11,"calls":5,"declined":0,"idle":true,"peak":0,"lowest":1,"spill":0} → 1단계  2111
2 일시 정지 후 재개 · 1단계 7팀 도매 600원 · 난수 시드 4 재료 12600원 영업 순이익 8,775원 상환 877원 · 마감 보유 21971원 게임 60초 · 자동 조작 14.4초 {"guests":7,"gifts":2,"fills":16,"switches":0,"flips":16,"loss":0,"stocked":16,"sales":16,"bags":7,"bundled":16,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3121
3 단골 세 명 모으기 · 2단계 7팀 도매 250원 · 난수 시드 7 재료 8115원 영업 순이익 17,910원 상환 1791원 · 마감 보유 29290원 게임 60초 · 자동 조작 13.1초 {"guests":7,"gifts":2,"fills":20,"switches":3,"flips":20,"loss":0,"stocked":20,"sales":20,"bags":7,"bundled":20,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3132
4 불 조절 실패 뒤 복귀 · 2단계 8팀 도매 690원 · 난수 시드 34 재료 13890원 영업 순이익 10,360원 상환 1036원 · 마감 보유 41114원 게임 60초 · 자동 조작 13.1초 {"guests":8,"gifts":1,"fills":20,"switches":4,"flips":19,"loss":1,"stocked":19,"sales":19,"bags":8,"bundled":19,"calls":8,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 3단계 0,1,2 3133
5 저가 대량 주문 · 3단계 7팀 도매 220원 · 난수 시드 6 재료 11160원 영업 순이익 15,615원 상환 1561원 · 마감 보유 38568원 게임 60초 · 자동 조작 13.2초 {"guests":7,"gifts":0,"fills":24,"switches":7,"flips":24,"loss":0,"stocked":24,"sales":24,"bags":7,"bundled":24,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 3단계 0,1,2 3133
6 높은 판매가와 다른 선물 · 3단계 7팀 도매 350원 · 난수 시드 2 재료 10740원 영업 순이익 15,135원 상환 1513원 · 마감 보유 52890원 게임 60초 · 자동 조작 13.1초 {"guests":7,"gifts":3,"fills":16,"switches":6,"flips":16,"loss":0,"stocked":16,"sales":16,"bags":7,"bundled":16,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3133
7 키보드로 반죽과 속 채우기 · 4단계 10팀 도매 850원 · 난수 시드 7 재료 20430원 영업 순이익 23,620원 상환 2362원 · 마감 보유 44648원 게임 60초 · 자동 조작 13.1초 {"guests":10,"gifts":2,"fills":29,"switches":9,"flips":0,"loss":0,"stocked":29,"sales":29,"bags":10,"bundled":29,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
8 자동화 후 야시장 도전 · 4단계 11팀 도매 245원 · 난수 시드 27 재료 11670원 영업 순이익 29,405원 상환 2940원 · 마감 보유 74313원 게임 60초 · 자동 조작 13.2초 {"guests":11,"gifts":0,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":11,"bundled":27,"calls":11,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
9 순이익 계산기 왕복 · 4단계 7팀 도매 700원 · 난수 시드 6 재료 25800원 영업 순이익 6,275원 상환 627원 · 마감 보유 80661원 게임 60초 · 자동 조작 13.1초 {"guests":7,"gifts":0,"fills":24,"switches":7,"flips":0,"loss":0,"stocked":24,"sales":24,"bags":7,"bundled":24,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
10 느긋한 영업과 재도전 · 4단계 10팀 도매 230원 · 난수 시드 5 재료 10020원 영업 순이익 38,430원 상환 3843원 · 마감 보유 115948원 게임 60초 · 자동 조작 19.4초 {"guests":10,"gifts":0,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":10,"bundled":27,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
WebKit 터치로 장보기·20g 조리·정지와 재개·팥 품절 마감 통과
WebKit 680×320 가로 화면에서 반죽·속 넣기·앞면 굽기 통과
```

## 장보기에서 미리 굽기, 마감 뒤 다음 날까지

[실행 코드](../../scripts/qa-stand.mjs)

```text
PASS chromium 390×844 미리 굽기 · 빈 골목과 시간 정지 · 손님에게 2마리 포장 · 매대 버튼으로 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 마감 복원 · GM 시장 전환 · 두 번째 사건
PASS webkit 680×320 미리 굽기 · 빈 골목과 시간 정지 · 손님에게 2마리 포장 · 매대 버튼으로 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 마감 복원 · GM 시장 전환 · 두 번째 사건
```

## 연애, 인생과 치킨집의 초기화 검사

[실행 코드](../../scripts/qa-reset.mjs)

```text
PASS love 1 chromium 320 첫 준비와 확인문 촬영한 필름
PASS love 2 chromium 375 한 손으로 취소 선택 보존
PASS love 3 chromium 1366 키보드로 돌아가기 Esc
PASS love 4 chromium 1366 조작법과 구분 love-badges
PASS love 5 chromium 1366 운영 중 확인 첫 준비 복원
PASS love 6 chromium 1366 다른 게임 보존 별도 저장 두 곳 유지
PASS life 1 chromium 320 첫 준비와 확인문 여행 기록
PASS life 2 chromium 375 한 손으로 취소 선택 보존
PASS life 3 chromium 1366 키보드로 돌아가기 Esc
PASS life 4 chromium 1366 조작법과 구분 life-school
PASS life 5 chromium 1366 운영 중 확인 첫 준비 복원
PASS life 6 chromium 1366 다른 게임 보존 별도 저장 두 곳 유지
PASS chicken 1 chromium 320 첫 준비와 확인문 가게와 장비
PASS chicken 2 chromium 375 한 손으로 취소 선택 보존
PASS chicken 3 chromium 1366 키보드로 돌아가기 Esc
PASS chicken 4 chromium 1366 조작법과 구분 chicken-matinee
PASS chicken 5 chromium 1366 운영 중 확인 첫 준비 복원
PASS chicken 6 chromium 1366 다른 게임 보존 별도 저장 두 곳 유지
PASS love 7 webkit 390 진행 중 새로고침 운영 복원
PASS love 8 webkit 740 사건 유지와 취소 love-badges
PASS love 9 webkit 360 삭제 뒤 새로고침 초기화 유지
PASS love 10 webkit 360 다시 시작한 뒤 재조작 love-badges · 판 하나
PASS life 7 webkit 390 진행 중 새로고침 운영 복원
PASS life 8 webkit 740 사건 유지와 취소 life-school
PASS life 9 webkit 360 삭제 뒤 새로고침 초기화 유지
PASS life 10 webkit 360 다시 시작한 뒤 재조작 life-school · 판 하나
PASS chicken 7 webkit 390 진행 중 새로고침 운영 복원
PASS chicken 8 webkit 740 사건 유지와 취소 chicken-fair
PASS chicken 9 webkit 360 삭제 뒤 새로고침 초기화 유지
PASS chicken 10 webkit 360 다시 시작한 뒤 재조작 chicken-relay · 판 하나
```

## 직장과 내 집

[실행 코드](../../scripts/qa-career-home.mjs)

```text
career #1 · 320px · 첫 출근 · 발명 수첩 → 사장님의 첫 출근 · 673점 · 재도전 PASS
home #1 · 320px · 세 공간 완성 후 독서회 네 번 → 드디어, 우리 동네 · 474점 · 재도전 PASS
career #2 · 360px · 고객 관계 · 단골 장부 → 사장님의 첫 출근 · 700점 · 재도전 PASS
home #2 · 360px · 공원 연립 매수 → 드디어, 우리 동네 · 342점 · 재도전 PASS
career #3 · 390px · 유연 근무 · 시차 출근 → 사장님의 첫 출근 · 671점 · 재도전 PASS
home #3 · 390px · 역 앞 복층 매수 → 드디어, 우리 동네 · 323점 · 재도전 PASS
career #4 · 412px · 휴식만 선택 → 팀장 · 487점 · 재도전 PASS
home #4 · 412px · 월세 유지 → 조금 더 살기로 · 190점 · 재도전 PASS
career #5 · 768px · 첫 특별 업무 → 임원 · 584점 · 재도전 PASS
home #5 · 768px · 원금 추가 상환 → 드디어, 우리 동네 · 347점 · 재도전 PASS
career #6 · 920px · 협업 편중 → 과장 · 386점 · 재도전 PASS
home #6 · 920px · 자격증과 현금 50% → 드디어, 우리 동네 · 327점 · 재도전 PASS
career #7 · 1280px · 개발 편중 → 과장 · 332점 · 재도전 PASS
home #7 · 1280px · 단추와 동거 → 단추의 이름표 · 331점 · 재도전 PASS
career #8 · 320px · 직급별 프로젝트 네 번 → 사장님의 첫 출근 · 671점 · 재도전 PASS
home #8 · 320px · 현금 소진 조기 종료 → 생활비가 모자라 · 59점 · 재도전 PASS
career #9 · 375px · 과로 뒤 회복 → 사장님의 첫 출근 · 637점 · 재도전 PASS
home #9 · 375px · 계절마다 이웃 만남 → 조금 더 살기로 · 196점 · 재도전 PASS
career #10 · 920px · 단기 경영 승계 → 사장님의 첫 출근 · 692점 · 재도전 PASS
home #10 · 920px · 알바 과로 → 여유 2 · 212점 · 재도전 PASS
```

## 딜러와 치킨집

[실행 코드](../../scripts/qa-dealer-chicken.mjs)

```text
PASS dealer #5 360px · 시승 점검 · Phaser 터치 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #3 412px · 현금 도매 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #2 375px · 진단 후 수리 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #4 768px · 큰 매물 우선 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #1 320px · 작은 화면 첫 매입 · Phaser 터치 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #6 924px · 협상과 불발 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #9 1024px · 키보드 판매 · Phaser 키보드 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #7 390px · 영업 중 새로고침 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #8 320px · 첫 접촉 후 회복 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #10 430px · 수집가와 배송팀 · Phaser 터치 · 8일 정산 · 재도전 · 런타임 오류 0
PASS chicken #1 320px · 작은 화면 첫 주문 · Phaser 터치 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #3 412px · 고가 메뉴 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #4 768px · 수요 증가와 품절 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #2 375px · 단체 주문 수락 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #9 1024px · 키보드 메뉴 변경 · Phaser 키보드 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #7 390px · 영업 중 새로고침 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #8 320px · 남는 닭 줄이기 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #6 924px · 보온함 야식 배달 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #5 360px · 튀김 색 맞추기 · Phaser 터치 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #10 430px · 고온 조리와 막차 봉인 · Phaser 터치 · 10일 정산 · 재도전 · 런타임 오류 0
```

## 연애와 인생

[실행 코드](../../scripts/qa-love-life.mjs)

```text
PASS love #1 320px 윤슬과 린 감독의 영사 자동 조작 10.2초 / 결말 13.4초 → 우리만의 시사회 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #2 360px 서운함이 남은 사진가 자동 조작 10.6초 / 결말 13.7초 → 한 걸음씩 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #3 375px 도하와 화해 자동 조작 7.1초 / 결말 9.4초 → 다음 계절의 연인 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #2 360px 처음으로 남긴 작품 자동 조작 28.8초 / 결말 33.2초 → 손끝의 역사 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #1 320px 수리소 후계자 자동 조작 29.0초 / 결말 33.2초 → 세대를 잇는 플랫폼 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #4 390px 파도 소리 복원 자동 조작 10.4초 / 결말 12.6초 → 우리만의 시사회 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #5 430px 도하의 친구로 자동 조작 9.6초 / 결말 12.2초 → 가장 좋은 관객 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #3 375px 마을 장터와 이웃 자동 조작 30.0초 / 결말 33.3초 → 마을의 불빛 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #6 768px 가온과 낭독회 자동 조작 10.4초 / 결말 12.3초 → 우리만의 시사회 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #4 390px 뒤늦은 공연장 개업 자동 조작 28.9초 / 결말 32.4초 → 느린 여행자 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #5 430px 금전으로 후원 자동 조작 28.9초 / 결말 33.0초 → 골목의 후원자 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #7 920px 빵집에서 작별 자동 조작 8.5초 / 결말 10.5초 → 엔딩 크레디트 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #6 768px 도시에서 보낸 편지 자동 조작 26.7초 / 결말 29.5초 → 나에게 부치는 편지 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #8 320px 일방적인 고백 자동 조작 10.3초 / 결말 12.8초 → 엔딩 크레디트 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #9 1280px 가온의 휴일 자동 조작 10.4초 / 결말 12.3초 → 다음 계절의 연인 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #7 920px 작업실을 제자에게 자동 조작 28.5초 / 결말 31.9초 → 세대를 잇는 플랫폼 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #10 412px 도하와 다른 막차 자동 조작 10.8초 / 결말 13.9초 → 엔딩 크레디트 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #8 320px 학교에서 나루와 수업 자동 조작 29.4초 / 결말 33.3초 → 나에게 부치는 편지 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #9 1280px 동네 벽화와 장터 자동 조작 31.9초 / 결말 34.1초 → 손끝의 역사 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #10 412px 공연장 물려주기 자동 조작 29.4초 / 결말 33.7초 → 세대를 잇는 플랫폼 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
```

## 게임별 진입과 첫 완주·재도전 순서

[실행 코드](../../scripts/qa-arcade.mjs)

```text
Sitemap and game list 80 valid URLs
bungeoppang navigation OK
career navigation OK
home navigation OK
dealer navigation OK
chicken navigation OK
life navigation OK
love navigation OK
Camera ready 1
Camera ready 2
Camera ready 3
Camera ready 4
Camera ready 5
Camera ready 6
Camera ready 7
Camera ready 8
Camera ready 1
PASS · first finish and replay event sequence, no scores, external requests blocked
```

## 게임장 탐색

[실행 코드](../../scripts/qa-library.mjs)

```text
320 PASS · 장르, 원본 포스터, 도움말 키보드, 뒤로 가기, 게임장 복귀, 최근 게임
1366 PASS · 장르, 원본 포스터, 도움말 키보드, 뒤로 가기, 게임장 복귀, 최근 게임
PASS · 세션 저장 차단 시 기본 장르 복원, 실행 오류 없음
```

## 첫날 기본 속도

[실행 코드](../../scripts/pace-bun.mjs) · 읽고 판단하는 시간을 넣은 모의 조작이다.

```text
SERVICE 1 {"title":"1일째 마감 영수증","verdict":"첫눈 배달 도장 획득! · 주문을 다 채운 팀 5/3\n겨울장 도장 1/3 · 3일 남았어요","seconds":54.0423051,"eventSeconds":11.406521500000002,"firstSeen":3,"longestQueue":2,"boosts":0,"early":false,"guests":6,"atCounter":6,"complete":5,"presses":20,"swipes":17,"fills":5,"switches":0,"help":1,"wait":12.133225799999993,"gifts":5,"failed":0,"shelfMoves":5,"packs":6,"turnedAway":1,"trayReport":"매대 판매 15마리 · 식어서 할인 0마리 · 매대에 남은 빵 0마리 폐기"}
RECEIPT 1 {"debt":999998825,"paid":1175,"profit":11750,"prize":700,"cost":4500,"balance":16275}
LAP bun {"name":"1일차 마감","seconds":114.429,"reading":57.3,"thinking":6.039,"reaction":22.938,"other":28.152,"chars":687,"choices":5,"gestures":59}
RESULT {"game":"bun","ending":"첫눈 배달 도장 획득! · 주문을 다 채운 팀 5/3\n겨울장 도장 1/3 · 3일 남았어요","speed":1,"seconds":114.429,"reading":57.3,"thinking":6.039,"reaction":22.938,"other":28.152,"chars":687,"choices":5,"gestures":59}
```

## 네 번의 영업과 첫 겨울장 · 한산할 때 3배속

[실행 코드](../../scripts/pace-bun.mjs) · 읽고 판단하는 시간을 넣은 모의 조작이다.

```text
SERVICE 1 {"title":"1일째 마감 영수증","verdict":"첫눈 배달 도장 획득! · 주문을 다 채운 팀 5/3\n겨울장 도장 1/3 · 3일 남았어요","seconds":51.85019960000001,"eventSeconds":11.4217644,"firstSeen":3,"longestQueue":2,"boosts":3,"early":false,"guests":6,"atCounter":6,"complete":5,"presses":20,"swipes":17,"fills":5,"switches":0,"help":1,"wait":9.578276899999997,"gifts":5,"failed":0,"shelfMoves":5,"packs":6,"turnedAway":1,"trayReport":"매대 판매 15마리 · 식어서 할인 0마리 · 매대에 남은 빵 0마리 폐기"}
RECEIPT 1 {"debt":999998825,"paid":1175,"profit":11750,"prize":700,"cost":4500,"balance":16275}
LAP bun {"name":"1일차 마감","seconds":113.582,"reading":57.326,"thinking":7.242,"reaction":23.953,"other":25.062,"chars":687,"choices":6,"gestures":62}
SERVICE 2 {"title":"2일째 마감 영수증","verdict":"축제 간식차 도장 획득! · 제값에 판 붕어빵 10/10\n겨울장 도장 2/3 · 2일 남았어요","seconds":45.74351389999999,"eventSeconds":11.407395900000003,"firstSeen":21,"longestQueue":2,"boosts":2,"early":false,"guests":5,"atCounter":5,"complete":5,"presses":16,"swipes":16,"fills":4,"switches":0,"help":0,"wait":13.089431000000012,"gifts":2,"failed":0,"shelfMoves":4,"packs":5,"turnedAway":0,"trayReport":"매대 판매 12마리 · 식어서 할인 2마리 · 매대에 남은 빵 0마리 폐기"}
RECEIPT 2 {"debt":999998518,"paid":307,"profit":3075,"prize":700,"cost":12600,"balance":17543}
LAP bun {"name":"2일차 마감","seconds":88.641,"reading":35.131,"thinking":8.825,"reaction":21.69,"other":22.994,"chars":421,"choices":7,"gestures":56}
SERVICE 3 {"title":"3일째 마감 영수증","verdict":"찬바람 단골전 도장 획득! · 서로 다른 단골 접대 3/3\n겨울장 도장 3/3 · 1일 남았어요","seconds":60.962239300000014,"eventSeconds":12.848725199999986,"firstSeen":9,"longestQueue":2,"boosts":3,"early":false,"guests":8,"atCounter":8,"complete":7,"presses":38,"swipes":34,"fills":12,"switches":3,"help":0,"wait":5.528467699999979,"gifts":4,"failed":0,"shelfMoves":8,"packs":8,"turnedAway":1,"trayReport":"매대 판매 22마리 · 식어서 할인 0마리 · 매대에 남은 빵 0마리 폐기"}
RECEIPT 3 {"debt":999996336,"paid":2182,"profit":21820,"prize":700,"cost":5580,"balance":30581}
LAP bun {"name":"3일차 마감","seconds":108.427,"reading":40.577,"thinking":10.046,"reaction":35.292,"other":22.513,"chars":486,"choices":8,"gestures":91}
SERVICE 4 {"title":"4일째 마감 영수증","verdict":"야시장 결승 아쉽게 실패 · 완판한 팀 8/4\n하루 할인·폐기 0마리 조건을 놓쳤어요. 할인 0마리 · 폐기 2마리\n겨울장 우승! 황동 화구로 더 빨리 구워요.","seconds":59.58665010000003,"eventSeconds":10.335867000000027,"firstSeen":3,"longestQueue":1,"boosts":5,"early":false,"guests":9,"atCounter":9,"complete":8,"presses":36,"swipes":32,"fills":9,"switches":7,"help":2,"wait":6.457199900000065,"gifts":1,"failed":0,"shelfMoves":9,"packs":8,"turnedAway":0,"trayReport":"매대 판매 22마리 · 식어서 할인 0마리 · 매대에 남은 빵 2마리 폐기"}
RECEIPT 4 {"debt":999995120,"paid":1216,"profit":12160,"prize":2500,"cost":17040,"balance":44025}
LAP bun {"name":"4일차 마감","seconds":101.5,"reading":36.956,"thinking":6.412,"reaction":36.133,"other":21.998,"chars":443,"choices":5,"gestures":93}
RESULT {"game":"bun","ending":"야시장 결승 아쉽게 실패 · 완판한 팀 8/4\n하루 할인·폐기 0마리 조건을 놓쳤어요. 할인 0마리 · 폐기 2마리\n겨울장 우승! 황동 화구로 더 빨리 구워요.","speed":1,"seconds":412.15,"reading":169.99,"thinking":32.525,"reaction":117.068,"other":92.567,"chars":2037,"choices":26,"gestures":302}
```
