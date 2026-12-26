"use client";

import { useState } from "react";
import { averageWagePeriod, calculateSeverance } from "@/lib/calculators/severance";
import DateInput from "@/components/ui/DateInput";
import { LaborForm, Money, Hours, amount, won, Breakdown } from "./LaborForm";

export default function SeveranceCalculator() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [pay, setPay] = useState("");
  const [hours, setHours] = useState("40");
  const [ordinary, setOrdinary] = useState("");
  const [bonus, setBonus] = useState("");
  const [leave, setLeave] = useState("");
  const period = averageWagePeriod(end);
  return (
    <LaborForm
      guide="retirement"
      calculate={() =>
        calculateSeverance({
          startDate: start,
          endDate: end,
          lastThreeMonthsPay: amount(pay),
          weeklyHours: Number(hours),
          ordinaryDailyWage: amount(ordinary, true),
          annualBonus: amount(bonus, true),
          annualLeavePay: amount(leave, true),
        })
      }
      show={(r) => (
        <Breakdown
          title={r.isEligible ? "예상 퇴직금 (세전)" : "기본 요건 미충족"}
          total={r.severancePay}
          rows={[
            ["재직일수", r.workDays.toLocaleString("ko-KR") + "일"],
            ["주간 소정근로시간", r.weeklyHours + "시간"],
            ["평균임금 산정기간", r.days + "일"],
            ["상여·연차 가산액", won(r.additions)],
            ["1일 평균임금", won(r.averageDailyWage)],
            ["적용 일급", won(r.baseDailyWage)],
          ]}
        >
          {!r.isEligible && (
            <p className="rounded-lg bg-amber-50 p-3">
              {!r.fullYear && "계속근로기간이 1년 미만이에요. "}
              {r.weeklyHours < 15 && "4주 평균 소정근로시간이 주 15시간 미만이에요."}
            </p>
          )}
          {r.baseDailyWage > r.averageDailyWage && <p>통상임금이 평균임금보다 높아 통상임금을 적용했어요.</p>}
          <p className="text-xs text-gray-600">
            퇴직금 제도 기준 추정액이에요. 제외 기간이 있는 경우나 근로시간이 자주 달라지는 경우에는 별도
            확인이 필요해요. DC형 퇴직연금에는 이 공식을 적용하지 않아요.
          </p>
        </Breakdown>
      )}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="hired" className="mb-1 block text-sm font-medium">
            입사일
          </label>
          <DateInput id="hired" value={start} onChange={setStart} />
        </div>
        <div>
          <label htmlFor="retired" className="mb-1 block text-sm font-medium">
            퇴직일
          </label>
          <DateInput id="retired" value={end} onChange={setEnd} />
        </div>
      </div>
      <p className="text-sm text-gray-600">마지막 재직일이 12월 31일이라면 퇴직일은 다음 해 1월 1일이에요.</p>
      {period && (
        <p className="rounded-lg bg-blue-50 p-3 text-sm font-medium text-blue-800">
          임금 산정 기간 {period.from} ~ {period.through} · {period.days}일
        </p>
      )}
      <Money
        label="퇴직 전 3개월 임금 합계 (세전)"
        value={pay}
        change={setPay}
        example="9,000,000"
        hint="아래에 따로 적을 상여금이나 연차수당은 빼 주세요."
      />
      <Hours value={hours} change={setHours} />
      <Money
        label="1일 통상임금 (선택)"
        value={ordinary}
        change={setOrdinary}
        example="105,000"
        hint="평균임금보다 높으면 이 금액을 써요. 비워 두면 평균임금으로 추정해요."
      />
      <details className="space-y-3">
        <summary className="cursor-pointer py-2 text-sm font-medium">연간 상여금과 연차수당 추가하기</summary>
        <p className="text-xs text-gray-600">
          평균임금에 들어가는 연간 금액의 3/12를 더해요. 퇴직으로 처음 생긴 미사용 연차수당은 제외하세요.
        </p>
        <Money label="산입 대상 연간 상여금" value={bonus} change={setBonus} example="1,200,000" />
        <Money label="산입 대상 연간 연차수당" value={leave} change={setLeave} example="300,000" />
      </details>
    </LaborForm>
  );
}
