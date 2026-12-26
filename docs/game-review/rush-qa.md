# 영업시간과 손님 포장 브라우저 실행 기록

로컬 정적 빌드와 격리된 Playwright 프로필로 확인했다. 아래 값은 자동 조작 기록이다. 붕어빵은 이번에 바뀐 영업시간과 매대 조작을 [20가지 상황](rush-touch-check.md)에서 검수했다. 10일 연속 영업에서는 재현용 난수를 주고 화면 갱신 시각을 5배로 빠르게 진행했다. 단독 매대 시험은 일반 속도다. 다른 6개 게임은 공유 조작법 파일 변경에 따른 회귀 검사다. 연속 10일간 영업하고 다시 준비와 개점을 확인한 뒤 별도 WebKit 두 화면에서 재료 소진과 가로 배치를 확인했다. 타이머에 찍힌 초는 자동 조작 구간에만 해당한다.

[변경 범위](rush.md) · [붕어빵](rush-play-check.md) · [직장과 내 집, 중고차](reset-work-check.md) · [연애와 인생, 치킨집](reset-story-check.md)

## 붕어빵 10일, 재도전과 터치 조작

[실행 코드](../../scripts/qa-bun.mjs)

```text
1 첫 주문과 단골의 부탁 · 1단계 5팀 도매 300원 · 난수 시드 53 재료 3600원 영업 순이익 9,575원 게임 60초 · 자동 조작 13.3초 {"guests":5,"gifts":5,"fills":12,"switches":0,"flips":12,"loss":0,"stocked":12,"sales":12,"bags":5,"bundled":12,"calls":5,"declined":0,"idle":true,"peak":0,"lowest":1,"spill":0} → 2단계 0,1 2201
2 일시 정지 후 재개 · 2단계 8팀 도매 600원 · 난수 시드 3 재료 15240원 영업 순이익 8,460원 게임 60초 · 자동 조작 14.4초 {"guests":8,"gifts":2,"fills":20,"switches":1,"flips":20,"loss":0,"stocked":20,"sales":20,"bags":8,"bundled":20,"calls":8,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3211
3 단골 세 명 모으기 · 2단계 5팀 도매 250원 · 난수 시드 2 재료 6330원 영업 순이익 8,945원 게임 60초 · 자동 조작 13.1초 {"guests":5,"gifts":3,"fills":13,"switches":2,"flips":13,"loss":0,"stocked":13,"sales":13,"bags":5,"bundled":13,"calls":5,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 3단계 0,1,2 3223
4 불 조절 실패 뒤 복귀 · 3단계 7팀 도매 690원 · 난수 시드 2 재료 15570원 영업 순이익 12,205원 게임 60초 · 자동 조작 13.3초 {"guests":7,"gifts":1,"fills":21,"switches":5,"flips":20,"loss":1,"stocked":20,"sales":20,"bags":7,"bundled":20,"calls":7,"declined":0,"idle":true,"peak":0,"lowest":1,"spill":0} → 3단계 0,1,2 3233
5 저가 대량 주문 · 3단계 7팀 도매 220원 · 난수 시드 6 재료 8670원 영업 순이익 19,105원 게임 60초 · 자동 조작 13.2초 {"guests":7,"gifts":0,"fills":24,"switches":7,"flips":24,"loss":0,"stocked":24,"sales":24,"bags":7,"bundled":24,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3233
6 높은 판매가와 다른 선물 · 4단계 10팀 도매 350원 · 난수 시드 5 재료 18270원 영업 순이익 30,130원 게임 60초 · 자동 조작 13.4초 {"guests":10,"gifts":2,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":10,"bundled":27,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3233
7 키보드로 반죽과 속 채우기 · 4단계 10팀 도매 850원 · 난수 시드 7 재료 23730원 영업 순이익 22,870원 게임 60초 · 자동 조작 13.4초 {"guests":10,"gifts":1,"fills":29,"switches":9,"flips":0,"loss":0,"stocked":29,"sales":29,"bags":10,"bundled":29,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
8 자동화 후 야시장 도전 · 4단계 11팀 도매 245원 · 난수 시드 27 재료 11670원 영업 순이익 29,405원 게임 60초 · 자동 조작 13.1초 {"guests":11,"gifts":0,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":11,"bundled":27,"calls":11,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
9 순이익 계산기 왕복 · 4단계 7팀 도매 700원 · 난수 시드 6 재료 25800원 영업 순이익 6,275원 게임 60초 · 자동 조작 13.1초 {"guests":7,"gifts":0,"fills":24,"switches":7,"flips":0,"loss":0,"stocked":24,"sales":24,"bags":7,"bundled":24,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
10 느긋한 영업과 재도전 · 4단계 10팀 도매 230원 · 난수 시드 5 재료 10020원 영업 순이익 38,430원 게임 60초 · 자동 조작 19.5초 {"guests":10,"gifts":0,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":10,"bundled":27,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
WebKit 터치로 장보기·20g 조리·정지와 재개·팥 품절 마감 통과
WebKit 680×320 가로 화면에서 반죽·속 넣기·앞면 굽기 통과
```

## 장보기에서 미리 굽기, 마감 뒤 다음 날까지

[실행 코드](../../scripts/qa-stand.mjs)

