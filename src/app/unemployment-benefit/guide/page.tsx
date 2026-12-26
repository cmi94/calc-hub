import type { Metadata } from "next";
import { LaborGuide, won } from "@/components/calculators/LaborGuide";
import {
  calculateUnemploymentBenefit,
  insurancePeriods,
  DAILY_BENEFIT_MAX,
  DAILY_BENEFIT_MIN,
} from "@/lib/calculators/unemploymentBenefit";

export const metadata: Metadata = {
  title: "2026 실업급여 계산 방법과 수급 요건",
  description:
    "상용근로자의 고용보험 피보험기간에 따른 소정급여일수, 구직급여일액 상한액과 소정근로시간별 하한액을 안내합니다.",
};

export default function UnemploymentBenefitGuidePage() {
  const r = calculateUnemploymentBenefit({
    ageGroup: "under50",
    insurancePeriod: "1to3",
    averageDailyWage: (3_000_000 * 3) / 91,
  });
  return (
    <LaborGuide
      path="/unemployment-benefit"
      title="구직급여는 얼마나 받을 수 있나요?"
      intro="2026년에 이직한 상용근로자가 수급자격을 인정받은 경우입니다. 하루 구직급여에 소정급여일수를 곱해 모든 기간에 실업인정을 받았을 때의 예상 총액을 구합니다."
      headers={["피보험기간", "만 50세 미만", "만 50세 이상 또는 장애인"]}
      rows={insurancePeriods.map((p) => [p.label, p.under50 + "일", p["50above"] + "일"])}
      note="마지막 이직 당시 만 나이와 고용보험 피보험기간 기준"
      faq={[
        [
          "수급자격은 어떻게 확인하나요?",
          "일반적으로 이직 전 18개월 중 보수를 받는 기초가 된 피보험단위기간이 180일 이상이어야 합니다. 가입한 달력 일수와 다릅니다. 이직 사유, 일할 의사와 능력, 적극적인 재취업 활동도 심사합니다. 초단시간 근로자 등은 기준 기간이 다를 수 있습니다.",
        ],
        [
          "일액 상한과 하한은 얼마인가요?",
          "퇴직 전 평균임금과 통상임금 중 높은 1일 임금의 60%를 구합니다. 하루 상한은 " +
            won(DAILY_BENEFIT_MAX) +
            "입니다. 하한은 최저시급 10,320원의 80%에 이직확인서상 1일 소정근로시간을 곱해 구합니다. 4시간이면 33,024원, 8시간이면 " +
            won(DAILY_BENEFIT_MIN) +
            "입니다.",
        ],
        [
          "월평균 급여가 300만 원이라면?",
          "직전 3개월이 91일이고 통상임금을 따로 입력하지 않았다면 900만 원을 91일로 나눕니다. 1일 소정근로시간이 8시간이면 하한이 적용돼 일액은 " +
            won(r.dailyBenefit) +
            "입니다. 만 50세 미만이고 장애인에 해당하지 않으며 피보험기간이 2년이면 " +
            r.benefitDays +
            "일간 총 " +
            won(r.totalBenefit) +
            "으로 추정합니다.",
        ],
        [
          "실제 지급액도 같은가요?",
          "실업인정을 받은 일수와 재취업 시점에 따라 달라집니다. 월평균 급여는 이직 전 3개월의 산입 대상 임금 합계를 3으로 나눠 적고 휴일을 포함한 실제 달력 일수를 선택하세요. 제외 기간이 있거나 일용근로자, 예술인, 자영업자 등은 고용24에서 해당 유형을 확인해 주세요.",
        ],
      ]}
      sources={[
        ["고용노동부 · 2026년 구직급여일액", "https://1350.moel.go.kr/rtmview.do?id=1000329198"],
        [
          "고용24 · 실업급여 모의계산 및 수급자격",
          "https://www.work24.go.kr/cm/c/f/1100/selecSimulate.do?systId=SI00000411",
        ],
        [
          "국가법령정보센터 · 고용보험법 제45조",
          "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033135855",
        ],
      ]}
    />
  );
}
