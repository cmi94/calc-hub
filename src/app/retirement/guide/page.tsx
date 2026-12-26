import type { Metadata } from "next";
import { LaborGuide, won } from "@/components/calculators/LaborGuide";
import { calculateSeverance } from "@/lib/calculators/severance";

export const metadata: Metadata = {
  title: "퇴직금 계산 방법과 퇴직일 기준",
  description: "계속근로기간, 주 15시간 요건, 직전 3개월 평균임금과 상여금·연차수당 반영 방법을 설명합니다.",
};
export default function RetirementGuidePage() {
  const rows = [2025, 2024, 2023, 2021, 2016].map((year) => {
    const r = calculateSeverance({
      startDate: year + "-01-01",
      endDate: "2026-01-01",
      lastThreeMonthsPay: 9_000_000,
    });
    return [year + "년 1월 1일", r.workDays.toLocaleString("ko-KR") + "일", won(r.severancePay)];
  });
  return (
    <LaborGuide
      path="/retirement"
      title="퇴직금 계산 방법"
      intro="퇴직금은 1일 평균임금 × 30 × (재직일수 ÷ 365)로 계산합니다. 1일 통상임금이 평균임금보다 크면 통상임금을 적용합니다."
      headers={["입사일", "재직일수", "세전 퇴직금"]}
      rows={rows}
      note="2026년 1월 1일 퇴직 예시 · 주 40시간, 92일간 900만 원, 추가 수당과 통상임금 미입력"
      faq={[
        [
          "퇴직일은 어떤 날인가요?",
          "12월 31일까지 재직했다면 다음 해 1월 1일을 씁니다. 입사일부터 마지막 재직일까지 휴일까지 포함해서 셉니다. 평균임금 계산에는 위 예시의 경우 10월 1일부터 12월 31일까지 92일을 씁니다.",
        ],
        [
          "언제 퇴직금이 발생하나요?",
          "같은 사용자 아래 계속근로기간이 1년 이상이고 4주 평균 주 소정근로시간이 15시간 이상인 경우를 계산합니다. 매주 일정한 근무를 전제로 하므로 주 15시간을 넘나들거나 근무가 중단된 경우 별도 확인이 필요합니다.",
        ],
        [
          "어떤 임금을 더하나요?",
          "퇴직 전 3개월에 해당하는 세전 임금에 산입 요건을 충족하는 연간 상여금과 연차수당의 3/12를 더한 뒤 해당 기간의 달력 일수로 나눕니다. 임금에 이미 포함한 수당을 중복해 적지 마세요.",
        ],
        [
          "퇴직하며 받는 연차수당도 포함하나요?",
          "퇴직 때문에 비로소 지급 사유가 생긴 미사용 연차수당은 제외합니다. 퇴직 전 이미 지급 사유가 생긴 산입 대상 수당과 구분하세요.",
        ],
        [
          "실제 지급액과 차이가 생기는 경우는요?",
          "통상임금을 비워 두면 평균임금만 씁니다. 육아휴직 등 제외 기간, 퇴직금 중간정산, 퇴직소득세와 DC형 퇴직연금의 운용 결과는 반영하지 않습니다. 퇴직금은 원칙적으로 지급 사유 발생일로부터 14일 안에 지급하며 특별한 사정이 있으면 당사자 합의로 연장할 수 있습니다.",
        ],
      ]}
      sources={[
        ["고용노동부 · 퇴직금 계산과 예시", "https://moel.go.kr/retirementpayCal.do"],
        [
          "고용노동부 · 지급 요건과 계산 기준",
          "https://1350.moel.go.kr/home/hp/data/faqView.do?faq_idx=1000000808",
        ],
        ["고용노동부 · 연차수당 산입 기준", "https://1350.moel.go.kr/rtmview.do?id=1000281099"],
      ]}
    />
  );
}
