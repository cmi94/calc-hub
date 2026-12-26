"use client";

import { useState } from "react";
import {
  calculatePropertyAcquisitionTax,
  type HouseCount,
  type PropertyAcquisitionTaxResult,
} from "@/lib/calculators/propertyAcquisitionTax";

function formatKRW(amount: number): string {
  return amount.toLocaleString("ko-KR") + "원";
}

function formatRate(rate: number): string {
  return Number((rate * 100).toFixed(5)) + "%";
}

const HOUSE_COUNT_OPTIONS: { value: HouseCount; label: string }[] = [
  { value: "1", label: "1주택" },
  { value: "2", label: "2주택" },
  { value: "3plus", label: "3주택" },
  { value: "4plus", label: "4주택 이상" },
  { value: "corporate", label: "법인" },
];

export default function PropertyAcquisitionTaxCalculator() {
  const [price, setPrice] = useState("");
  const [houseCount, setHouseCount] = useState<HouseCount>("1");
  const [isAdjusted, setIsAdjusted] = useState(false);
  const [ruralArea, setRuralArea] = useState(false);
  const [area, setArea] = useState("");
  const [result, setResult] = useState<PropertyAcquisitionTaxResult | null>(null);
  const [error, setError] = useState("");

  function handlePriceChange(e: React.ChangeEvent<HTMLInputElement>) {
    setResult(null);
    const raw = e.target.value.replaceAll(",", "").trim();
    setPrice(
      /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw).toLocaleString("ko-KR") : raw,
    );
    setError("");
  }

  function handleCalculate() {
    if ([price].some((value) => !/^[\d,]*$/.test(value)))
      return setError("금액은 0 이상의 정수로 입력하세요.");
    const priceNum = Number(price.replace(/,/g, ""));
    const areaNum = Number(area);

    if (!Number.isSafeInteger(priceNum) || priceNum <= 0) {
      setError("취득가액을 0원보다 큰 원 단위 금액으로 입력하세요.");
      return;
    }
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      setError("전용면적을 올바르게 입력해주세요. (0㎡ 초과)");
      return;
    }

    setError("");
    setResult(
      calculatePropertyAcquisitionTax({
        propertyPrice: priceNum,
        houseCount,
        isAdjusted,
        area: areaNum,
        ruralArea,
      }),
    );
  }

  const showAdjustedToggle = houseCount === "2" || houseCount === "3plus";

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleCalculate();
        }}
        className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5"
      >
        <p className="text-sm text-gray-600">
          주택 매매 기준이에요. 일시적 2주택, 중과 제외 주택, 생애최초 감면은 자동 판정하지 않아요.
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">취득가액</label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              aria-label="취득가액"
              value={price}
              onChange={handlePriceChange}
              placeholder="예: 500,000,000"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
          </div>
        </div>

        {/* 주택수 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">취득 후 주택수</label>
          <div className="grid grid-cols-2 gap-2">
            {HOUSE_COUNT_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                aria-pressed={houseCount === opt.value}
                onClick={() => {
                  setHouseCount(opt.value);
                  setIsAdjusted(false);
                  setResult(null);
                }}
                className={`py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  houseCount === opt.value
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-gray-300 text-gray-700 hover:border-blue-400"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 조정대상지역 토글 (2주택, 3주택이상만 표시) */}
        {showAdjustedToggle && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">조정대상지역</p>
              <p className="text-xs text-gray-600 mt-0.5">
                취득하는 주택의 소재지를 취득일 기준으로 확인하세요.
              </p>
            </div>
            <button
              type="button"
              aria-pressed={isAdjusted}
              aria-label="조정대상지역"
              onClick={() => {
                setIsAdjusted(!isAdjusted);
                setResult(null);
              }}
              className={`relative shrink-0 w-12 h-6 rounded-full transition-colors ${
                isAdjusted ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${
                  isAdjusted ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>
        )}

        {/* 전용면적 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">전용면적</label>
          <div className="relative">
            <input
              type="number"
              aria-label="전용면적"
              inputMode="decimal"
              value={area}
              onChange={(e) => {
                setArea(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="예: 84.9"
              step="any"
              min="0"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">㎡</span>
          </div>
          <label className="flex gap-2 items-center text-sm mt-3">
            <input
              type="checkbox"
              checked={ruralArea}
              onChange={(e) => {
                setRuralArea(e.target.checked);
                setResult(null);
              }}
            />
            수도권 밖 읍·면의 비도시지역
          </label>
          <p className="text-xs text-gray-600 mt-1">
            전용면적 {ruralArea ? 100 : 85}㎡ 초과 시 농어촌특별세 부과
          </p>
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
          {/* 합계 강조 */}
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-blue-600 font-medium mb-1">감면 전 예상 합계</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-700">{formatKRW(result.totalTax)}</p>
            <p className="text-sm text-blue-700 mt-1">취득세율 {formatRate(result.taxRate)}</p>
          </div>

          {/* 세목별 내역 */}
          <div className="divide-y divide-gray-100 text-sm">
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">취득세</span>
              <span className="font-medium">{formatKRW(result.acquisitionTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">
                지방교육세 <span className="text-xs text-gray-600">({formatRate(result.educationRate)})</span>
              </span>
              <span>{formatKRW(result.localEducationTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">
                농어촌특별세
                <span className="text-xs text-gray-600 ml-1">
                  {result.ruralRate ? "(" + formatRate(result.ruralRate) + ")" : "(면적 요건 비과세)"}
                </span>
              </span>
              <span>{formatKRW(result.ruralSpecialTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5 font-semibold">
              <span>합계</span>
              <span className="text-blue-600">{formatKRW(result.totalTax)}</span>
            </div>
          </div>

          <p className="text-xs text-gray-600">
            각 세율은 취득가액 기준입니다.{" "}
            <a
              className="underline"
              href="https://etax.seoul.go.kr/AcqutaxCalcAction.view?gl_gubun=l&gnb_id=0610&lnb_id=0610"
            >
              서울시 ETAX와 비교하기
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
