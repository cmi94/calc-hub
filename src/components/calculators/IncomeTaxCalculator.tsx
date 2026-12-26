"use client";

import { useState } from "react";
import { calculateIncomeTax, type IncomeTaxResult, type ExpenseType } from "@/lib/calculators/incomeTax";

function formatKRW(amount: number): string {
  return amount.toLocaleString("ko-KR") + "원";
}

export default function IncomeTaxCalculator() {
  const [annualIncome, setAnnualIncome] = useState("");
  const [expenseType, setExpenseType] = useState<ExpenseType>("actual");
  const [simple, setSimple] = useState("");
  const [standard, setStandard] = useState("");
  const [doubleEntry, setDoubleEntry] = useState(false);
  const [actualExpense, setActualExpense] = useState("");
  const [result, setResult] = useState<IncomeTaxResult | null>(null);
  const [error, setError] = useState("");

  function handleCalculate() {
    if ([annualIncome, actualExpense].some((value) => !/^[\d,]*$/.test(value)))
      return setError("금액은 0 이상의 정수로 입력하세요.");
    const income = Number(annualIncome.replace(/,/g, ""));
    if (!Number.isSafeInteger(income) || income <= 0) return setError("연간 총수입을 입력하세요.");
    const validRate = (value: string) =>
      /^\d+(?:\.\d{1,2})?$/.test(value) && Number(value) >= 0 && Number(value) <= 100;
    if (expenseType !== "actual" && !validRate(simple))
      return setError("단순경비율을 0~100% 범위로 소수 둘째 자리까지 입력하세요.");
    if (expenseType === "standard" && !validRate(standard))
      return setError("기준경비율을 0~100% 범위로 소수 둘째 자리까지 입력하세요.");
    const actual = Number(actualExpense.replaceAll(",", ""));
    if (expenseType !== "simple" && (!Number.isSafeInteger(actual) || actualExpense === ""))
      return setError("경비를 입력하세요. 없으면 0원입니다.");
    setError("");
    const simplePercent = Number(simple);
    setResult(
      calculateIncomeTax(
        expenseType === "actual"
          ? { expenseType, annualIncome: income, actualExpense: actual }
          : expenseType === "simple"
            ? { expenseType, annualIncome: income, simplePercent }
            : {
                expenseType,
                annualIncome: income,
                simplePercent,
                actualExpense: actual,
                standardPercent: Number(standard),
                doubleEntry,
              },
      ),
    );
  }

  function handleNumberChange(setter: (v: string) => void) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replaceAll(",", "").trim();
      setResult(null);
      setter(
        /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw).toLocaleString("ko-KR") : raw,
      );
      setError("");
    };
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleCalculate();
        }}
        className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            한 업종의 연간 총수입 (경비 차감 전)
          </label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              aria-label="연간 총수입"
              value={annualIncome}
              onChange={handleNumberChange(setAnnualIncome)}
              placeholder="예: 50,000,000"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">필요경비 적용 방식</label>
          <div className="space-y-2">
            {(
              [
                { value: "simple", label: "단순경비율", desc: "적용 대상과 업종별 비율 확인 필요" },
                { value: "standard", label: "기준경비율", desc: "증빙한 주요경비와 비교소득 반영" },
                { value: "actual", label: "실제 경비 직접 입력", desc: "장부를 작성한 경우" },
              ] as const
            ).map((opt) => (
              <label
                key={opt.value}
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer ${expenseType === opt.value ? "border-blue-400 bg-blue-50" : "border-gray-200"}`}
              >
                <input
                  type="radio"
                  name="expenseType"
                  value={opt.value}
                  checked={expenseType === opt.value}
                  onChange={() => {
                    setExpenseType(opt.value);
                    setResult(null);
                    setError("");
                    setActualExpense("");
                  }}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-sm font-medium text-gray-800">{opt.label}</p>
                  <p className="text-xs text-gray-500">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {expenseType !== "actual" && (
          <div className="space-y-3 text-sm">
            <p className="text-gray-600">
              귀속연도와 업종코드에 맞는 비율을 홈택스에서 확인하세요. 일반율과 초과율이 다르면 이 단일 비율
              추정치와 달라져요.
            </p>
            <label className="block">
              단순경비율 (%)
              <input
                type="number"
                inputMode="decimal"
                className="w-full p-3 border rounded-lg mt-1"
                step="any"
                min="0"
                max="100"
                value={simple}
                onChange={(e) => {
                  setSimple(e.target.value);
                  setResult(null);
                  setError("");
                }}
              />
            </label>
            {expenseType === "standard" && (
              <>
                <label className="block">
                  기준경비율 (%)
                  <input
                    type="number"
                    inputMode="decimal"
                    className="w-full p-3 border rounded-lg mt-1"
                    step="any"
                    min="0"
                    max="100"
                    value={standard}
                    onChange={(e) => {
                      setStandard(e.target.value);
                      setResult(null);
                      setError("");
                    }}
                  />
                </label>
                <label className="flex gap-2 items-center">
                  <input
                    type="checkbox"
                    checked={doubleEntry}
                    onChange={(e) => {
                      setDoubleEntry(e.target.checked);
                      setResult(null);
                    }}
                  />
                  복식부기의무자 (기준경비율 절반 적용)
                </label>
              </>
            )}
          </div>
        )}
        {expenseType !== "simple" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {expenseType === "standard" ? "증빙한 매입비·임차료·인건비 합계" : "실제 필요경비"}
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                aria-label={expenseType === "standard" ? "주요경비" : "실제 필요경비"}
                value={actualExpense}
                onChange={handleNumberChange(setActualExpense)}
                placeholder="예: 15,000,000"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-red-700 text-sm">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          계산하기
        </button>
      </form>
      {result && (
        <div role="status" className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-blue-600 font-medium mb-1">예상 결정세액 (소득세 + 지방소득세)</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-700">{formatKRW(result.totalTax)}</p>
          </div>
          <div className="divide-y divide-gray-100 text-sm">
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">연간 총수입</span>
              <span>{formatKRW(result.annualIncome)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">필요경비</span>
              <span className="text-red-400">- {formatKRW(result.expense)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">사업소득금액</span>
              <span>{formatKRW(result.businessIncome)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">기본공제 (본인)</span>
              <span className="text-red-400">- {formatKRW(result.personalDeduction)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">과세표준</span>
              <span>{formatKRW(result.taxableIncome)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">적용 세율</span>
              <span>{(result.taxRate * 100).toFixed(0)}%</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">소득세 산출세액</span>
              <span>{formatKRW(result.calculatedTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2">
              <span className="text-gray-600">표준세액공제</span>
              <span>− {formatKRW(result.standardCredit)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span>소득세 결정세액</span>
              <span>{formatKRW(result.determinedTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">지방소득세</span>
              <span>{formatKRW(result.localIncomeTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2 font-semibold">
              <span>예상 결정세액</span>
              <span className="text-blue-600">{formatKRW(result.totalTax)}</span>
            </div>
          </div>
          <p className="text-xs text-gray-600">
            {result.comparisonIncome != null &&
              "비교소득금액 " +
                formatKRW(result.comparisonIncome) +
                "과 기준경비율 방식 중 적은 소득으로 계산했어요. "}
            본인 기본공제와 일반 표준세액공제만 반영했어요. 원천징수액·가산세·다른 소득은 포함하지 않아요.
          </p>
        </div>
      )}
    </div>
  );
}
