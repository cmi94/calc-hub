"use client";

import { useState } from "react";
import { calculateInheritanceTax, type InheritanceTaxResult } from "@/lib/calculators/inheritanceTax";

const fmt = (n: number) => n.toLocaleString("ko-KR") + "원";

function amountText(value: string) {
  const raw = value.replaceAll(",", "").trim();
  return /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw).toLocaleString("ko-KR") : raw;
}
export default function InheritanceTaxCalculator() {
  const [totalAssets, setTotalAssets] = useState("");
  const [funeral, setFuneral] = useState("");
  const [debts, setDebts] = useState("0");
  const [hasSpouse, setHasSpouse] = useState(false);
  const [spouseInheritance, setSpouseInheritance] = useState("0");
  const [childrenCount, setChildrenCount] = useState("0");
  const [result, setResult] = useState<InheritanceTaxResult | null>(null);
  const [error, setError] = useState("");

  const shared = hasSpouse && Number(childrenCount) > 0;
  function handleCalculate() {
    if (
      [totalAssets, debts, funeral, shared ? spouseInheritance : ""].some((value) => !/^[\d,]*$/.test(value))
    )
      return setError("금액은 0 이상의 정수로 입력하세요.");
    const assets = Number(totalAssets.replace(/,/g, ""));
    const debt = Number(debts.replace(/,/g, "") || "0");
    const spouseAmt = Number(spouseInheritance.replace(/,/g, "") || "0");
    const children = Number(childrenCount);
    const funeralExpenses = Number(funeral.replaceAll(",", ""));
    if (!Number.isSafeInteger(funeralExpenses)) return setError("일반 장례비를 확인하세요.");

    if (!Number.isSafeInteger(assets) || assets <= 0) {
      setError("상속 재산을 입력해주세요.");
      return;
    }
    if (!Number.isSafeInteger(debt) || debt < 0 || !Number.isSafeInteger(children) || children < 0)
      return setError("공제액과 자녀 수를 0 이상의 정수로 입력하세요.");
    if (shared && (!Number.isSafeInteger(spouseAmt) || spouseAmt < 0 || spouseAmt > assets))
      return setError("배우자 상속액은 0원부터 상속 재산 총액까지 입력하세요.");
    setError("");
    setResult(
      calculateInheritanceTax({
        totalAssets: assets,
        debts: debt,
        funeralExpenses,
        hasSpouse,
        spouseOnly: hasSpouse && children === 0,
        spouseInheritance: shared ? spouseAmt : 0,
        childrenCount: children,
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
        <div>
          <p className="text-sm text-gray-600 mb-3">
            국내 거주자의 상속으로 사전증여와 유증은 없다고 가정합니다. 배우자는 자녀와 공동상속하고 자녀가
            없을 때는 단독으로 상속하는 경우예요.
          </p>
          <label className="block text-sm font-medium text-gray-700 mb-1">상속 재산 총액 (원)</label>
          <input
            type="text"
            inputMode="numeric"
            aria-label="상속 재산 총액"
            value={totalAssets}
            onChange={(e) => {
              setTotalAssets(amountText(e.target.value));
              setResult(null);
              setError("");
            }}
            placeholder="예: 2000000000"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            채무·공과금 등 (일반 장례비 제외) (원)
          </label>
          <input
            type="text"
            inputMode="numeric"
            aria-label="채무·공과금 등 (일반 장례비 제외)"
            value={debts}
            onChange={(e) => {
              setDebts(amountText(e.target.value));
              setResult(null);
              setError("");
            }}
            placeholder="0"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <label className="block text-sm font-medium text-gray-700">
          일반 장례비 지출액 (원)
          <input
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={funeral}
            onChange={(e) => {
              setFuneral(amountText(e.target.value));
              setResult(null);
              setError("");
            }}
            className="mt-1 w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </label>
        <p className="text-xs text-gray-600">
          일반 장례비 공제는 500만~1,000만원으로, 비워 두면 500만원을 공제해요. 봉안시설·자연장지 비용은
          인정액(최대 500만원)만 위 채무·공과금 등에 더하세요.
        </p>
        {/* 배우자 여부 */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">배우자 있음</label>
          <button
            type="button"
            aria-label="배우자 있음"
            aria-pressed={hasSpouse}
            onClick={() => {
              setHasSpouse(!hasSpouse);
              setResult(null);
              setError("");
            }}
            className={`relative shrink-0 w-12 h-6 rounded-full overflow-hidden transition-colors ${hasSpouse ? "bg-blue-600" : "bg-gray-300"}`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${hasSpouse ? "left-7" : "left-1"}`}
            />
          </button>
        </div>

        {hasSpouse && !shared && (
          <p className="text-sm text-gray-600">
            자녀가 없으면 배우자가 순재산을 모두 단독 상속한다고 가정합니다. 자녀 수를 입력하면 배우자
            상속액을 따로 입력할 수 있어요.
          </p>
        )}
        {shared && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">배우자 실제 상속액 (원)</label>
            <input
              type="text"
              inputMode="numeric"
              aria-label="배우자 실제 상속액"
              value={spouseInheritance}
              onChange={(e) => {
                setSpouseInheritance(amountText(e.target.value));
                setResult(null);
                setError("");
              }}
              placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">자녀 수</label>
          <input
            type="number"
            aria-label="자녀 수"
            value={childrenCount}
            min="0"
            onChange={(e) => {
              setChildrenCount(e.target.value);
              setResult(null);
              setError("");
            }}
            placeholder="0"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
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
          {/* 총 납부세액 강조 */}
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-blue-600 font-medium mb-1">납부세액 (신고세액공제 후)</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-700">{fmt(result.totalTax)}</p>
          </div>

          <div className="divide-y divide-gray-100 text-sm">
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">상속 재산</span>
              <span className="font-semibold">{fmt(result.totalAssets)}</span>
            </div>
            {result.debts > 0 && (
              <div className="flex flex-wrap gap-2 justify-between py-2.5">
                <span className="text-gray-600">채무 등 공제</span>
                <span className="font-semibold text-green-700">- {fmt(result.debts)}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">일반 장례비 공제</span>
              <span className="font-semibold text-green-700">- {fmt(result.funeralDeduction)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">순재산</span>
              <span className="font-semibold">{fmt(result.netAssets)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">
                적용 공제{" "}
                {result.lumpSumDeduction === 0
                  ? "(배우자 단독 · 일괄공제 제외)"
                  : "(인적·일괄 및 해당 시 배우자)"}
              </span>
              <span className="font-semibold text-green-700">- {fmt(result.appliedDeduction)}</span>
            </div>
            {result.spouseDeduction > 0 && (
              <div className="flex flex-wrap gap-2 justify-between py-2.5 text-xs text-gray-500">
                <span className="pl-4">배우자공제 (최소 5억원, 최대 30억원)</span>
                <span>{fmt(result.spouseDeduction)}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">과세표준</span>
              <span className="font-semibold">{fmt(result.taxableBase)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">최고 세율</span>
              <span className="font-semibold">{(result.taxRate * 100).toFixed(0)}%</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">산출세액</span>
              <span className="font-semibold">{fmt(result.calculatedTax)}</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between py-2.5">
              <span className="text-gray-600">신고세액공제 (3%)</span>
              <span className="font-semibold text-green-700">- {fmt(result.discountCredit)}</span>
            </div>
          </div>

          <p className="text-xs text-gray-600">
            {hasSpouse &&
              "배우자 법정상속분 기준 한도는 " +
                fmt(result.spouseLimit) +
                "이며, 최소공제는 5억원입니다. 모든 공제 합계는 순재산 이내로 계산해요. "}
            미성년자·장애인·금융재산 등 추가 공제는 제외했습니다. 상속재산 분할·신고 요건을 충족하는 경우의
            추정치입니다.
          </p>
        </div>
      )}
    </div>
  );
}
