# 막차 붕어빵 화면 정리 후 브라우저 실행 기록

로컬 정적 빌드와 격리된 Playwright 프로필을 썼다. 10일 연속 조작과 읽고 판단하는 시간을 둔 첫날 코스는 4202에서 실행했다. 4203에서 상점·목표·선물 문구를 고쳤고 4204에서는 가로 화면의 높이를 조정했다. 기본 화면 글자 수와 매대 검사는 4204에서 다시 실행했다. 10일 연속 검사는 시계를 가속하고 매일 난수 시작값을 고정했다. 사용자 통계와 구분한다.

## 기본 화면 글자 수와 네 개 버튼

[실행 코드](../../scripts/qa-bun-hud.mjs)

```text
chromium setup 296 34 88.5%
chromium ready 351 46 86.9%
chromium prep 182 27 85.2%
chromium quiet 242 27 88.8%
chromium guest 257 32 87.5%
chromium PASS
webkit setup 296 34 88.5%
webkit ready 351 46 86.9%
webkit prep 182 27 85.2%
webkit quiet 242 27 88.8%
webkit guest 257 32 87.5%
webkit PASS
```

## 영업과 장부

[실행 코드](../../scripts/qa-stand.mjs)

```text
PASS chromium 390×844 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 마감 복원 · GM 시장 전환 · 두 번째 사건
PASS webkit 680×320 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 마감 복원 · GM 시장 전환 · 두 번째 사건
```

## 열흘 영업과 다음 날 재시작

[실행 코드](../../scripts/qa-bun.mjs)

```text
1 첫 주문과 단골의 부탁 · 1단계 5팀 도매 300원 · 난수 시드 53 재료 3600원 영업 순이익 8,525원 상환 852원 · 마감 보유 13373원 게임 60초 · 자동 조작 14.4초 {"guests":5,"gifts":5,"fills":11,"switches":0,"flips":11,"loss":0,"stocked":11,"sales":11,"bags":5,"bundled":11,"calls":5,"declined":0,"idle":true,"peak":0,"lowest":1,"spill":0} → 1단계  2111
2 일시 정지 후 재개 · 1단계 7팀 도매 600원 · 난수 시드 4 재료 12600원 영업 순이익 8,775원 상환 877원 · 마감 보유 21971원 게임 60초 · 자동 조작 14.5초 {"guests":7,"gifts":2,"fills":16,"switches":0,"flips":16,"loss":0,"stocked":16,"sales":16,"bags":7,"bundled":16,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3121
3 단골 세 명 모으기 · 2단계 7팀 도매 250원 · 난수 시드 7 재료 8115원 영업 순이익 17,910원 상환 1791원 · 마감 보유 29290원 게임 60초 · 자동 조작 13.3초 {"guests":7,"gifts":2,"fills":20,"switches":3,"flips":20,"loss":0,"stocked":20,"sales":20,"bags":7,"bundled":20,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3132
4 불 조절 실패 뒤 복귀 · 2단계 8팀 도매 690원 · 난수 시드 34 재료 13890원 영업 순이익 10,360원 상환 1036원 · 마감 보유 41114원 게임 60초 · 자동 조작 13.2초 {"guests":8,"gifts":1,"fills":20,"switches":4,"flips":19,"loss":1,"stocked":19,"sales":19,"bags":8,"bundled":19,"calls":8,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 3단계 0,1,2 3133
5 저가 대량 주문 · 3단계 7팀 도매 220원 · 난수 시드 6 재료 11160원 영업 순이익 15,615원 상환 1561원 · 마감 보유 38568원 게임 60초 · 자동 조작 13.2초 {"guests":7,"gifts":0,"fills":24,"switches":7,"flips":24,"loss":0,"stocked":24,"sales":24,"bags":7,"bundled":24,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 3단계 0,1,2 3133
6 높은 판매가와 다른 선물 · 3단계 7팀 도매 350원 · 난수 시드 2 재료 10740원 영업 순이익 15,135원 상환 1513원 · 마감 보유 52890원 게임 60초 · 자동 조작 13.2초 {"guests":7,"gifts":3,"fills":16,"switches":6,"flips":16,"loss":0,"stocked":16,"sales":16,"bags":7,"bundled":16,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3133
7 키보드로 반죽과 속 채우기 · 4단계 10팀 도매 850원 · 난수 시드 7 재료 20430원 영업 순이익 23,620원 상환 2362원 · 마감 보유 44648원 게임 60초 · 자동 조작 13.2초 {"guests":10,"gifts":2,"fills":29,"switches":9,"flips":0,"loss":0,"stocked":29,"sales":29,"bags":10,"bundled":29,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
8 자동화 후 야시장 도전 · 4단계 11팀 도매 245원 · 난수 시드 27 재료 11670원 영업 순이익 29,405원 상환 2940원 · 마감 보유 74313원 게임 60초 · 자동 조작 13.3초 {"guests":11,"gifts":0,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":11,"bundled":27,"calls":11,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
9 순이익 계산기 왕복 · 4단계 7팀 도매 700원 · 난수 시드 6 재료 25800원 영업 순이익 6,275원 상환 627원 · 마감 보유 80661원 게임 60초 · 자동 조작 12.7초 {"guests":7,"gifts":0,"fills":24,"switches":7,"flips":0,"loss":0,"stocked":24,"sales":24,"bags":7,"bundled":24,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
10 느긋한 영업과 재도전 · 4단계 10팀 도매 230원 · 난수 시드 5 재료 10020원 영업 순이익 38,430원 상환 3843원 · 마감 보유 115948원 게임 60초 · 자동 조작 20.1초 {"guests":10,"gifts":0,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":10,"bundled":27,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
WebKit 터치로 장보기·20g 조리·정지와 재개·팥 품절 마감 통과
WebKit 680×320 가로 화면에서 반죽·속 넣기·앞면 굽기 통과
```

## 기본 속도 첫날

[실행 코드](../../scripts/pace-bun.mjs)

```text
STOCK 1 {"cash":5000,"budget":5000,"invoice":3600,"spare":1400,"stock":[12,12]}
PREP 1 {"batch":2,"taps":4,"swipes":4,"extra":900,"remaining":500}
OPEN 1 60
SERVICE 1 {"title":"1일째 마감 영수증","verdict":"첫눈 배달 도장 획득! · 주문을 다 채운 팀 6/3\n겨울장 도장 1/3 · 3일 남았어요","seconds":70.0335248,"sold":15,"eventSeconds":11.416386,"firstSeen":3,"longestQueue":1,"boosts":0,"early":false,"guests":7,"atCounter":7,"complete":6,"presses":24,"swipes":24,"fills":6,"switches":0,"help":0,"wait":22.878058600000003,"gifts":6,"failed":0,"shelfMoves":6,"packs":7,"turnedAway":1,"trayReport":"매대 판매 15마리 · 식어서 할인 0마리 · 매대에 남은 빵 0마리 폐기"}
RECEIPT 1 {"debt":999998813,"paid":1187,"profit":11875,"prize":700,"cost":4500,"balance":16388}
LAP bun {"name":"1일차 마감","seconds":123.68,"reading":48.369,"thinking":6.047,"reaction":27.467,"other":41.797,"chars":579,"choices":5,"gestures":71}
RESULT {"game":"bun","ending":"첫눈 배달 도장 획득! · 주문을 다 채운 팀 6/3\n겨울장 도장 1/3 · 3일 남았어요","speed":1,"seconds":123.68,"reading":48.369,"thinking":6.047,"reaction":27.467,"other":41.797,"chars":579,"choices":5,"gestures":71}
```
