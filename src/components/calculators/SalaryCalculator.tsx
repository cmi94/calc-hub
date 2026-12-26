"use client";
import { useState } from "react";
import { calculateSalary } from "@/lib/calculators/salary";
import { LaborForm, Money, amount, won, Breakdown, inputClass } from "./LaborForm";

export default function SalaryCalculator() {
  const [salary, setSalary] = useState("");
  const [exempt, setExempt] = useState("");
  const [people, setPeople] = useState("1");
  const [half, setHalf] = useState("2");
  return (
    <LaborForm
      guide="salary"
      calculate={() =>
        calculateSalary({
          annualSalary: amount(salary),
          dependents: Number(people),
          monthlyExempt: amount(exempt, true),
          half: half === "1" ? 1 : 2,
        })
      }
      show={(r) => (
        <Breakdown
          title="예상 월 실수령액"
          total={r.monthlyNetSalary}
          rows={[
            ["연간 예상 실수령액", won(r.annualNetSalary)],
            ["월 급여", won(r.monthlySalary)],
            ["월 비과세액", won(r.monthlyExempt)],
            ["국민연금", won(r.nationalPension)],
            ["건강보험", won(r.healthInsurance)],
            ["장기요양보험", won(r.longTermCare)],
            ["고용보험", won(r.employmentInsurance)],
            ["근로소득세", won(r.incomeTax)],
            ["지방소득세", won(r.localIncomeTax)],
            ["월 총 공제액", won(r.totalDeduction)],
          ]}
        >
          <details>
            <summary className="cursor-pointer py-2 font-medium">연간 세금 추정 근거</summary>
            <p>
              근로소득공제 {won(r.earnedIncomeDeduction)} · 과세표준 {won(r.taxableIncome)} · 근로소득세액공제{" "}
              {won(r.earnedTaxCredit)}
            </p>
            <p className="mt-2">
              연금 공제와 {r.standard ? "표준세액공제" : "다른 보험료 특별소득공제"}를 적용했어요. 연간
              보험료는 상·하반기 합계 {won(r.annualInsurance)}이에요.
            </p>
          </details>
          <p className="text-xs text-gray-600">
            선택한 반기 기준 월급입니다. 소득세는 연간 추정세액을 12로 나눈 값이라 회사의 간이세액표
            원천징수와 달라요. 연간 합계에는 7월 연금 기준 변경도 반영해요.
          </p>
        </Breakdown>
      )}
    >
      <p className="text-sm text-gray-600">
        2026년 직장가입자가 같은 급여를 12번 받는 경우예요. 세금은 연간 기준으로 추정해요.
      </p>
      <Money label="연봉 (세전)" value={salary} change={setSalary} example="40,000,000" />
      <Money
        label="월 비과세액 (선택)"
        value={exempt}
        change={setExempt}
        example="200,000"
        hint="연봉에 포함된 수당 중 세금과 보험료 계산에서 모두 빠지는 금액만 적어 주세요."
      />
      <label className="block text-sm font-medium">
        기본공제 인원 (본인 포함)
        <input
          type="number"
          min="1"
          max="100"
          inputMode="numeric"
          value={people}
          onChange={(e) => setPeople(e.target.value)}
          className={inputClass + " mt-1"}
        />
      </label>
      <label className="block text-sm font-medium">
        월 급여를 비교할 시기
        <select value={half} onChange={(e) => setHalf(e.target.value)} className={inputClass + " mt-1"}>
          <option value="1">2026년 1~6월</option>
          <option value="2">2026년 7~12월</option>
        </select>
      </label>
    </LaborForm>
  );
}
