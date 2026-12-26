# 생활·금융 계산기 검증 기록

2026년 12월의 공개 자료를 기준으로 계산식과 화면을 점검했다. 사용자 입력에 따른 추정치이며 실제 계약서·고지서·측정 결과를 확정하는 기능은 없다.

## 대출·할부

| 계산기 | 수정과 확인 사례 | 적용 범위와 근거 |
| --- | --- | --- |
| 주택담보대출 | 연도별 표가 매년 첫 달만 보여 주던 문제를 고쳤다. 12개월 원금과 이자는 합계, 잔액은 마지막 달 값이다. 3억 원 30년 연 4%의 월 상환액은 약 143만 2천 원이다. | [한국주택금융공사 상환 방식 설명](https://www.hf.go.kr/cms/etcResourceDown.do?key=%24cms%24AwRg+sBsEExjlgBYRIHQAcAmAzIA&site=%24cms%24NYeyA#page=5)을 참고했다. 원리금균등, 거치 없음, 고정금리 가정이다. 한도·심사·중도상환수수료는 계약별로 달라 [금융위원회 대책](https://fsc.go.kr/no000000?cnId=3374&curPage=23&pastPage=23&srchKey=&srchText=)의 일부 수치를 모든 신청자에게 적용하지 않는다. |
| 전세대출 | 빈 금리와 0%를 구분한다. 2억 원, 연 3.5%, 2년은 월평균 583,333원, 연 700만 원, 전체 1,400만 원이다. 월 반올림을 총액에 누적하지 않는다. | 만기 원금 일시상환 가정이다. 월별 일수와 보증료는 제외했다. 자격·금리·한도는 [주택도시기금 상품 안내](https://nhuf.molit.go.kr/FP/FP05/FP0502/FP05020101.jsp), 보증금 반환 조건은 [HUG 안내](https://www.khug.or.kr/hug/web/ig/dr/igdr000003.jsp)에서 따로 확인한다. |
| 자동차 할부 | 3천만 원을 36개월로 나눠 무이자일 때 납부 합계가 원금보다 적어지던 문제를 고쳤다. 선수금 100%를 허용하고 소수 개월과 빈 금리를 거절한다. | 주택담보대출과 같은 원리금균등식이다. 월 납입액은 대표값이며 회차별 원금과 이자를 원 단위로 반올림한다. 실제 금융회사의 일수 계산, 유예금, 수수료, 취득세, 보험은 합계에 없다. |

납입액은 월 이율에 대응하는 연금현가를 이용한다. 산식에서 만기까지 남은 개월 수로 이론상 잔액을 구한 뒤 반올림하므로 직전 회차에서 생긴 원 단위 차이가 높은 이율로 계속 불어나지 않는다. 연 0%, 극소 금리와 연 30% 50년 사례에서 상환 원금 합계와 만기 잔액을 확인했다.

## 차와 전기요금

| 계산기 | 수정과 확인 사례 | 적용 범위와 근거 |
| --- | --- | --- |
| 중고차 취득세 | 부동산 화면으로 가던 주소를 복구했다. 2천만 원 비영업용 일반 승용차는 140만 원이다. 잘못 더하던 지방교육세 28만 원을 제거했다. | [부산시 차량등록사업소의 세액 계산](https://www.busan.go.kr/car/crregistfeecal), [차종별 안내](https://www.busan.go.kr/car/crtaxacquisition), [지방세법 제17조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031175559)를 적용했다. 비영업용·비경차로 이미 확인한 과세표준을 입력한다. 50만 원 이하 면세, 10원 미만 절사, 고시 대상 전기 승용차는 [지방세특례제한법 제66조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1018475201)에 따라 2026년 말까지 최대 140만 원을 감면한다. 취득일과 차종에 따른 그 밖의 감면과 공채 비용은 별도다. |
| 자동차세 | 배기량 기준 비영업용 승용차에만 차령 경감을 적용한다. 영업용·비영업용 전기 승용차 본세는 각각 2만·10만 원으로 구분했다. 일반버스·특수차는 크기, 화물차는 적재정량을 받는다. | [지방세법 제127조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1021848893), [제128조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1032974517), [제150·151조](https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20260101&lsiSeq=282559&nwJoYnInfo=Y), [부천시 세율표](https://bucheon.go.kr/site/homepage/menu/viewMenu?menuid=148006008003011)를 대조했다. 지방교육세 30%는 비영업용 승용차에 적용한다. 두 기분의 차령은 같다고 가정했다. 본세 10만 원 이하의 6월 일괄 납부 여부와 공제, 등록일별 일할 계산, 고지서 단수 처리, 조례에 따라 달라질 수 있다. |
| 연비 | 연간 비용을 구할 때 반올림된 월 비용을 열두 번 더하지 않는다. 3km에 1L, 1,000원/L로 매달 1km 달리면 연간 4,000원이다. | 사용 연료량과 이동 거리의 단순 비율이다. 기본 연료 가격은 입력 예시이며 실시간 유가를 가져오지 않는다. |
| 주택용 저압 전기요금 | 300kWh의 전력량요금은 8월 36,000원, 12월 45,460원이다. 7~8월은 300·450kWh, 그 외에는 200·400kWh가 누진 경계다. 여름·겨울의 1,000kWh 초과분도 분리했다. | [한전 저압 누진표](https://cyber.kepco.co.kr/ckepco/front/jsp/CY/H/C/CYHCHP00206.jsp), [기후환경요금](https://cyber.kepco.co.kr/ckepco/front/jsp/CY/H/C/CYHCHP00211.jsp), [2026년 4분기 연료비 조정단가](https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2759)를 확인했다. 모든 월 예시에 기후환경 9원과 연료비 조정 5원/kWh를 가정했다. 검침일 경계의 일할 계산, 주택용 고압·단일계약, 복지 할인 등은 제외한다. |

전력기금은 [전기사업법 시행령 제36조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=118786)의 2.7%를 적용한다. [한전 계산 예시](https://home.kepco.co.kr/kepco/front/html/KO/G/A/KOGAHP00516.html)는 구요율이어서 단수 처리만 참고했다. 부가세는 원 단위로 반올림하고 기금과 최종 청구액은 10원 미만을 버린다. [TV 수신료](https://www.kmcc.go.kr/download.do?fileNm=KMCC_2026.pdf#page=6)는 선택 시 2,500원을 더하며 전기 평균 단가에서는 뺀다.

## 건강과 날짜

| 계산기 | 수정과 확인 사례 | 적용 범위와 근거 |
| --- | --- | --- |
| 혈중알코올농도 | 이미 백분율인 결과에 100을 다시 곱하던 표시 오류를 수정했다. 70kg 남성, 19% 360mL 한 병의 이론값은 0.110%로 표시한다. 마신 술을 미리 채우지 않는다. | [도로교통법 제44조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032817423), [미국 도로교통안전국의 실제 측정 및 음주운전 안내](https://www.nhtsa.gov/risky-driving/drunk-driving), [교육 자료의 시간당 평균 감소량](https://www.nhtsa.gov/sites/nhtsa.gov/files/2023-04/15941-2023_Preliminary_School_Instructor_Guide-tag.pdf#page=218)을 대조했다. 기존 분포계수 0.7·0.6과 시간당 0.015%p 일률 감소를 가정한 모의 추정이다. 결과가 0이어도 운전 가능 여부, 적법성, 해소 시각을 판정하지 않는다. |
| BMI | 표시용 반올림 전 수치로 분류한다. 22.99가 23.0으로 표시돼도 분류는 정상이다. 감량·증량을 지시하는 표현을 참고 범위와의 차이로 바꿨다. | [대한비만학회 성인 기준](https://general.kosso.or.kr/html/user/core/view/reaction/main/kosso/inc/data/guideline2022_vol8.pdf#page=3)을 사용한다. 임신·소아청소년에게 일괄 적용할 수 없고 개인 진단이나 치료 목표로 쓸 수 없다. |
| 출산예정일 | 한국 시간 자정 직후에도 올바른 날짜를 사용한다. 마지막 생리 시작일 2026년 1월 1일의 40주째인 10월 8일을 ‘오늘’로 표시한다. | [영국 NHS 예정일 안내](https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/)를 참고했다. 28일 주기와 마지막 생리 시작일에 280일을 더하는 방식이다. 주기가 다르거나 날짜가 불확실하면 의료진의 검사가 필요하다. |
| 나이 | 윤일생은 평년 3월 1일, 다음 윤년에는 2월 29일을 기준으로 계산한다. 지정 기준일과 오늘이 다르면 생일 안내도 구분한다. | [법제처 만 나이 안내](https://www.moleg.go.kr/board.es?act=view&bid=0048&list_no=135813&mid=a10501000000), [청소년 보호법 제2조](https://www.law.go.kr/LSW/lsLawLinkInfo.do?chrClsCd=010202&lsId=000815&lsJoLnkSeq=1000061969&print=print)를 확인했다. 특정 법률의 예외를 계산만으로 판정하지 않는다. |
| 인생 남은 시간 | 365.25일씩 누적하던 방식을 실제 목표 생일까지의 달력 일수로 바꿨다. 목표 나이를 넘겼다면 남은 날을 0으로 제한한다. | 83세는 조절할 수 있는 가정이다. 분당 70회, 하루 7시간 수면, 세 끼도 단순 예시다. 개인의 사망 시점이나 기대여명 추정 기능은 없다. |
| 전역일 | 입대일을 포함했다. 2025년 1월 1일 육군 입대 예시에서 만료일은 2026년 6월 30일이다. 산업기능요원은 현역 대상과 보충역 대상을 구분한다. | [병역법 시행령 제27조](https://www.law.go.kr/LSW/lsLawLinkInfo.do?chrClsCd=010202&lsId=003626&lsJoLnkSeq=1000457858&print=print), [민법 제160조](https://www.law.go.kr/lsLinkProc.do?chrClsCd=010202&joNo=01600000&lsNm=%EB%AF%BC%EB%B2%95&mode=2), 병무청의 [현역병](https://www.mma.go.kr/board/boardView.do?gesipan_id=317&gsgeul_no=1501414&jbc_gonggibodo=0&mc=mma0002306), [사회복무요원](https://www.mma.go.kr/contents.do?mc=mma0000744&num=1), [산업기능·전문연구요원](https://www.mma.go.kr/incheon/contents.do?mc=mma0000760) 안내를 대조했다. 연장·단축·산입 제외 여부와 실제 종료일은 소속 기관에서 확인한다. |
| 디데이 | 1월 31일에서 3월 1일까지는 평년에 1개월 1일이다. 역순으로 넣어도 기간에 음수가 생기지 않는다. | 오늘 기준 D-day와 시작·목표일 사이의 기간을 구분한다. 달력 월을 먼저 센 뒤 남은 일수를 더하고 시작일은 빼고 센다. |

날짜 계산기는 한국 시간으로 오늘을 정하고 달력상의 날짜 차이를 센다. 입력 도중인 날짜와 존재하지 않는 날짜를 계산에 넣지 않는다.

## 실행 결과

14개 계산기별 Vitest 파일과 생활·금융 화면 시험 1개 파일에서 총 118개가 통과했다. 타입 검사와 서버 컴포넌트 이벤트 검사도 통과했다. 정적 내보내기에서 Chromium과 WebKit의 320·390·1,150px 너비로 주택담보대출과 나이 화면을 열었다. 기존 브라우저 시나리오가 찾는 제목, 입력과 계산 버튼, 월 상환액, 정수 연차, 세 가지 나이, 다음 생일 안내와 전체 가로 넘침을 확인했다. 320px 중고차 취득세 화면에서는 2천만 원 과세표준의 결과 140만 원과 교육세 0원을 확인했다.
