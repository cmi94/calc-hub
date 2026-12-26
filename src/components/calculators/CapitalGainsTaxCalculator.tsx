"use client";

import { useState } from "react";
import {
  calculateCapitalGainsTax,
  type HouseCount,
  type CapitalGainsTaxResult,
} from "@/lib/calculators/capitalGainsTax";

const fmt = (n: number) => n.toLocaleString("ko-KR") + "원";
const pct = (r: number) => (r * 100).toFixed(1) + "%";

function amountText(value: string) {
  const raw = value.replaceAll(",", "").trim();
  return /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw).toLocaleString("ko-KR") : raw;
}
export default function CapitalGainsTaxCalculator() {
  const [transferPrice, setTransferPrice] = useState("");
  const [acquisitionPrice, setAcquisitionPrice] = useState("");
  const [necessaryExpenses, setNecessaryExpenses] = useState("0");
  const [holdingYears, setHoldingYears] = useState("");
  const [residenceYears, setResidenceYears] = useState("0");
  const [houseCount, setHouseCount] = useState<HouseCount>("one");
  const [surchargeExempt, setSurchargeExempt] = useState(false);
  const [isAdjustedArea, setIsAdjustedArea] = useState(false);
  const [result, setResult] = useState<CapitalGainsTaxResult | null>(null);
  const [error, setError] = useState("");

  function handleCalculate() {
    if ([transferPrice, acquisitionPrice, necessaryExpenses].some((value) => !/^[\d,]*$/.test(value)))
      return setError("금액은 0 이상의 정수로 입력하세요.");
    const tp = Number(transferPrice.replace(/,/g, ""));
    const ap = Number(acquisitionPrice.replace(/,/g, ""));
    const exp = Number(necessaryExpenses.replace(/,/g, "") || "0");
    const hy = Number(holdingYears);
    const ry = Number(residenceYears || "0");

    if (!transferPrice || isNaN(tp) || tp <= 0) {
      setError("양도가액을 입력해주세요.");
      return;
    }
    if (!acquisitionPrice || isNaN(ap) || ap <= 0) {
      setError("취득가액을 입력해주세요.");
      return;
    }
    if (!holdingYears || isNaN(hy) || hy < 0) {
      setError("보유기간을 입력해주세요.");
      return;
    }
    if (![tp, ap, exp].every(Number.isSafeInteger) || exp < 0)
      return setError("금액은 음수나 소수 없이 원 단위로 입력하세요.");
    if (!Number.isFinite(hy) || !Number.isFinite(ry) || ry < 0 || ry > hy)
      return setError("거주기간은 0년 이상 보유기간 이내여야 해요.");
    setError("");
    setResult(
      calculateCapitalGainsTax({
        transferPrice: tp,
        acquisitionPrice: ap,
        necessaryExpenses: isNaN(exp) ? 0 : exp,
        holdingYears: hy,
        residenceYears: isNaN(ry) ? 0 : ry,
        houseCount,
        isAdjustedArea,
        surchargeExempt,
      }),
    );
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
        {/* 주택수 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">보유 주택수</label>
          <div className="flex gap-2">
            {(["one", "two", "three"] as HouseCount[]).map((v) => (
              <button
                type="button"
                key={v}
                aria-pressed={houseCount === v}
                onClick={() => {
                  setHouseCount(v);
                  setIsAdjustedArea(false);
                  setSurchargeExempt(false);
                  setResult(null);
                  setError("");
                }}
                className={`flex-1 py-2 rounded-lg text-sm border transition-colors ${
                  houseCount === v
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-blue-400"
                }`}
              >
                {v === "one" ? "1주택" : v === "two" ? "2주택" : "3주택+"}
              </button>
            ))}
          </div>
        </div>

        {/* 조정지역 */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">
            {houseCount === "one" ? "취득 당시 조정대상지역으로 2년 거주 필요" : "양도 당시 조정대상지역"}
          </label>
          <button
            type="button"
            aria-label="조정대상지역"
            aria-pressed={isAdjustedArea}
            onClick={() => {
              setSurchargeExempt(false);
              setIsAdjustedArea(!isAdjustedArea);
              setResult(null);
              setError("");
            }}
            className={`relative shrink-0 w-12 h-6 rounded-full transition-colors ${isAdjustedArea ? "bg-blue-600" : "bg-gray-300"}`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${isAdjustedArea ? "left-7" : "left-1"}`}
            />
          </button>
        </div>

        <div>
          {houseCount !== "one" && isAdjustedArea && (
            <label className="flex items-start gap-2 text-sm mb-4">
              <input
                type="checkbox"
                className="mt-1"
                checked={surchargeExempt}
                onChange={(e) => {
                  setSurchargeExempt(e.target.checked);
                  setResult(null);
                }}
              />
              중과 배제 요건을 별도로 확인했어요. 2026년 5월 9일 한시 배제 종료와 계약·양도 시점별 경과규정을
              확인하세요.
            </label>
          )}
          <label className="block text-sm font-medium text-gray-700 mb-1">양도가액 (원)</label>
          <input
            type="text"
            inputMode="numeric"
            aria-label="양도가액"
            value={transferPrice}
            onChange={(e) => {
              setTransferPrice(amountText(e.target.value));
              setResult(null);
              setError("");
            }}
            placeholder="예: 800000000"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">취득가액 (원)</label>
          <input
            type="text"
            inputMode="numeric"
            aria-label="취득가액"
            value={acquisitionPrice}
            onChange={(e) => {
              setAcquisitionPrice(amountText(e.target.value));
              setResult(null);
              setError("");
            }}
            placeholder="예: 500000000"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">필요경비 (원)</label>
          <input
            type="text"
            inputMode="numeric"
            aria-label="필요경비"
            value={necessaryExpenses}
            onChange={(e) => {
              setNecessaryExpenses(amountText(e.target.value));
              setResult(null);
              setError("");
            }}
            placeholder="등기비용, 중개수수료 등"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">보유기간 (년)</label>
            <input
              type="number"
              inputMode="decimal"
              aria-label="보유기간"
              value={holdingYears}
              onChange={(e) => {
                setHoldingYears(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="예: 5"
              step="0.5"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">거주기간 (년)</label>
            <input
              type="number"
              inputMode="decimal"
              aria-label="거주기간"
              value={residenceYears}
              onChange={(e) => {
                setResidenceYears(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="예: 3"
              step="0.5"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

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
          {result.isExempt ? (
            <div className="bg-green-50 rounded-xl p-4 text-center border border-green-200">
              <p className="text-lg font-bold text-green-700">비과세</p>
              <p className="text-sm text-green-700 mt-1">{result.exemptReason}</p>
              <p className="text-2xl font-bold text-green-700 mt-2">납부세액 0원</p>
            </div>
          ) : (
            <>
              {result.warning && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-700">
                  {result.warning}
                </div>
              )}

              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <p className="text-sm text-blue-600 font-medium mb-1">예상 세액 합계</p>
                <p className="text-2xl sm:text-3xl font-bold text-blue-700">{fmt(result.totalTax)}</p>
              </div>

              <div className="divide-y divide-gray-100 text-sm">
                <div className="flex flex-wrap gap-2 justify-between py-2.5">
                  <span>전체 양도차익</span>
                  <b>{fmt(result.overallGain)}</b>
                </div>
                <div className="flex flex-wrap gap-2 justify-between py-2.5">
                  <span className="text-gray-600">과세 대상 차익</span>
                  <span className="font-semibold">{fmt(result.capitalGain)}</span>
                </div>
                {result.longTermDeductionRate > 0 && (
                  <div className="flex flex-wrap gap-2 justify-between py-2.5">
                    <span className="text-gray-600">
                      장기보유특별공제 ({pct(result.longTermDeductionRate)})
                    </span>
                    <span className="font-semibold text-green-700">- {fmt(result.longTermDeduction)}</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 justify-between py-2.5">
                  <span className="text-gray-600">기본공제</span>
                  <span className="font-semibold text-green-700">- {fmt(result.basicDeduction)}</span>
                </div>
                <div className="flex flex-wrap gap-2 justify-between py-2.5">
                  <span className="text-gray-600">과세표준</span>
                  <span className="font-semibold">{fmt(result.taxableIncome)}</span>
                </div>
                <div className="flex flex-wrap gap-2 justify-between py-2.5">
                  <span className="text-gray-600">적용 최고세율</span>
                  <span className="font-semibold">{pct(result.taxRate)}</span>
                </div>
                <div className="flex flex-wrap gap-2 justify-between py-2.5">
                  <span className="text-gray-600">양도소득세</span>
                  <span className="font-semibold">{fmt(result.calculatedTax)}</span>
                </div>
                <div className="flex flex-wrap gap-2 justify-between py-2.5">
                  <span className="text-gray-600">지방소득세 (10%)</span>
                  <span className="font-semibold">{fmt(result.localIncomeTax)}</span>
                </div>
              </div>
            </>
          )}

          <p className="text-xs text-gray-600">
            국내 등기 주택 한 건, 해당 연도 기본공제 미사용 기준입니다. 일시적 2주택과 특례는 자동 판정하지
            않습니다. 보유·거주기간은 채운 연수로 계산해요.
          </p>
        </div>
      )}
    </div>
  );
}
