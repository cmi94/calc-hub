"use client";

import { useState } from "react";
import {
  calculateUnemploymentBenefit,
  insurancePeriods,
  type AgeGroup,
  type InsurancePeriod,
} from "@/lib/calculators/unemploymentBenefit";
import { LaborForm, Money, amount, won, Breakdown, inputClass } from "./LaborForm";

export default function UnemploymentBenefitCalculator() {
  const [wage, setWage] = useState("");
  const [ordinary, setOrdinary] = useState("");
  const [age, setAge] = useState<AgeGroup>("under50");
  const [period, setPeriod] = useState<InsurancePeriod>("1to3");
  const [days, setDays] = useState("91");
  const [hours, setHours] = useState("8");
  return (
    <LaborForm
      guide="unemployment-benefit"
      calculate={() => {
        const monthly = amount(wage);
        if (!Number.isSafeInteger(monthly) || monthly < 1 || monthly > 1_000_000_000_000)
          throw new RangeError("월평균 급여를 1원~1조 원 사이의 정수로 입력하세요.");
        return calculateUnemploymentBenefit({
          averageDailyWage: (monthly * 3) / Number(days),
          ordinaryDailyWage: amount(ordinary, true),
          dailyHours: Number(hours),
          ageGroup: age,
          insurancePeriod: period,
        });
      }}
      show={(r) => (
        <Breakdown
          title="전 기간 수급 시 예상 총액"
          total={r.totalBenefit}
          rows={[
            ["1일 평균임금", won(r.averageDailyWage)],
            ["통상임금과 비교한 일급", won(r.baseDailyWage)],
            ["상·하한 적용 전 60%", won(r.rawDailyBenefit)],
            [r.dailyHours + "시간 기준 하한", won(r.dailyBenefitMin)],
            ["1일 상한", won(r.dailyBenefitMax)],
            ["구직급여일액", won(r.dailyBenefit)],
            ["소정급여일수", r.benefitDays + "일"],
          ]}
        >
          <p className="rounded-lg bg-gray-50 p-3">
            {r.dailyBenefit > r.rawDailyBenefit
              ? "소정근로시간에 따른 하한액을 적용했어요."
              : r.dailyBenefit < r.rawDailyBenefit
                ? "2026년 구직급여 상한액을 적용했어요."
                : "상·하한 안에 있어 일급의 60%를 적용했어요."}
          </p>
          <p className="text-xs text-gray-600">
            이직 전 3개월 월평균 급여에 3을 곱해 {days}일로 나눴어요. 수급자격과 실제 지급일수는 고용센터
            심사와 실업인정 결과에 따라 달라져요.
          </p>
        </Breakdown>
      )}
    >
      <p className="text-sm text-gray-600">
        2026년에 이직한 상용근로자가 구직급여 수급자격을 인정받았다고 가정해요. 일반적으로 이직 전 18개월 중
        피보험단위기간이 180일 이상이어야 해요.
      </p>
      <Money
        label="퇴직 전 3개월 월평균 급여 (세전)"
        value={wage}
        change={setWage}
        example="3,000,000"
        hint="세 달치 임금 합계를 3으로 나눈 금액이에요."
      />
      <div className="grid gap-3 text-sm font-medium sm:grid-cols-2">
        <label>
          최근 3개월 달력 일수
          <select value={days} onChange={(e) => setDays(e.target.value)} className={inputClass + " mt-1"}>
            {[89, 90, 91, 92].map((n) => (
              <option key={n} value={n}>
                {n}일
              </option>
            ))}
          </select>
        </label>
        <label>
          1일 소정근로시간
          <select value={hours} onChange={(e) => setHours(e.target.value)} className={inputClass + " mt-1"}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}시간
              </option>
            ))}
          </select>
          <small className="text-xs font-normal text-gray-600">이직확인서 기준</small>
        </label>
      </div>
      <Money
        label="1일 통상임금 (선택)"
        value={ordinary}
        change={setOrdinary}
        example="120,000"
        hint="평균임금보다 높으면 적용해요. 비우면 평균임금으로 추정해요."
      />
      <label className="block text-sm font-medium">
        이직 당시 연령 구분
        <select
          value={age}
          onChange={(e) => setAge(e.target.value as AgeGroup)}
          className={inputClass + " mt-1"}
        >
          <option value="under50">만 50세 미만</option>
          <option value="50above">만 50세 이상 또는 장애인</option>
        </select>
      </label>
      <label className="block text-sm font-medium">
        고용보험 피보험기간
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as InsurancePeriod)}
          className={inputClass + " mt-1"}
        >
          {insurancePeriods.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    </LaborForm>
  );
}
