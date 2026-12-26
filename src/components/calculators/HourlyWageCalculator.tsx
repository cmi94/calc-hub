"use client";

import { useState } from "react";
import { calculateWeeklyHolidayPay, MIN_HOURLY_WAGE_2026 } from "@/lib/calculators/weeklyHolidayPay";
import { LaborForm, Money, Hours, amount, won, Breakdown } from "./LaborForm";

export function WageForm({ holiday }: { holiday: boolean }) {
  const [wage, setWage] = useState("");
  const [hours, setHours] = useState("40");
  const [eligible, setEligible] = useState(true);
  return (
    <LaborForm
      guide={holiday ? "weekly-holiday-pay" : "hourly-wage"}
      calculate={() =>
        calculateWeeklyHolidayPay({
          hourlyWage: amount(wage),
          weeklyHours: Number(hours),
          eligibleWeek: eligible,
        })
      }
      show={(r) => (
        <Breakdown
          title={holiday ? "주당 주휴수당" : "세전 월급 환산"}
          total={holiday ? r.holidayPayPerWeek : r.monthlyWage}
          rows={[
            ["8시간 기준 일급", won(r.dailyWage)],
            ["주휴 시간", r.holidayHours.toLocaleString("ko-KR") + "시간"],
            ["주당 주휴수당", won(r.holidayPayPerWeek)],
            ["주급 합계", won(r.weeklyWage)],
            ["월 주휴수당 환산", won(r.holidayPayPerMonth)],
            ["월 유급 시간", r.paidHours.toLocaleString("ko-KR", { maximumFractionDigits: 2 }) + "시간"],
            ["월 총 임금", won(r.monthlyWage)],
            ["연봉 환산", won(r.annualWage)],
          ]}
        >
          {!r.isAboveMinWage && (
            <p className="rounded-lg bg-red-50 p-3">
              입력한 기본 시급이 2026년 최저시급 {won(r.minWage)}보다 낮아요. 실제 적용 여부는 임금 구성을
              확인하세요.
            </p>
          )}
          {!r.isEligible && (
            <p className="rounded-lg bg-amber-50 p-3">
              {r.weeklyHours < 15 ? "주 15시간 미만이라" : "개근·근로관계 유지 조건을 해제해"} 주휴수당을
              제외했어요.
            </p>
          )}
          <p className="text-xs text-gray-600">
            {r.paidHours === 209
              ? "주 40시간과 주휴 8시간을 합쳐 월 209시간으로 환산해요."
              : "주 유급 시간을 한 달 평균 주수(365 ÷ 7 ÷ 12)로 환산해요."}{" "}
            같은 조건이 매주 이어지는 경우이며 연장·야간·휴일 근로 가산분은 제외했어요.
          </p>
        </Breakdown>
      )}
    >
      <p className="text-sm text-gray-600">
        2026년 최저시급 {won(MIN_HOURLY_WAGE_2026)} · 통상근로자가 주 5일, 40시간 일하는 사업장 기준이에요.
      </p>
      <Money
        label="시급"
        value={wage}
        change={setWage}
        example="10,320"
        hint="주휴수당이 포함되기 전의 기본 시급이에요."
      />
      <Hours value={hours} change={setHours} />
      <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-gray-50 p-3 text-sm">
        <input
          className="mt-0.5 size-5 shrink-0"
          type="checkbox"
          checked={eligible}
          onChange={(e) => setEligible(e.target.checked)}
        />
        <span>
          주휴수당 포함 · 정해진 날에 모두 출근하고 한 주 내내 근로관계를 유지했어요.
          <small className="mt-1 block text-xs text-gray-600">4주 평균 주 15시간 이상부터 적용돼요.</small>
        </span>
      </label>
    </LaborForm>
  );
}

export default function HourlyWageCalculator() {
  return <WageForm holiday={false} />;
}
