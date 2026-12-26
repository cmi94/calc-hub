import type { Metadata } from "next";
import { LaborGuide, won } from "@/components/calculators/LaborGuide";
import { calculateSalary } from "@/lib/calculators/salary";

export const metadata: Metadata = {
  title: "2026 연봉 실수령액 계산 방법과 보험료",
  description:
    "직장가입자의 국민연금, 건강보험, 장기요양보험, 고용보험과 연간 소득세 추정 방법을 설명합니다.",
};

export default function SalaryGuidePage() {
  const rows = [3000, 4000, 5000, 6000, 8000, 10000, 15000].map((n) => {
    const r = calculateSalary({ annualSalary: n * 10_000, dependents: 1 });
    return [n.toLocaleString("ko-KR") + "만 원", won(r.totalDeduction), won(r.monthlyNetSalary)];
  });
  return (
    <LaborGuide
      path="/salary"
      title="연봉에서 매달 얼마가 남을까요?"
      intro="2026년 한 해 동안 같은 월급을 받는 직장가입자 기준입니다. 연봉을 12로 나눈 월 급여에서 본인 부담 보험료와 예상 세금을 뺍니다."
      headers={["세전 연봉", "월 공제", "월 실수령액"]}
      rows={rows}
      note="2026년 하반기 예시 · 본인 1명, 비과세액 없음"
      faq={[
        [
          "국민연금은 언제 달라지나요?",
          "근로자 부담률은 4.75%입니다. 월 소득의 천 원 미만을 버린 뒤 1~6월에는 40만~637만 원, 7~12월에는 41만~659만 원 범위를 적용합니다. 연간 예상액에는 상반기와 하반기를 각각 6개월씩 반영합니다.",
        ],
        [
          "다른 보험료는 어떻게 계산하나요?",
          "건강보험은 월 보수의 3.595%로 월 10,080원~4,591,740원 범위입니다. 장기요양보험은 건강보험료에 0.9448 ÷ 7.19를 곱합니다. 고용보험은 일반 근로자 부담분 0.9%를 적용합니다. 산재보험료는 급여에서 빼지 않습니다.",
        ],
        [
          "기본공제 인원은 누구를 세나요?",
          "본인과 기본공제 요건을 충족한 가족만 더해 주세요. 한 명당 연 150만 원을 공제합니다. 비과세액은 연봉에 포함된 금액 중 세금과 보험료 모두에서 제외되는 월 금액만 적습니다.",
        ],
        [
          "회사 급여명세서와 다를 수 있나요?",
          "과세 급여에서 근로소득공제, 인적공제, 연금보험료를 차감하고 누진세율과 근로소득세액공제를 적용합니다. 나머지 보험료를 공제하는 방식과 표준세액공제 13만 원을 받는 방식 중 세금이 적은 쪽을 씁니다. 월 소득세는 연간 추정액의 12분의 1, 지방소득세는 그 10%입니다.",
        ],
        [
          "어디까지 반영하나요?",
          "보험료와 월 세금은 각 10원 미만을 버립니다. 회사의 간이세액표 원천징수, 신고 보수 차이, 보험료 정산, 자녀·의료비·신용카드 등 추가 공제는 반영하지 않습니다. 가입 제외자나 급여가 일정하지 않은 경우 결과가 달라질 수 있습니다.",
        ],
      ]}
      sources={[
        ["국민연금공단 · 기준소득월액", "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0038M0.do"],
        ["국민연금공단 · 사업장가입자 보험료율", "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0097M0.do"],
        [
          "국민건강보험공단 · 2026년 보험료율",
          "https://edi.nhis.or.kr/portal/images/popup/20251204_pop01longdesc.html",
        ],
        ["국세청 · 근로소득 세율", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7873&mi=2227"],
        [
          "국가법령정보센터 · 근로소득공제",
          "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029623697",
        ],
      ]}
    />
  );
}
