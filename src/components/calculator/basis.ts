export type Basis = { title: string; scope: string; checked: string; sources: [string, string][] };
export const basis: Record<string, Basis> = {
  salary: {
    title: "2026년 직장가입자 · 상·하반기 연금 상한 구분",
    scope: "월 소득세는 연간 세액을 나눈 추정치입니다. 급여명세서의 원천징수액과 차이가 날 수 있어요.",
    checked: "2026-12-26",
    sources: [
      ["국민연금공단 보험료율", "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0097M0.do"],
      ["기준소득월액 변동", "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0038M0.do"],
      [
        "국민건강보험공단 2026년 요율",
        "https://edi.nhis.or.kr/portal/images/popup/20251204_pop01longdesc.html",
      ],
      ["소득세법 제55조 누진세율", "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1026637493"],
    ],
  },
  severance: {
    title: "법정 퇴직금 · 퇴직일 직전 3개월",
    scope: "평균임금과 통상임금의 차이, 근속기간을 확인하세요. 퇴직연금 수익은 포함하지 않아요.",
    checked: "2026-12-26",
    sources: [
      ["고용노동부 계산기", "https://moel.go.kr/retirementpayCal.do"],
      ["지급 요건", "https://1350.moel.go.kr/home/hp/data/faqView.do?faq_idx=1000000808"],
      ["연차수당", "https://1350.moel.go.kr/rtmview.do?id=1000281099"],
    ],
  },
  "hourly-wage": {
    title: "2026년 시급 환산",
    scope: "휴게시간과 가산수당을 빼고 계산해요. 주휴수당은 해당하는 경우에만 포함하세요.",
    checked: "2026-12-26",
    sources: [
      ["최저임금위원회", "https://www.minimumwage.go.kr/minWage/policy/decisionMain.do"],
      [
        "4주 평균 주 15시간",
        "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027161153",
      ],
      ["그 주의 개근과 근로관계 유지", "https://1350.moel.go.kr/rtmview.do?id=1000326823"],
    ],
  },
  "weekly-holiday-pay": {
    title: "2026년 주휴수당",
    scope: "개근 여부와 4주간의 평균 소정근로시간을 확인하세요.",
    checked: "2026-12-26",
    sources: [
      [
        "4주 평균 주 15시간",
        "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027161153",
      ],
      ["그 주의 개근과 근로관계 유지", "https://1350.moel.go.kr/rtmview.do?id=1000326823"],
      ["단시간 근로자의 하루 소정근로시간", "https://1350.moel.go.kr/rtmview.do?id=1000306706"],
    ],
  },
  "unemployment-benefit": {
    title: "2026년 이직한 상용근로자",
    scope: "구직급여의 예상액입니다. 수급 자격과 실제 인정 일수는 고용센터에서 결정해요.",
    checked: "2026-12-26",
    sources: [
      ["고용노동부 2026년 일액", "https://1350.moel.go.kr/rtmview.do?id=1000329198"],
      ["이직 당시 연령·피보험기간별 120~270일", "https://1350.moel.go.kr/rtmview.do?id=1000324861"],
      ["고용24 모의계산", "https://www.work24.go.kr/cm/c/f/1100/selecSimulate.do?systId=SI00000411"],
    ],
  },
  "income-tax": {
    title: "2026년 기준 · 단일 사업소득",
    scope: "이미 납부한 세금과 다른 소득은 합산하지 않아요. 경비율은 업종과 귀속연도에 따라 달라져요.",
    checked: "2026-12-26",
    sources: [
      [
        "국세청 종합소득세 신고 안내",
        "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7664&mi=2231",
      ],
      ["국세청 세율", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7669&mi=2224"],
      ["소득세법 시행규칙 제67조", "https://www.law.go.kr/lsInfoP.do?joNo=007100&lsId=007507"],
    ],
  },
  "gift-tax": {
    title: "거주자의 일반 증여",
    scope: "종전 증여와 사용한 공제를 함께 확인하세요. 혼인·출산 추가공제와 세대생략 할증은 제외해요.",
    checked: "2026-12-26",
    sources: [
      ["국세청 증여재산 합산 안내", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7960"],
      ["친족 범위와 공제", "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1017635991"],
      ["국세청 신고기한", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7730&mi=2309"],
    ],
  },
  "inheritance-tax": {
    title: "거주자 상속 · 전체 재산 기준",
    scope: "일반 장례비와 배우자 공제에 한도가 있어요. 상속인별 최종 납부액은 달라질 수 있어요.",
    checked: "2026-12-26",
    sources: [
      ["국세청 상속공제 안내", "https://nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7956&mi=6528"],
      [
        "국세청 장례비용",
        "https://taxlaw.nts.go.kr/downloadPDFFile.do?fleId=300000000000991467&fleSn=896290#page=43",
      ],
      [
        "민법 제1009조",
        "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032404221",
      ],
    ],
  },
  "year-end-tax": {
    title: "2026년 귀속 근로소득",
    scope: "연간 기납부액은 지방소득세를 포함해 입력하세요. 주택자금과 연금계좌 등 일부 공제는 제외해요.",
    checked: "2026-12-26",
    sources: [
      [
        "국세청 2026년 귀속 연말정산 변경점",
        "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780",
      ],
      ["자녀세액공제", "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029624009"],
      ["카드 한도", "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1032251007"],
    ],
  },
  "capital-gains-tax": {
    title: "2026년 주택 양도",
    scope: "다주택 중과 경과규정과 비과세 요건을 먼저 확인하세요. 계약일과 잔금일에 따라 적용이 달라져요.",
    checked: "2026-12-26",
    sources: [
      [
        "국세청 다주택자 중과 유예 종료 안내",
        "https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=&nttSn=1349339",
      ],
      ["국세청 고가주택 계산 예", "https://g.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=8799&mi=12271"],
      [
        "소득세법 제104조",
        "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1034034049",
      ],
    ],
  },
  "brokerage-fee": {
    title: "서울시 주택 중개보수 상한",
    scope: "지역·건물 종류에 따라 기준이 다릅니다. 부가가치세는 별도예요.",
    checked: "2026-12-26",
    sources: [["서울시 주택 중개보수표", "https://land.seoul.go.kr/land/broker/brokerageCommission.do"]],
  },
  "property-acquisition-tax": {
    title: "2026년 주택 취득",
    scope: "취득일의 주택 수와 지역, 면적에 따라 달라져요. 감면 가능 여부는 관할 지자체에서 확인하세요.",
    checked: "2026-12-26",
    sources: [
      [
        "서울시 ETAX 주택 취득세 계산",
        "https://etax.seoul.go.kr/AcqutaxCalcAction.view?gl_gubun=l&gnb_id=0610&lnb_id=0610",
      ],
      ["지방세법 제11조", "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032783595"],
      ["순천시 표", "https://www.suncheon.go.kr/tax/0002/0001/0001/"],
    ],
  },
  "registration-cost": {
    title: "주택 매매에 따른 소유권 이전등기",
    scope: "채권을 즉시 팔 때의 비용과 등기 신청 수수료를 합산해요. 취득세와 법무사 비용은 별도예요.",
    checked: "2026-12-26",
    sources: [
      [
        "법제처 찾기 쉬운 생활법령의 지역별 매입표",
        "https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getCurrentPagePdf.do?csmfldSeq=566&itrfldNo=3&itritmNo=1&itrrlNo=3#page=6",
      ],
      ["주택도시기금 국민주택채권", "https://nhuf.molit.go.kr/FP/FP07/FP0705/FP070504.jsp"],
      ["등기 신청 수수료", "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=122144"],
    ],
  },
  "housing-subscription-score": {
    title: "민영주택 일반공급 가점제",
    scope: "모집공고일과 배우자의 통장 가입기간을 확인하세요. 실제 자격은 공고별로 달라요.",
    checked: "2026-12-26",
    sources: [
      [
        "주택공급에 관한 규칙 별표 1 (PDF)",
        "https://www.law.go.kr/LSW/flDownload.do?flNm=%EA%B0%80%EC%A0%90%EC%A0%9C+%EC%A0%81%EC%9A%A9%EA%B8%B0%EC%A4%80%28%EC%A0%9C2%EC%A1%B0%EC%A0%9C8%ED%98%B8+%EA%B4%80%EB%A0%A8%29&flSeq=171703165#page=3",
      ],
      [
        "배우자 통장 합산 예시",
        "https://www.inje.go.kr/egf/bp/board/article/download?fileSeq=107603#page=22",
      ],
    ],
  },
  "area-converter": {
    title: "면적 환산",
    scope: "1㎡는 0.3025평으로, 1피트는 0.3048m로 계산해요.",
    checked: "2026-12-26",
    sources: [
      [
        "부산 사상구 환산 안내",
        "https://www.sasang.go.kr/council/board/view.sasang?boardId=BBS_0000108&dataSid=151056&menuCd=DOM_000000102002001000&orderBy=REGISTER_DATE+DESC&startPage=13",
      ],
      ["미국 NIST 국제피트", "https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors"],
    ],
  },
  mortgage: {
    title: "고정금리 · 원리금균등상환",
    scope: "거치기간 없이 매월 갚는다고 가정해요. 대출 승인 한도와 실제 납부 금액은 약정서에서 확인하세요.",
    checked: "2026-12-26",
    sources: [
      [
        "한국주택금융공사 상환 방식 설명",
        "https://www.hf.go.kr/cms/etcResourceDown.do?key=%24cms%24AwRg+sBsEExjlgBYRIHQAcAmAzIA&site=%24cms%24NYeyA#page=5",
      ],
    ],
  },
  "jeonse-loan": {
    title: "만기일시상환",
    scope: "연 이자를 12로 나눠 월평균 이자를 구해요. 월별 일수와 보증료는 반영하지 않아요.",
    checked: "2026-12-26",
    sources: [
      ["주택도시기금 상품 안내", "https://nhuf.molit.go.kr/FP/FP05/FP0502/FP05020101.jsp"],
      ["HUG 안내", "https://www.khug.or.kr/hug/web/ig/dr/igdr000003.jsp"],
    ],
  },
  "car-installment": {
    title: "고정금리 · 원리금균등상환",
    scope:
      "선수금을 뺀 원금으로 계산해요. 무이자는 총액이 원금과 같으며 회차별 납입액에 원 단위 차이가 생길 수 있어요.",
    checked: "2026-12-26",
    sources: [
      [
        "한국주택금융공사 상환 방식 설명",
        "https://www.hf.go.kr/cms/etcResourceDown.do?key=%24cms%24AwRg+sBsEExjlgBYRIHQAcAmAzIA&site=%24cms%24NYeyA#page=5",
      ],
    ],
  },
  "used-car-tax": {
    title: "2026년 비영업용 차량 · 경차 제외",
    scope:
      "공채와 증지 비용은 별도입니다. 전기 승용차 감면은 2026년 12월 31일까지의 고시 대상 차량에만 적용해요.",
    checked: "2026-12-26",
    sources: [
      ["부산시 차량등록사업소의 세액 계산", "https://www.busan.go.kr/car/crregistfeecal"],
      ["지방세법 제17조", "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031175559"],
      ["지방세특례제한법 제66조", "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1018475201"],
    ],
  },
  "car-tax": {
    title: "2026년 자동차 보유세",
    scope: "연간 보유를 가정해요. 실제 등록일과 차령, 자치단체 조례에 따라 고지액이 달라져요.",
    checked: "2026-12-26",
    sources: [
      [
        "지방세법 제127조",
        "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1021848893",
      ],
      [
        "제150·151조",
        "https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20260101&lsiSeq=282559&nwJoYnInfo=Y",
      ],
      ["부천시 세율표", "https://bucheon.go.kr/site/homepage/menu/viewMenu?menuid=148006008003011"],
    ],
  },
  "electricity-bill": {
    title: "2026년 4분기 단가 · 주택용 저압",
    scope:
      "월 선택은 누진 구간을 바꿉니다. 연료비 조정단가는 모든 달에 같은 값을 적용해요. 검침일별 일할 계산과 복지 할인은 제외해요.",
    checked: "2026-12-26",
    sources: [
      ["한전 저압 누진표", "https://cyber.kepco.co.kr/ckepco/front/jsp/CY/H/C/CYHCHP00206.jsp"],
      [
        "2026년 4분기 연료비 조정단가",
        "https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2759",
      ],
      [
        "전기사업법 시행령 제36조",
        "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=118786",
      ],
    ],
  },
  age: {
    title: "만 나이 · 기준일 현재",
    scope: "생일을 기준으로 계산해요. 개별 법령에 연도 기준을 따로 둔 경우가 있어요.",
    checked: "2026-12-26",
    sources: [
      [
        "법제처 만 나이 안내",
        "https://www.moleg.go.kr/board.es?act=view&bid=0048&list_no=135813&mid=a10501000000",
      ],
      [
        "청소년 보호법 제2조",
        "https://www.law.go.kr/LSW/lsLawLinkInfo.do?chrClsCd=010202&lsId=000815&lsJoLnkSeq=1000061969&print=print",
      ],
    ],
  },
  bmi: {
    title: "한국 성인 체질량지수",
    scope: "표시값을 반올림하기 전 수치로 분류해요. 어린이와 임신부에게 그대로 적용할 수 없어요.",
    checked: "2026-12-26",
    sources: [
      [
        "대한비만학회 성인 기준",
        "https://general.kosso.or.kr/html/user/core/view/reaction/main/kosso/inc/data/guideline2022_vol8.pdf#page=3",
      ],
    ],
  },
  bac: {
    title: "위드마크 방식의 가정값",
    scope: "이 수치로 실제 혈중알코올농도나 운전 가능 여부를 판단할 수 없어요. 음주 후에는 운전하지 마세요.",
    checked: "2026-12-26",
    sources: [
      [
        "도로교통법 제44조",
        "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032817423",
      ],
      [
        "미국 도로교통안전국의 실제 측정 및 음주운전 안내",
        "https://www.nhtsa.gov/risky-driving/drunk-driving",
      ],
      [
        "교육 자료의 시간당 평균 감소량",
        "https://www.nhtsa.gov/sites/nhtsa.gov/files/2023-04/15941-2023_Preliminary_School_Instructor_Guide-tag.pdf#page=218",
      ],
    ],
  },
  "due-date": {
    title: "28일 주기 가정",
    scope: "마지막 생리가 시작된 날에 280일을 더해요. 실제 예정일은 진료 결과에 따라 달라질 수 있어요.",
    checked: "2026-12-26",
    sources: [["영국 NHS 예정일 안내", "https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/"]],
  },
  "military-discharge": {
    title: "입대일을 포함한 복무기간",
    scope:
      "복무기간 연장·단축, 복무에 포함되지 않는 기간은 반영하지 않아요. 최종 날짜는 소속 기관에서 확인하세요.",
    checked: "2026-12-26",
    sources: [
      [
        "병역법 시행령 제27조",
        "https://www.law.go.kr/LSW/lsLawLinkInfo.do?chrClsCd=010202&lsId=003626&lsJoLnkSeq=1000457858&print=print",
      ],
      [
        "현역병",
        "https://www.mma.go.kr/board/boardView.do?gesipan_id=317&gsgeul_no=1501414&jbc_gonggibodo=0&mc=mma0002306",
      ],
      ["사회복무요원", "https://www.mma.go.kr/contents.do?mc=mma0000744&num=1"],
      ["산업기능·전문연구요원", "https://www.mma.go.kr/incheon/contents.do?mc=mma0000760"],
    ],
  },
  lotto: {
    title: "로또 6/45",
    scope: "1부터 45까지 중복 없이 여섯 개를 뽑아요. 번호 생성 조건은 당첨 예측과 무관해요.",
    checked: "2026-12-26",
    sources: [["동행복권 로또 6/45", "https://m.dhlottery.co.kr/lt645/intro"]],
  },
  "lotto-probability": {
    title: "로또 6/45 · 독립 추첨 가정",
    scope:
      "한 게임은 8,145,060가지 조합 중 하나입니다. 같은 회차에 겹치는 번호를 여러 번 사는 경우와 달라요.",
    checked: "2026-12-26",
    sources: [["동행복권 로또 6/45", "https://m.dhlottery.co.kr/lt645/intro"]],
  },
};
