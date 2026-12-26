"use client";
import { useState } from "react";
import { calculateYearEndTax, type YearEndTaxResult } from "@/lib/calculators/yearEndTax";

const initial = {
  totalSalary: "",
  dependents: "1",
  cardChildren: "0",
  dependentsUnder20: "0",
  nationalPensionPaid: "",
  healthInsurancePaid: "",
  employmentInsurancePaid: "",
  creditCardUsage: "",
  debitCardUsage: "",
  medicalExpenses: "",
  unlimitedMedical: "",
  educationExpenses: "",
  donationAmount: "",
  alreadyWithheld: "",
};
type Field = keyof typeof initial;
const fmt = (n: number) => n.toLocaleString("ko-KR") + "원";
const parse = (v: string) => Number(v.replaceAll(",", ""));

export default function YearEndTaxCalculator() {
  const [fields, change] = useState(initial);
  const [result, setResult] = useState<YearEndTaxResult | null>(null);
  const [error, setError] = useState("");

  function field(key: Field, label: string, hint = "0", count = false) {
    return (
      <label className="block text-sm font-medium text-gray-700">
        {label}
        <input
          type="text"
          inputMode="numeric"
          value={fields[key]}
          placeholder={hint}
          className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-base text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={(e) => {
            const raw = e.target.value.replaceAll(",", "").trim();
            const value =
              /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) && !count
                ? Number(raw).toLocaleString("ko-KR")
                : raw;
            change({ ...fields, [key]: value });
            setResult(null);
            setError("");
          }}
        />
      </label>
    );
  }

  function calculate() {
    if (Object.values(fields).some((v) => !/^([0-9,]*)$/.test(v) || !Number.isSafeInteger(parse(v))))
      return setError("인원과 연간 금액은 0 이상의 정수로 입력하세요.");
    const data = Object.fromEntries(Object.entries(fields).map(([key, v]) => [key, parse(v)])) as Record<
      Field,
      number
    >;
    if (!data.totalSalary) return setError("비과세 소득을 제외한 총급여를 입력하세요.");
    if (
      !data.dependents ||
      data.cardChildren >= data.dependents ||
      data.dependentsUnder20 > data.cardChildren
    )
      return setError(
        "본인을 포함한 기본공제 인원을 확인하세요. 자녀세액공제 대상은 기본공제 자녀 수를 넘을 수 없어요.",
      );
    if (!fields.alreadyWithheld)
      return setError("이미 낸 소득세와 지방소득세의 합계를 입력하세요. 없으면 0원입니다.");
    setError("");
    setResult(calculateYearEndTax(data));
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-5 break-keep">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          calculate();
        }}
        className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-5"
      >
        <p className="text-sm text-gray-600">
          2026년 근로소득만 있는 경우의 추정치입니다. 금액은 모두 연간 합계로 입력하세요. 선택 항목을 비우면
          0원으로 계산해요.
        </p>
        {field("totalSalary", "총급여 (비과세 제외, 원)", "예: 40,000,000")}
        {field("alreadyWithheld", "이미 낸 소득세와 지방소득세 합계 (원)", "예: 1,500,000")}
        {field("dependents", "기본공제 인원 (본인 포함)", "1", true)}
        <div className="grid sm:grid-cols-2 gap-3">
          {field("cardChildren", "그중 자녀·손자녀 등 (명)", "0", true)}
          {field("dependentsUnder20", "그중 자녀세액공제 대상 (명)", "0", true)}
        </div>
        <p className="text-xs text-gray-600">
          일반적으로 2006~2016년생 기본공제 자녀·손자녀가 세액공제 대상입니다. 2017년생은 제외하지만 기본공제
          대상이면 카드 한도에 포함해요.
        </p>
        <fieldset className="grid gap-3">
          <legend className="mb-2 font-semibold">본인이 낸 보험료 (원)</legend>
          {field("nationalPensionPaid", "국민연금")}
          {field("healthInsurancePaid", "건강보험과 장기요양보험")}
          {field("employmentInsurancePaid", "고용보험")}
        </fieldset>
        <fieldset className="grid sm:grid-cols-2 gap-3">
          <legend className="mb-2 font-semibold">공제 대상 일반 사용액 (원)</legend>
          {field("creditCardUsage", "신용카드")}
          {field("debitCardUsage", "체크카드·현금영수증")}
        </fieldset>
        <fieldset className="grid gap-3">
          <legend className="mb-2 font-semibold">특별세액공제 대상 지출 (원)</legend>
          {field("medicalExpenses", "일반 부양가족 의료비")}
          {field("unlimitedMedical", "본인 등 한도 없는 15% 대상 의료비")}
          <p className="text-xs text-gray-600">
            실손보험금 등을 빼고 넣으세요. 두 의료비를 합쳐 총급여의 3%를 한 번 차감해요.
          </p>
          {field("educationExpenses", "교육비 (학생별 한도 적용 후)")}
          {field("donationAmount", "일반·특례 기부금 (공제 대상 한도 적용 후)")}
        </fieldset>
        {error && (
          <p role="alert" className="text-red-700 text-sm">
            {error}
          </p>
        )}
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg">
          계산하기
        </button>
      </form>
      {result && (
        <section role="status" className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <div
            className={
              result.refundOrAdditional < 0
                ? "rounded-xl p-4 text-center bg-red-50 text-red-700"
                : "rounded-xl p-4 text-center bg-green-50 text-green-700"
            }
          >
            <p className="text-sm">
              {result.refundOrAdditional > 0
                ? "예상 환급액"
                : result.refundOrAdditional < 0
                  ? "예상 추가 납부액"
                  : "환급·추가 납부 없음"}
            </p>
            <strong className="text-2xl [overflow-wrap:anywhere]">
              {fmt(Math.abs(result.refundOrAdditional))}
            </strong>
          </div>
          <p className="text-sm text-gray-600">
            카드 공제는 사용액 {fmt(result.cardThreshold)} 초과분부터 최대 {fmt(result.cardLimit)}까지예요.{" "}
            {result.standardCredit
              ? "표준세액공제가 유리해 건강·고용보험료와 특별세액공제를 제외했어요."
              : "특별공제를 적용했어요. 표준세액공제와 비교해 같거나 더 적은 세액이에요."}
          </p>
          <dl className="divide-y divide-gray-100 text-sm">
            {(
              [
                ["총급여", result.totalSalary],
                ["근로소득공제", -result.employmentIncomeDeduction],
                ["근로소득금액", result.employmentIncome],
                ["기본공제", -result.personalDeductionTotal],
                ["연금·보험료 소득공제", -result.socialInsuranceDeduction],
                ["카드 등 소득공제", -result.creditCardDeduction],
                ["과세표준", result.taxableIncome],
                ["산출세액", result.calculatedTax],
                ["근로소득세액공제", result.taxCredit],
                ["자녀세액공제", result.childTaxCredit],
                ["의료비 세액공제", result.medicalCredit],
                ["교육비 세액공제", result.educationCredit],
                ["기부금 세액공제", result.donationCredit],
                ["표준세액공제", result.standardCredit],
                ["적용한 세액공제 (산출세액 한도)", -result.totalTaxCredit],
                ["결정세액 (소득세)", result.determinedTax],
                ["지방소득세", result.localIncomeTax],
                ["결정세액 합계", result.totalDetermined],
                ["이미 낸 세금", result.alreadyWithheld],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex flex-wrap gap-2 justify-between py-2">
                <dt className="text-gray-600">{label}</dt>
                <dd className="font-semibold">{fmt(value)}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-gray-600">
            월세·주택자금·연금계좌 공제, 카드 추가 공제, 난임 시술비 등은 제외해요. 실제 정산액은 홈택스에서
            확인하세요.
          </p>
        </section>
      )}
    </div>
  );
}
