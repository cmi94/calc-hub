import type { Metadata } from "next";
import { LaborGuide, won } from "@/components/calculators/LaborGuide";
import { calculateWeeklyHolidayPay, MIN_HOURLY_WAGE_2026 } from "@/lib/calculators/weeklyHolidayPay";

export const metadata: Metadata = {
  title: "주휴수당 계산과 지급 요건",
  description:
    "4주 평균 소정근로시간과 개근 여부에 따른 주휴수당, 2026년 최저임금 기준 임금 예시를 안내합니다.",
};

export default function WeeklyHolidayPayGuidePage() {
  const rows = [14, 15, 20, 30, 40].map((weeklyHours) => {
    const r = calculateWeeklyHolidayPay({ weeklyHours, hourlyWage: MIN_HOURLY_WAGE_2026 });
    return [weeklyHours + "시간", won(r.holidayPayPerWeek), won(r.monthlyTotalWage)];
  });
  return (
    <LaborGuide
      path="/weekly-holiday-pay"
      title="주휴수당을 받는 조건과 금액"
      intro="4주 동안의 1주 평균 소정근로시간이 15시간 이상인지 먼저 확인하세요. 한 주 동안 근로관계가 이어지고 일하기로 한 날을 모두 출근했다면 유급주휴를 적용합니다."
      headers={["주 소정시간", "주당 주휴", "세전 월급"]}
      rows={rows}
      note="2026년 시급 10,320원 · 매주 같은 시간 근로, 개근 가정"
      faq={[
        [
          "한 주에 20시간 일하면 몇 시간분을 받나요?",
          "같은 직종의 통상근로자가 주 5일, 40시간 근무한다는 가정에서 한 주 20시간을 5로 나누면 4시간입니다. 최저시급에 4를 곱한 세전 41,280원이 한 주의 주휴수당입니다.",
        ],
        [
          "주마다 일하는 시간이 다르면요?",
          "4주 미만 근무했다면 그 기간을 평균합니다. 단시간 근로자는 해당 기간의 소정근로시간을 통상근로자의 총 소정근로일수로 나눠 하루분을 구합니다. 이 계산기는 매주 같은 시간과 통상근로자의 주 5일 근무를 가정합니다.",
        ],
        [
          "시급에 주휴수당이 이미 포함됐나요?",
          "계약서의 기본 시급과 주휴수당이 구분되어 있는지 확인하세요. 두 금액을 더한 시급을 넣고 주휴수당까지 선택하면 중복으로 계산될 수 있습니다.",
        ],
        [
          "월급에 포함한 주휴 시간은 몇 시간인가요?",
          "주 40시간과 주휴 8시간을 합친 월 209시간 예시에서는 근무 174시간과 주휴 35시간으로 나눠 표시합니다. 다른 경우에는 주 유급 시간에 365 ÷ 7 ÷ 12를 곱합니다. 달력과 실제 출근일에 따라 지급액이 다를 수 있습니다.",
        ],
      ]}
      sources={[
        ["고용노동부 · 주휴수당 요건", "https://1350.moel.go.kr/rtmview.do?id=1000326823"],
        ["고용노동부 · 단시간 근로자의 소정근로시간", "https://1350.moel.go.kr/rtmview.do?id=1000306706"],
        [
          "국가법령정보센터 · 근로기준법 제18조",
          "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027161153",
        ],
        [
          "최저임금위원회 · 연도별 최저임금 결정 현황",
          "https://www.minimumwage.go.kr/minWage/policy/decisionMain.do",
        ],
      ]}
    />
  );
}
