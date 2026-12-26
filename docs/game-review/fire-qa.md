# 막차 붕어빵 불 조절과 첫 장사 검증

격리된 Playwright 브라우저에서 영업 10일(4210), 안내와 단체 주문 수정 후 독립 경로(4211), 최종 좁은 화면과 매대, 안내, 화력 조작(4212)을 확인했다. 10일 연속 플레이는 가속 시계(--accelerate)와 지정 난수로 단체 주문을 거절하며 영업했다. 단체 주문 수락과 부분 포장, 가격 고정은 별도 독립 검수에서 확인했다. 첫 시도에서 속 넣기와 기름칠 클릭 수의 차이로 검사가 멈춰 틀마다 실제 전환을 확인했다. 다음 시도에서 여섯 번째 틀을 먼저 샀더니 이전 자금이 모자라 야시장에 진입하지 못했다. 아래는 본점 이전 후 여섯 번째 틀을 산 결과다. 건너뛰기 없는 첫날 안내 → 약불 → 팥붕 두 마리 → 첫 포장 → 새로고침도 따로 통과했다.

## 영업 10일과 다른 화면에서의 재시작

[실행 코드](../../scripts/qa-bun.mjs)

```text
1 첫 주문과 단골 추억 · 1단계 5팀 도매 300원 · 난수 시드 53 재료 3600원 영업 순이익 8,525원 상환 852원 · 마감 보유 13373원 만족도 70점(7단계) → 80점 게임 60초 · 자동 조작 15.7초 {"guests":5,"reviews":[2,2,2,2,2],"bulkDeclined":0,"oiled":11,"fills":11,"switches":0,"flips":11,"loss":0,"stocked":11,"sales":11,"bags":5,"bundled":11,"calls":5,"declined":0,"idle":true,"peak":0,"lowest":1,"spill":0} → 1단계  2111
2 일시 정지 후 재개 · 1단계 7팀 도매 600원 · 난수 시드 4 재료 12600원 영업 순이익 11,275원 상환 1127원 · 마감 보유 24221원 만족도 80점(8단계) → 93점 게임 60초 · 자동 조작 15.8초 {"guests":7,"reviews":[2,2,2,2,2,2,1],"bulkDeclined":0,"oiled":18,"fills":18,"switches":0,"flips":18,"loss":0,"stocked":18,"sales":18,"bags":7,"bundled":18,"calls":7,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,2,1 3322
3 단골 세 명 모으기 · 2단계 8팀 도매 250원 · 난수 시드 7 재료 9870원 영업 순이익 19,380원 상환 1938원 · 마감 보유 28063원 만족도 93점(9단계) → 100점 게임 60초 · 자동 조작 14.6초 {"guests":8,"reviews":[2,2,2,1,0,0,0],"bulkDeclined":0,"oiled":22,"fills":21,"switches":7,"flips":21,"loss":1,"stocked":21,"sales":21,"bags":8,"bundled":20,"calls":7,"declined":1,"idle":true,"peak":1,"lowest":1,"spill":0} → 2단계 0,2,1,5 3333
4 불 조절 실패 뒤 복귀 · 2단계 13팀 도매 690원 · 난수 시드 34 재료 17880원 영업 순이익 15,220원 상환 1522원 · 마감 보유 37061원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 12.0초 {"guests":13,"reviews":[0,0,0,0,0,0,0,0],"bulkDeclined":1,"oiled":24,"fills":24,"switches":7,"flips":23,"loss":1,"stocked":23,"sales":23,"bags":9,"bundled":22,"calls":8,"declined":4,"idle":true,"peak":3,"lowest":14,"spill":0} → 3단계 0,2,1,5 3333
5 저가 대량 주문 · 3단계 11팀 도매 220원 · 난수 시드 6 재료 15045원 영업 순이익 23,955원 상환 2395원 · 마감 보유 46821원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 13.6초 {"guests":11,"reviews":[0,0,0,0,0,0,0],"bulkDeclined":1,"oiled":33,"fills":31,"switches":10,"flips":31,"loss":2,"stocked":31,"sales":31,"bags":10,"bundled":24,"calls":7,"declined":4,"idle":true,"peak":1,"lowest":5,"spill":0} → 3단계 0,2,1,5 3333
6 높은 판매가와 단체 주문 거절 · 3단계 8팀 도매 350원 · 난수 시드 2 재료 17970원 영업 순이익 11,955원 상환 1195원 · 마감 보유 58281원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 14.7초 {"guests":8,"reviews":[0,0,0,0,0,0],"bulkDeclined":1,"oiled":20,"fills":19,"switches":5,"flips":19,"loss":1,"stocked":19,"sales":19,"bags":7,"bundled":18,"calls":6,"declined":2,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,2,1,5,3 3333
7 키보드로 반죽과 속 채우기 · 4단계 11팀 도매 850원 · 난수 시드 7 재료 21180원 영업 순이익 26,145원 상환 2614원 · 마감 보유 52312원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 14.7초 {"guests":11,"reviews":[0,0,0,0,0,0,0,0,0,0,0],"bulkDeclined":1,"oiled":31,"fills":31,"switches":10,"flips":0,"loss":0,"stocked":31,"sales":31,"bags":11,"bundled":31,"calls":11,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,2,1,5,3,6 3333
8 자동화 후 야시장 도전 · 4단계 13팀 도매 245원 · 난수 시드 27 재료 19020원 영업 순이익 33,055원 상환 3305원 · 마감 보유 74262원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 14.2초 {"guests":13,"reviews":[0,0,0,0,0,0,0,0,0,0,0,0,0],"bulkDeclined":1,"oiled":35,"fills":35,"switches":11,"flips":0,"loss":0,"stocked":35,"sales":35,"bags":13,"bundled":35,"calls":13,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,2,1,5,3,6 3333
9 순이익 계산기 왕복 · 4단계 15팀 도매 700원 · 난수 시드 6 재료 21690원 영업 순이익 28,860원 상환 2886원 · 마감 보유 100936원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 10.2초 {"guests":15,"reviews":[0,0,0,0,0,0,0,0,0,0],"bulkDeclined":1,"oiled":39,"fills":37,"switches":12,"flips":0,"loss":2,"stocked":37,"sales":37,"bags":12,"bundled":32,"calls":10,"declined":5,"idle":true,"peak":2,"lowest":18,"spill":0} → 4단계 0,2,1,5,3,6 3333
10 느긋한 영업과 재도전 · 4단계 10팀 도매 230원 · 난수 시드 5 재료 15765원 영업 순이익 32,685원 상환 3268원 · 마감 보유 131053원 만족도 100점(10단계) → 100점 게임 60초 · 자동 조작 22.1초 {"guests":10,"reviews":[0,0,0,0,0,0,0,0,0,0],"bulkDeclined":1,"oiled":27,"fills":27,"switches":9,"flips":0,"loss":0,"stocked":27,"sales":27,"bags":10,"bundled":27,"calls":10,"declined":0,"idle":true,"peak":1,"lowest":1,"spill":0} → 4단계 0,2,1,5,3,6 3333
WebKit 터치로 장보기·20g 조리·정지와 재개·팥 품절 마감 통과
WebKit 680×320 가로 화면에서 기름칠·반죽·속 넣기·앞면 굽기 통과
```

