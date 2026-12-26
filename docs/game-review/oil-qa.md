# 막차 붕어빵 기름칠과 속재료 선택 브라우저 실행 기록

격리된 Playwright 프로필로 4208에서 10일 영업을 확인하고, 빠른 쓸기 직후 터치 처리를 고친 4209에서 WebKit 두 경로와 매대·화면 정보량 검사를 반복했다. 아래 10일 영업은 난수 시작값과 가속 시계(--accelerate)를 사용했으며 준비 재료를 직접 구성했다. 첫날 팥만 담은 경우의 비용이 3,600원이다. 기본 장바구니는 세 가지 맛으로 4,050원이다. 로그의 oiled는 기름칠한 틀 수, fills는 속을 넣은 틀 수, switches는 맛을 바꾼 횟수다. 기기 부하와 가속 때문에 아래 자동 조작 시간은 일반 플레이타임과 다르다.

## 영업 10일과 다른 화면에서의 재시작

[실행 코드](../../scripts/qa-bun.mjs)

```text
1 첫 주문과 단골의 부탁 · 1단계 5팀 도매 300원 · 난수 시드 53 재료 3600원 영업 순이익 8,525원 상환 852원 · 마감 보유 13373원 만족도 70점(7단계) → 80점 게임 60초 · 자동 조작 15.7초 {"guests":5,"reviews":[2,2,2,2,2],"gifts":5,"oiled":11,"fills":11,"switches":0,"flips":11,"loss":0,"stocked":11,"sales":11,"bags":5,"bundled":11,"calls":5,"declined":0,"idle":true,"peak":0,"lowest":1,"spill":0} → 1단계  2111
2 일시 정지 후 재개 · 1단계 7팀 도매 600원 · 난수 시드 4 재료 12600원 영업 순이익 11,275원 상환 1127원 · 마감 보유 24221원 만족도 80점(8단계) → 93점 게임 60초 · 자동 조작 15.2초 {"guests":7,"reviews":[2,2,2,2,2,2,1],"gifts":3,"oiled":18,"fills":18,"switches":0,"flips":18,"loss":0,"stocked":18,"sales":18,"bags":7,"bundled":18,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3122
3 단골 세 명 모으기 · 2단계 8팀 도매 250원 · 난수 시드 7 재료 9870원 영업 순이익 19,380원 상환 1938원 · 마감 보유 32863원 만족도 93점(9단계) → 100점 게임 60초 · 자동 조작 14.5초 {"guests":8,"reviews":[2,2,2,1,0,0,0],"gifts":2,"oiled":22,"fills":21,"switches":7,"flips":21,"loss":1,"stocked":21,"sales":21,"bags":8,"bundled":20,"calls":7,"declined":1,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,1 3133
4 불 조절 실패 뒤 복귀 · 2단계 13팀 도매 690원 · 난수 시드 34 재료 17880원 영업 순이익 15,220원 상환 1522원 · 마감 보유 49061원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 11.9초 {"guests":13,"reviews":[0,0,0,0,0,0,0,0],"gifts":0,"oiled":25,"fills":24,"switches":7,"flips":23,"loss":1,"stocked":23,"sales":23,"bags":9,"bundled":22,"calls":8,"declined":4,"idle":true,"peak":2,"lowest":15,"spill":0} → 3단계 0,1,2 3133
5 저가 대량 주문 · 3단계 11팀 도매 220원 · 난수 시드 6 재료 15045원 영업 순이익 23,955원 상환 2395원 · 마감 보유 54021원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 13.5초 {"guests":11,"reviews":[0,0,0,0,0,0,0],"gifts":0,"oiled":34,"fills":31,"switches":10,"flips":31,"loss":2,"stocked":31,"sales":31,"bags":10,"bundled":24,"calls":7,"declined":4,"idle":true,"peak":1,"lowest":5,"spill":0} → 3단계 0,1,2 3133
6 높은 판매가와 다른 선물 · 3단계 8팀 도매 350원 · 난수 시드 2 재료 17970원 영업 순이익 11,955원 상환 1195원 · 마감 보유 65481원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 14.5초 {"guests":8,"reviews":[0,0,0,0,0,0],"gifts":2,"oiled":20,"fills":19,"switches":5,"flips":19,"loss":1,"stocked":19,"sales":19,"bags":7,"bundled":18,"calls":6,"declined":2,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3133
7 키보드로 반죽과 속 채우기 · 4단계 14팀 도매 850원 · 난수 시드 7 재료 21180원 영업 순이익 29,395원 상환 2939원 · 마감 보유 62437원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 14.6초 {"guests":14,"reviews":[0,0,0,0,0,0,0,0,0,0,0,0],"gifts":2,"oiled":33,"fills":32,"switches":11,"flips":0,"loss":1,"stocked":32,"sales":32,"bags":13,"bundled":31,"calls":12,"declined":2,"idle":true,"peak":2,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
8 자동화 후 야시장 도전 · 4단계 11팀 도매 245원 · 난수 시드 27 재료 19365원 영업 순이익 21,710원 상환 2171원 · 마감 보유 85176원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 14.0초 {"guests":11,"reviews":[0,0,0,0,0,0,0,0,0,0,0],"gifts":0,"oiled":27,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":11,"bundled":27,"calls":11,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
9 순이익 계산기 왕복 · 4단계 15팀 도매 700원 · 난수 시드 6 재료 15870원 영업 순이익 30,205원 상환 3020원 · 마감 보유 113061원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 14.6초 {"guests":15,"reviews":[0,0,0,0,0,0,0,0,0,0],"gifts":0,"oiled":35,"fills":34,"switches":10,"flips":0,"loss":1,"stocked":34,"sales":34,"bags":11,"bundled":32,"calls":10,"declined":5,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
10 느긋한 영업과 재도전 · 4단계 10팀 도매 230원 · 난수 시드 5 재료 13695원 영업 순이익 36,105원 상환 3610원 · 마감 보유 146256원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 21.6초 {"guests":10,"reviews":[0,0,0,0,0,0,0,0,0,0],"gifts":0,"oiled":27,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":10,"bundled":27,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,1,2,3 3333
WebKit 터치로 장보기·20g 조리·정지와 재개·팥 품절 마감 통과
WebKit 680×320 가로 화면에서 기름칠·반죽·속 넣기·앞면 굽기 통과
```

## 미리 구워 포장하고 새로고침해 복원하기

[실행 코드](../../scripts/qa-stand.mjs)

```text
PASS chromium 390×844 기름칠과 반죽 분리 · 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 만족도 70→73점 · 부분 포장 추가 점수 없음 · 마감 복원 · GM 시장 전환 · 두 번째 사건 · 피자 단독 개점 후 2마리 완판 순익 1425원
PASS webkit 680×320 기름칠과 반죽 분리 · 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 만족도 70→73점 · 부분 포장 추가 점수 없음 · 마감 복원 · GM 시장 전환 · 두 번째 사건 · 슈크림 단독 개점 후 2마리 완판 순익 1275원
```

## 정보량과 패널 열기

[실행 코드](../../scripts/qa-bun-hud.mjs)

```text
chromium setup 296 34 88.5%
chromium ready 351 44 87.5%
chromium prep 182 35 80.8%
chromium quiet 242 35 85.5%
chromium guest 257 40 84.4%
chromium PASS
webkit setup 296 34 88.5%
webkit ready 351 44 87.5%
webkit prep 182 35 80.8%
webkit quiet 242 35 85.5%
webkit guest 257 40 84.4%
webkit PASS
```
