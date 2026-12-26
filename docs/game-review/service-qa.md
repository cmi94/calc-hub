# 막차 붕어빵 만족도 브라우저 실행 기록

격리된 Playwright 프로필로 4206 로컬 빌드를 확인했다. 10일 영업은 가속 시계와 재현용 난수를 썼다. 첫 야시장 시도에서는 치즈 품절로 13팀 중 12팀만 주문을 다 받았다. 다음 시도에는 반죽과 특수 재료를 추가해 같은 난수 시작값 27에서 13팀에 35마리를 모두 판매했다. 아래는 재시도 로그다. reviews는 손님에게 포장한 뒤 관측한 실제 점수 변화이며 100점에서 추가로 오르지 않는다.

## 영업 10일과 다른 화면에서의 재시작

[실행 코드](../../scripts/qa-bun.mjs)

```text
1 첫 주문과 단골의 부탁 · 1단계 5팀 도매 300원 · 난수 시드 53 재료 3600원 영업 순이익 8,525원 상환 852원 · 마감 보유 13373원 만족도 70점(7단계) → 80점 게임 60초 · 자동 조작 14.4초 {"guests":5,"reviews":[2,2,2,2,2],"gifts":5,"fills":11,"switches":0,"flips":11,"loss":0,"stocked":11,"sales":11,"bags":5,"bundled":11,"calls":5,"declined":0,"idle":true,"peak":0,"lowest":1,"spill":0} → 1단계  2111
2 일시 정지 후 재개 · 1단계 7팀 도매 600원 · 난수 시드 4 재료 12600원 영업 순이익 11,275원 상환 1127원 · 마감 보유 24221원 만족도 80점(8단계) → 92점 게임 60초 · 자동 조작 14.4초 {"guests":7,"reviews":[1,2,2,2,2,2,1],"gifts":3,"fills":18,"switches":0,"flips":18,"loss":0,"stocked":18,"sales":18,"bags":7,"bundled":18,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3122
3 단골 세 명 모으기 · 2단계 8팀 도매 250원 · 난수 시드 7 재료 8115원 영업 순이익 20,985원 상환 2098원 · 마감 보유 34308원 만족도 92점(9단계) → 100점 게임 60초 · 자동 조작 13.3초 {"guests":8,"reviews":[2,2,3,1,0,0,0,0],"gifts":2,"fills":23,"switches":5,"flips":23,"loss":0,"stocked":23,"sales":23,"bags":8,"bundled":23,"calls":8,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3133
4 불 조절 실패 뒤 복귀 · 2단계 9팀 도매 690원 · 난수 시드 34 재료 15960원 영업 순이익 14,465원 상환 1446원 · 마감 보유 49827원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 8.3초 {"guests":9,"reviews":[0,0,0,0,0,0,0,0],"gifts":0,"fills":24,"switches":8,"flips":23,"loss":1,"stocked":23,"sales":23,"bags":9,"bundled":22,"calls":8,"declined":1,"idle":true,"peak":2,"lowest":25,"spill":0} → 3단계 0,1,2 3133
5 저가 대량 주문 · 3단계 11팀 도매 220원 · 난수 시드 6 재료 12750원 영업 순이익 25,550원 상환 2555원 · 마감 보유 56222원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 13.3초 {"guests":11,"reviews":[0,0,0,0,0,0,0,0,0],"gifts":0,"fills":33,"switches":9,"flips":33,"loss":0,"stocked":33,"sales":33,"bags":10,"bundled":31,"calls":9,"declined":2,"idle":true,"peak":1,"lowest":1,"spill":0} → 3단계 0,1,2 3133
6 높은 판매가와 다른 선물 · 3단계 8팀 도매 350원 · 난수 시드 2 재료 15690원 영업 순이익 23,110원 상환 2311원 · 마감 보유 77721원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 13.3초 {"guests":8,"reviews":[0,0,0,0,0,0,0,0],"gifts":3,"fills":24,"switches":6,"flips":24,"loss":0,"stocked":24,"sales":24,"bags":8,"bundled":24,"calls":8,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3133
7 키보드로 반죽과 속 채우기 · 4단계 11팀 도매 850원 · 난수 시드 7 재료 25470원 영업 순이익 21,855원 상환 2185원 · 마감 보유 67891원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 13.3초 {"guests":11,"reviews":[0,0,0,0,0,0,0,0,0,0,0],"gifts":2,"fills":31,"switches":10,"flips":0,"loss":0,"stocked":31,"sales":31,"bags":11,"bundled":31,"calls":11,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
8 자동화 후 야시장 도전 · 4단계 13팀 도매 245원 · 난수 시드 27 재료 19020원 영업 순이익 33,055원 상환 3305원 · 마감 보유 100841원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 12.7초 {"guests":13,"reviews":[0,0,0,0,0,0,0,0,0,0,0,0,0],"gifts":0,"fills":35,"switches":11,"flips":0,"loss":0,"stocked":35,"sales":35,"bags":13,"bundled":35,"calls":13,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
9 순이익 계산기 왕복 · 4단계 15팀 도매 700원 · 난수 시드 6 재료 21690원 영업 순이익 28,860원 상환 2886원 · 마감 보유 127515원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 13.2초 {"guests":15,"reviews":[0,0,0,0,0,0,0,0,0,0],"gifts":0,"fills":37,"switches":12,"flips":0,"loss":0,"stocked":37,"sales":37,"bags":12,"bundled":32,"calls":10,"declined":5,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
10 느긋한 영업과 재도전 · 4단계 10팀 도매 230원 · 난수 시드 5 재료 15765원 영업 순이익 32,685원 상환 3268원 · 마감 보유 157632원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 19.6초 {"guests":10,"reviews":[0,0,0,0,0,0,0,0,0,0],"gifts":0,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":10,"bundled":27,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
WebKit 터치로 장보기·20g 조리·정지와 재개·팥 품절 마감 통과
WebKit 680×320 가로 화면에서 반죽·속 넣기·앞면 굽기 통과
```

## 미리 구워 포장하고 새로고침해 복원하기

[실행 코드](../../scripts/qa-stand.mjs)

```text
PASS chromium 390×844 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 만족도 70→73점 · 부분 포장 추가 점수 없음 · 마감 복원 · GM 시장 전환 · 두 번째 사건
PASS webkit 680×320 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 만족도 70→73점 · 부분 포장 추가 점수 없음 · 마감 복원 · GM 시장 전환 · 두 번째 사건
```

## 정보량과 패널 열기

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
