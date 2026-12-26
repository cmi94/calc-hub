"use client";

import { useState } from "react";
import { calculateGiftTax, type DonorRelation, type GiftTaxResult } from "@/lib/calculators/giftTax";

function formatKRW(amount: number): string {
  return amount.toLocaleString("ko-KR") + "원";
}

function formatRate(rate: number): string {
  return (rate * 100).toFixed(2) + "%";
}

const RELATIONS: { value: DonorRelation; label: string; deduction: string }[] = [
  { value: "spouse", label: "배우자", deduction: "6억 공제" },
  { value: "lineal-ascend", label: "부모 등 직계존속", deduction: "성인 5천만 / 미성년 2천만" },
  { value: "lineal-descend", label: "자녀 등 직계비속", deduction: "5천만 공제" },
  { value: "other-relative", label: "기타 친족", deduction: "1천만 공제" },
  { value: "other", label: "타인", deduction: "공제 없음" },
];

export default function GiftTaxCalculator() {
  const [giftAmount, setGiftAmount] = useState("");
  const [relation, setRelation] = useState<DonorRelation>("lineal-ascend");
  const [isMinor, setIsMinor] = useState(false);
  const [used, setUsed] = useState("");
  const [priorGifts, setPriorGifts] = useState("");
  const [result, setResult] = useState<GiftTaxResult | null>(null);
  const [error, setError] = useState("");

  function handleAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replaceAll(",", "").trim();
    setGiftAmount(
      /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw).toLocaleString("ko-KR") : raw,
    );
    setResult(null);
    setError("");
  }

  function handlePriorChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replaceAll(",", "").trim();
    setPriorGifts(
      /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw).toLocaleString("ko-KR") : raw,
    );
    setResult(null);
    setError("");
  }

  function handleCalculate() {
    if ([giftAmount, priorGifts, used].some((value) => !/^[\d,]*$/.test(value)))
      return setError("금액은 0 이상의 정수로 입력하세요.");
    const amount = Number(giftAmount.replace(/,/g, ""));
    const prior = Number(priorGifts.replace(/,/g, "")) || 0;
    if (!Number.isSafeInteger(amount + prior + Number(used)) || amount < 1 || Number(used) < 0) {
      setError("증여액과 과거 공제액을 원 단위로 확인하세요.");
      return;
    }
    setError("");
    setResult(
      calculateGiftTax({
        giftAmount: amount,
        relation,
        isMinor,
        priorGifts: prior,
        otherUsedDeduction: Number(used),
      }),
    );
  }

  const showMinorToggle = relation === "lineal-ascend";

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
        <p className="text-sm text-gray-600">
          거주자가 받는 일반 증여 기준이에요. 조부모의 세대생략 할증과 혼인·출산 추가공제는 반영하지 않습니다.
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            나에게 주는 사람은 누구인가요?
          </label>
          <div className="space-y-2">
            {RELATIONS.map((opt) => (
              <label
                key={opt.value}
                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                  relation === opt.value
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="relation"
                    value={opt.value}
                    checked={relation === opt.value}
                    onChange={() => {
                      setRelation(opt.value);
                      setResult(null);
                      setIsMinor(false);
                      setPriorGifts("");
                      setUsed("");
                      setError("");
                    }}
                    className="text-blue-600"
                  />
                  <span className="text-sm font-medium text-gray-800">{opt.label}</span>
                </div>
                <span className="text-xs text-gray-600">{opt.deduction}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 미성년자 여부 */}
        {showMinorToggle && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">미성년자</p>
              <p className="text-xs text-gray-600 mt-0.5">증여받는 날 만 19세 미만이면 선택하세요.</p>
            </div>
            <button
              type="button"
              aria-label="증여받는 사람이 미성년자"
              aria-pressed={isMinor}
              onClick={() => {
                setIsMinor(!isMinor);
                setResult(null);
              }}
              className={`relative shrink-0 w-12 h-6 rounded-full transition-colors ${
                isMinor ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${
                  isMinor ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>
        )}

        {/* 증여금액 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">증여금액</label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              aria-label="증여금액"
              value={giftAmount}
              onChange={handleAmountChange}
              placeholder="예: 100,000,000"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
          </div>
        </div>

        {/* 이전 증여액 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            10년 이내 이전 증여액 <span className="text-xs text-gray-600">(동일인, 없으면 0)</span>
          </label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              aria-label="10년 이내 동일인 증여액"
              value={priorGifts}
              onChange={handlePriorChange}
              placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
          </div>
        </div>

        <p className="text-xs text-gray-600">
          직계존속은 그 배우자도 동일인으로 봅니다. 이전 증여액이 1천만원 미만이어도 사용한 공제는 차감해요.
          과거에도 현재와 같은 공제 요건이었다고 가정합니다.
        </p>
        {relation === "other-relative" && (
          <p className="text-xs text-gray-600">기타 친족은 4촌 이내 혈족·3촌 이내 인척이 대상입니다.</p>
        )}
        {relation !== "spouse" && relation !== "other" && (
          <label className="block text-sm">
            같은 친족 구분의 다른 증여자에게서 이미 쓴 공제액 (10년 내, 원)
            <input
              type="number"
              min="0"
              inputMode="numeric"
              className="w-full border p-3 rounded-lg mt-2 text-right"
              value={used}
              onChange={(e) => {
                setUsed(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="없으면 0"
            />
          </label>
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
            <p className="text-sm text-blue-600 font-medium mb-1">이번 증여 예상 세액</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-700">{formatKRW(result.finalTax)}</p>
            {result.giftAmount > 0 && (
              <p className="text-sm text-blue-700 mt-1">실효세율 {formatRate(result.effectiveRate)}</p>
            )}
          </div>

          <div className="divide-y divide-gray-100 text-sm">
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">증여금액</span>
              <span>{formatKRW(result.giftAmount)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">증여재산공제</span>
              <span className="text-green-700">- {formatKRW(result.deduction)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">이번 증여 과세분</span>
              <span>{formatKRW(result.taxableAmount)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span>합산 과세표준</span>
              <span>{formatKRW(result.combinedTaxable)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span>이전 증여 추정 산출세액</span>
              <span>{formatKRW(result.priorTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">이전 세액 차감 후</span>
              <span>{formatKRW(result.taxBeforeCredit)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">
                신고세액공제 <span className="text-xs text-gray-600">(3%)</span>
              </span>
              <span className="text-green-700">- {formatKRW(result.taxCredit)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5 font-semibold">
              <span>최종 납부세액</span>
              <span className="text-blue-600">{formatKRW(result.finalTax)}</span>
            </div>
          </div>

          <p className="text-xs text-gray-600">
            증여일이 속하는 달의 말일부터 3개월 안에 신고하는 경우로 추정합니다. 합산 과세표준이 50만원
            미만이면 증여세를 부과하지 않습니다.
          </p>
        </div>
      )}
    </div>
  );
}
