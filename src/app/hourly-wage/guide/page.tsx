import type { Metadata } from "next";
import { LaborGuide, won } from "@/components/calculators/LaborGuide";
import { calculateHourlyWage, MIN_HOURLY_WAGE_2026 } from "@/lib/calculators/hourlyWage";

export const metadata: Metadata = {
  title: "시급으로 월급과 연봉 계산하기",
  description:
    "2026년 최저시급 기준의 일급, 주급과 월급을 알아보고 월 209시간과 주휴수당 적용 조건을 확인합니다.",
};

export default function HourlyWageGuidePage() {
  const rows = [MIN_HOURLY_WAGE_2026, 11_000, 12_000, 15_000, 20_000].map((hourlyWage) => {
    const r = calculateHourlyWage({ weeklyHours: 40, includeHolidayPay: true, hourlyWage });
    return [won(hourlyWage), won(r.weeklyWage), won(r.monthlyWage)];
  });
  return (
    <LaborGuide
      path="/hourly-wage"
      title="시급을 월급으로 바꾸는 방법"
      intro="2026년 최저시급은 10,320원입니다. 하루 8시간이면 82,560원, 주 40시간 근무와 유급주휴 8시간을 포함한 월 환산액은 2,156,880원입니다."
      headers={["시급", "주급", "월급"]}
      rows={rows}
      note="주 40시간과 유급주휴 8시간을 포함한 세전 금액"
      faq={[
        [
          "209시간은 어디서 나오나요?",
          "일주일에 일하는 40시간과 유급주휴 8시간을 더하고 365 ÷ 7 ÷ 12를 곱하면 약 208.57시간입니다. 이 경우 고시 월 환산 기준인 209시간에 시급을 곱합니다. 연봉은 월급의 12배입니다.",
        ],
        [
          "매주 20시간만 일하면요?",
          "같은 사업장의 통상근로자가 주 5일·40시간 일할 때, 단시간 근로자의 주휴 시간은 주 소정근로시간의 5분의 1로 봅니다. 주휴 조건을 충족하면 근무 20시간과 주휴 4시간을 더한 24시간에 평균 주수인 365 ÷ 7 ÷ 12와 시급을 곱합니다.",
        ],
        [
          "주휴수당을 제외하고 볼 수 있나요?",
          "네. 주휴수당 포함을 해제하면 근무분만 계산합니다. 4주 평균 주 소정근로시간이 15시간 미만이면 자동으로 제외합니다. 근로관계를 한 주간 유지하고 소정근로일을 개근하는 조건도 확인하세요.",
        ],
        [
          "실제 월급과 다를 수 있나요?",
          "8시간 일급은 비교용입니다. 휴게시간은 빼고 매주 같은 소정근로시간을 적용합니다. 실제 지급액은 근무일수, 추가 근무, 수당, 세금과 보험료 등에 따라 달라집니다. 최저임금 위반 여부도 실제 산입 임금과 적용 대상을 확인해야 합니다.",
        ],
      ]}
      sources={[
        [
          "최저임금위원회 · 연도별 최저임금 결정 현황",
          "https://www.minimumwage.go.kr/minWage/policy/decisionMain.do",
        ],
        ["고용노동부 · 주휴수당 요건", "https://1350.moel.go.kr/rtmview.do?id=1000326823"],
        ["고용노동부 · 단시간 근로자의 소정근로시간", "https://1350.moel.go.kr/rtmview.do?id=1000306706"],
      ]}
    />
  );
}
