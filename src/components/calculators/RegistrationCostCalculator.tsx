"use client";

import { useState } from "react";
import { calculateRegistrationCost, type RegistrationCostResult } from "@/lib/calculators/registrationCost";

const fmt = (n: number) => n.toLocaleString("ko-KR") + "원";
const methods = ["방문 신청", "전자표준양식 후 방문", "전자 신청"];
const field = "block border rounded-lg w-full p-3 mt-1 border-gray-300 text-right";
export default function RegistrationCostCalculator() {
  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [metro, setMetro] = useState(false);
  const [method, setMethod] = useState(0);
  const [result, setResult] = useState<RegistrationCostResult | null>(null);
  const [error, setError] = useState("");
  const reset = () => {
    setResult(null);
    setError("");
  };
  function calculate(e: React.FormEvent) {
    e.preventDefault();
    const propertyPrice = Number(price.replaceAll(",", ""));
    const discountPercent = Number(discount);
    if (!Number.isSafeInteger(propertyPrice) || propertyPrice <= 0)
      return setError("시가표준액을 원 단위로 입력하세요.");
    if (
      propertyPrice >= 20_000_000 &&
      (discount === "" || !Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100)
    )
      return setError("주택도시기금의 당일 고객부담률을 0~100%로 입력하세요.");
    setResult(
      calculateRegistrationCost({
        propertyPrice,
        discountPercent,
        metro,
        isOnline: method === 2,
        eForm: method === 1,
      }),
    );
  }
  return (
    <div className="max-w-lg mx-auto space-y-5">
      <form onSubmit={calculate} onChange={reset} noValidate className="space-y-4 text-sm text-gray-700">
        <p>
          주택 한 건을 매매해 소유권을 옮기고 국민주택채권을 즉시 매도하는 경우예요. 취득세와 법무사 보수,
          인지세는 별도입니다.
        </p>
        <label className="block font-medium">
          주택 시가표준액 (원)
          <input
            type="text"
            inputMode="numeric"
            className={field}
            value={price}
            placeholder="300,000,000"
            onChange={(e) => {
              const raw = e.target.value.replaceAll(",", "");
              if (/^\d{0,15}$/.test(raw)) setPrice(raw ? Number(raw).toLocaleString("ko-KR") : "");
            }}
          />
        </label>
        <p className="text-xs">
          실제 매매 금액과 다를 수 있어요. 보통 공동주택가격이나 개별주택가격을 확인합니다.
        </p>
        <label className="block font-medium">
          주택 소재지
          <select
            value={metro ? "metro" : "other"}
            onChange={(e) => setMetro(e.target.value === "metro")}
            className={field}
          >
            <option value="other">그 밖의 지역</option>
            <option value="metro">서울특별시·광역시</option>
          </select>
        </label>
        <label className="block font-medium">
          채권 즉시 매도 시 고객부담률 (%)
          <input
            type="number"
            step="any"
            inputMode="decimal"
            className={field}
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            placeholder="당일 값 입력"
          />
        </label>
        <p className="text-xs">
          시가표준액 2천만원 미만이면 비워 두세요.{" "}
          <a
            href="https://nhuf.molit.go.kr/FP/FP07/FP0705/FP070504.jsp"
            className="underline text-blue-700"
            target="_blank"
            rel="noreferrer"
          >
            주택도시기금에서 채권 확인
          </a>
        </p>
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-medium">등기 신청 방법</legend>
          {methods.map((title, i) => (
            <label className="flex gap-2 items-center rounded-lg border p-3" key={title}>
              <input name="method" type="radio" checked={method === i} onChange={() => setMethod(i)} />
              {title}
            </label>
          ))}
        </fieldset>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <button className="w-full py-3 rounded-lg bg-blue-600 text-white font-bold">계산하기</button>
      </form>
      {result && (
        <div role="status" className="text-sm space-y-3">
          <div className="bg-blue-50 p-4 text-center rounded-xl text-blue-800">
            <p>채권 할인 비용과 등기 수수료 합계</p>
            <p className="text-2xl font-bold break-all">{fmt(result.total)}</p>
          </div>
          {[
            ["채권 매입률", Number((result.bondRate * 100).toFixed(1)) + "%"],
            ["채권 매입액", fmt(result.nationalHousingBondAmount)],
            ["할인 비용", fmt(result.bondDiscountCost)],
            ["신청 수수료", fmt(result.registrationFee)],
          ].map(([k, v]) => (
            <p className="flex justify-between flex-wrap gap-1" key={k}>
              {k}
              <b>{v}</b>
            </p>
          ))}
          <p>
            채권 매입액을 만원 단위로 반올림한 뒤 입력한 부담률을 곱했어요. 매매로 취득한 주택은 등록면허세를
            따로 더하지 않아요.
          </p>
        </div>
      )}
    </div>
  );
}
