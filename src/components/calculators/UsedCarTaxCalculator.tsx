"use client";

import { useState } from "react";
import { calculateUsedCarTax, type UsedCarTaxResult, type VehicleType } from "@/lib/calculators/usedCarTax";

function formatKRW(amount: number): string {
  return amount.toLocaleString("ko-KR") + "원";
}

const VEHICLE_OPTIONS: { value: VehicleType; label: string }[] = [
  { value: "passenger", label: "승용차 (비영업용)" },
  { value: "van", label: "승합차" },
  { value: "truck", label: "화물차" },
  { value: "electric", label: "감면 대상 전기 승용차" },
];

export default function UsedCarTaxCalculator() {
  const [price, setPrice] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("passenger");
  const [result, setResult] = useState<UsedCarTaxResult | null>(null);
  const [error, setError] = useState("");

  function handleCalculate() {
    const amount = Number(price.replace(/,/g, ""));
    if (!/^[\d,]+$/.test(price) || !Number.isSafeInteger(amount) || amount < 1 || amount > Number.MAX_SAFE_INTEGER/7) {
      setError("과세표준을 원 단위 양의 정수로 입력해 주세요.");
      return;
    }
    setError("");
    setResult(calculateUsedCarTax({ price: amount, vehicleType }));
  }

  function handlePriceChange(e: React.ChangeEvent<HTMLInputElement>) {
    setResult(null);
    setError("");
    const raw = e.target.value.replace(/,/g, "");
    if (!/^\d*$/.test(raw) || !Number.isSafeInteger(Number(raw))) {setPrice(raw);return;}
    setPrice(raw ? Number(raw).toLocaleString("ko-KR") : "");
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <div>
          <label htmlFor="used-car-type" className="block text-sm font-medium text-gray-700 mb-1">차종</label>
          <select
            id="used-car-type"
            value={vehicleType}
            onChange={(e) => {setVehicleType(e.target.value as VehicleType);setResult(null);setError("");}}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {VEHICLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="used-car-base" className="block text-sm font-medium text-gray-700 mb-1">
            취득세 과세표준 <span className="text-gray-600 font-normal">(원)</span>
          </label>
          <div className="relative">
            <input
              id="used-car-base"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "used-car-tip used-car-error" : "used-car-tip"}
              type="text"
              inputMode="numeric"
              value={price}
              onChange={handlePriceChange}
              placeholder="예: 20,000,000"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
          </div>
          <p id="used-car-tip" className="text-sm text-gray-600">개인 간 일반 매매는 신고가액이 시가표준액보다 낮으면 시가표준액을 입력하세요. 거래 유형과 예외 적용은 차량등록사업소에서 확인하세요.</p>
          {error && <p id="used-car-error" role="alert" className="text-red-700 text-sm mt-1">{error}</p>}
        </div>

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          계산하기
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-blue-600 font-medium mb-1">예상 취득세</p>
            <p className="text-3xl font-bold text-blue-700">{formatKRW(result.totalTax)}</p>
          </div>

          <div className="divide-y divide-gray-100 text-sm">
            <div className="flex justify-between py-2">
              <span className="text-gray-600">과세표준</span>
              <span>{formatKRW(result.taxBase)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">기본 취득세율</span>
              <span>{(result.taxRate * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">취득세</span>
              <span>{formatKRW(result.acquisitionTax)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">지방교육세 (자동차 취득 제외)</span>
              <span>{formatKRW(result.localEduTax)}</span>
            </div>
            <div className="flex justify-between py-2 font-semibold">
              <span>합계</span>
              <span className="text-blue-600">{formatKRW(result.totalTax)}</span>
            </div>
          </div>

          {result.taxBase<=500_000 && <p className="text-sm text-gray-700">취득가액 50만 원 이하는 지방세법 제17조에 따라 취득세를 부과하지 않습니다.</p>}
          {vehicleType === "electric" && (
            <div className="bg-green-50 rounded-xl p-3 text-sm text-green-700">
              고시된 감면 대상 전기차는 2026년 12월 31일까지 취득세 최대 140만 원 감면
            </div>
          )}

          <p className="text-sm text-gray-600">
            비영업용·비경차 기준입니다. 공채 매입, 증지 비용, 그 밖의 감면은 제외합니다.
          </p>
        </div>
      )}
    </div>
  );
}