```text
PASS chromium 390×844 미리 굽기 · 빈 골목과 시간 정지 · 손님에게 2마리 포장 · 매대 버튼으로 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 마감 복원 · GM 시장 전환 · 두 번째 사건
PASS webkit 680×320 미리 굽기 · 빈 골목과 시간 정지 · 손님에게 2마리 포장 · 매대 버튼으로 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 마감 복원 · GM 시장 전환 · 두 번째 사건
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
PASS chicken 4 chromium 1366 조작법과 구분 chicken-wrap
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
PASS chicken 8 webkit 740 사건 유지와 취소 chicken-crumb
PASS chicken 9 webkit 360 삭제 뒤 새로고침 초기화 유지
PASS chicken 10 webkit 360 다시 시작한 뒤 재조작 chicken-sample · 판 하나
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
PASS dealer #1 320px · 작은 화면 첫 매입 · Phaser 터치 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #4 768px · 큰 매물 우선 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #6 924px · 협상과 불발 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #9 1024px · 키보드 판매 · Phaser 키보드 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #7 390px · 영업 중 새로고침 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #8 320px · 첫 접촉 후 회복 · Phaser 마우스 · 8일 정산 · 재도전 · 런타임 오류 0
PASS dealer #10 430px · 수집가와 배송팀 · Phaser 터치 · 8일 정산 · 재도전 · 런타임 오류 0
PASS chicken #3 412px · 고가 메뉴 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #1 320px · 작은 화면 첫 주문 · Phaser 터치 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #4 768px · 수요 증가와 품절 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #2 375px · 단체 주문 수락 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #8 320px · 남는 닭 줄이기 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #7 390px · 영업 중 새로고침 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #9 1024px · 키보드 메뉴 변경 · Phaser 키보드 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #6 924px · 보온함 야식 배달 · Phaser 마우스 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #5 360px · 튀김 색 맞추기 · Phaser 터치 · 10일 정산 · 재도전 · 런타임 오류 0
PASS chicken #10 430px · 고온 조리와 막차 봉인 · Phaser 터치 · 10일 정산 · 재도전 · 런타임 오류 0
```

## 연애와 인생

[실행 코드](../../scripts/qa-love-life.mjs)

```text
PASS love #2 360px 서운함이 남은 사진가 자동 조작 11.3초 / 결말 15.8초 → 한 걸음씩 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #1 320px 윤슬과 린 감독의 영사 자동 조작 12.1초 / 결말 17.2초 → 우리만의 시사회 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #3 375px 도하와 화해 자동 조작 8.2초 / 결말 11.5초 → 다음 계절의 연인 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #2 360px 처음으로 남긴 작품 자동 조작 29.0초 / 결말 36.0초 → 손끝의 역사 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #1 320px 수리소 후계자 자동 조작 30.1초 / 결말 36.1초 → 세대를 잇는 플랫폼 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #4 390px 파도 소리 복원 자동 조작 10.7초 / 결말 13.4초 → 우리만의 시사회 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #5 430px 도하의 친구로 자동 조작 9.9초 / 결말 12.9초 → 가장 좋은 관객 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #3 375px 마을 장터와 이웃 자동 조작 30.2초 / 결말 34.8초 → 마을의 불빛 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #6 768px 가온과 낭독회 자동 조작 9.5초 / 결말 11.5초 → 우리만의 시사회 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #4 390px 뒤늦은 공연장 개업 자동 조작 28.4초 / 결말 32.4초 → 느린 여행자 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #7 920px 빵집에서 작별 자동 조작 9.4초 / 결말 12.1초 → 엔딩 크레디트 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #5 430px 금전으로 후원 자동 조작 27.8초 / 결말 32.4초 → 골목의 후원자 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #6 768px 도시에서 보낸 편지 자동 조작 26.6초 / 결말 30.1초 → 나에게 부치는 편지 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #8 320px 일방적인 고백 자동 조작 10.6초 / 결말 13.4초 → 엔딩 크레디트 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS love #9 1280px 가온의 휴일 자동 조작 9.5초 / 결말 10.5초 → 다음 계절의 연인 · 점수 숨김 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #7 920px 작업실을 제자에게 자동 조작 28.3초 / 결말 31.8초 → 세대를 잇는 플랫폼 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS love #10 412px 도하와 다른 막차 자동 조작 10.1초 / 결말 12.9초 → 엔딩 크레디트 · 점수 표시 · 촬영·인화 8회 · 재도전 · 런타임 오류 0
PASS life #8 320px 학교에서 나루와 수업 자동 조작 29.2초 / 결말 33.2초 → 나에게 부치는 편지 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #9 1280px 동네 벽화와 장터 자동 조작 30.4초 / 결말 32.1초 → 손끝의 역사 · 점수 숨김 · 이동·배달 13회 · 재도전 · 런타임 오류 0
PASS life #10 412px 공연장 물려주기 자동 조작 29.3초 / 결말 33.7초 → 세대를 잇는 플랫폼 · 점수 표시 · 이동·배달 13회 · 재도전 · 런타임 오류 0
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

## 수정판 기본 속도에서 첫날만 진행하고 빈 거리에 3배속 사용

[실행 코드](../../scripts/pace-bun.mjs)

```text
SERVICE 1 {"title":"1일째 마감 영수증","verdict":"첫눈 배달 도장 획득! · 주문을 다 채운 팀 4/3\n겨울장 도장 1/3 · 3일 남았어요","seconds":49.255493400000006,"eventSeconds":11.4350772,"firstSeen":3,"longestQueue":1,"boosts":4,"early":false,"guests":4,"atCounter":4,"complete":4,"presses":20,"swipes":12,"fills":5,"switches":0,"help":0,"wait":12.113391400000001,"gifts":4,"failed":0,"shelfMoves":5,"packs":4,"turnedAway":0,"trayReport":"매대 판매 9마리 · 식어서 할인 0마리 · 매대에 남은 빵 0마리 폐기"}
LAP bun {"name":"1일차 마감","seconds":86.876,"reading":41.74,"thinking":3.635,"reaction":18.28,"other":23.22,"chars":500,"choices":3,"gestures":47}
```