## 미리 구워 포장하고 새로고침해 복원하기

[실행 코드](../../scripts/qa-stand.mjs)

```text
chromium 2일째 슈크림 단독 개점 후 2마리 완판 순익 1345원
chromium 3일째 피자 단독 개점 후 2마리 완판 순익 1560원
PASS chromium 390×844 기름칠과 반죽 분리 · 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 만족도 70→73점 · 부분 포장 추가 점수 없음 · 마감 복원 · GM 시장 전환 · 두 번째 사건 · 둘째 날 슈크림과 셋째 날 피자 단독 개점
webkit 2일째 슈크림 단독 개점 후 2마리 완판 순익 1345원
webkit 3일째 피자 단독 개점 후 2마리 완판 순익 1560원
PASS webkit 680×320 기름칠과 반죽 분리 · 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 · 영업 순이익 3,650원 · 상환 365원 · 마감 보유 8285원 · 만족도 70→73점 · 부분 포장 추가 점수 없음 · 마감 복원 · GM 시장 전환 · 두 번째 사건 · 둘째 날 슈크림과 셋째 날 피자 단독 개점
```

## 정보량과 패널 열기

[실행 코드](../../scripts/qa-bun-hud.mjs)

```text
chromium setup 296 34 88.5%
chromium ready 351 46 86.9%
chromium prep 182 33 81.9%
chromium quiet 242 33 86.4%
chromium guest 257 38 85.2%
chromium PASS
webkit setup 296 34 88.5%
webkit ready 351 46 86.9%
webkit prep 182 33 81.9%
webkit quiet 242 33 86.4%
webkit guest 257 38 85.2%
webkit PASS
```
