"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";

export const inputClass =
  "w-full min-w-0 rounded-lg border border-gray-300 px-3 py-3 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500";
export const won = (amount: number) => amount.toLocaleString("ko-KR", { maximumFractionDigits: 2 }) + "원";

// 쉼표가 틀리거나 소수점·마이너스가 들어온 금액을 임의로 바꾸지 않는다.
const validAmount = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/;
const subscribe = () => () => {};
const ready = () => true;
const waiting = () => false;
export function amount(value: string, optional = false) {
  if (optional && !value.trim()) return 0;
  return validAmount.test(value.trim()) ? Number(value.replaceAll(",", "")) : Number.NaN;
}

export function Money({
  label,
  value,
  change,
  example,
  hint,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
  example: string;
  hint?: string;
}) {
  return (
    <label className="block space-y-1 text-sm font-medium text-gray-800">
      <span>{label}</span>
      <span className="relative block">
        <input
          type="text"
          inputMode="numeric"
          value={value}
          aria-label={label}
          placeholder={"예: " + example}
          onChange={(e) => change(e.target.value)}
          onFocus={(e) => {
            const raw = e.target.value;
            if (validAmount.test(raw)) change(raw.replaceAll(",", ""));
          }}
          onBlur={(e) => {
            const parsed = amount(e.target.value);
            if (Number.isSafeInteger(parsed)) change(parsed.toLocaleString("ko-KR"));
          }}
          className={inputClass + " pr-10 text-right tabular-nums"}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-600"
        >
          원
        </span>
      </span>
      {hint && <span className="block text-xs font-normal text-gray-600">{hint}</span>}
    </label>
  );
}

export function Hours({ value, change }: { value: string; change: (value: string) => void }) {
  return (
    <label className="block space-y-1 text-sm font-medium text-gray-800">
      <span>주간 소정근로시간</span>
      <input
        aria-label="주간 소정근로시간"
        type="number"
        inputMode="decimal"
        step="any"
        max="40"
        min="0"
        value={value}
        onChange={(e) => change(e.target.value)}
        className={inputClass}
      />
      <span className="block text-xs font-normal text-gray-600">
        휴게와 연장을 제외하고 매주 같은 시간으로 계산해요. 최대 40시간, 30분은 0.5시간이에요.
      </span>
    </label>
  );
}

export function LaborForm<T>({
  guide,
  calculate,
  children,
  show,
}: {
  guide: string;
  calculate: () => T;
  children: ReactNode;
  show: (r: T) => ReactNode;
}) {
  const [result, setResult] = useState<T | null>(null);
  const [error, setError] = useState("");
  // 정적 HTML이 먼저 표시된 동안 입력한 값이 React 연결 시 사라지지 않게 한다.
  const interactive = useSyncExternalStore(subscribe, ready, waiting);
  function reset() {
    setResult(null);
    setError("");
  }
  return (
    <div className="mx-auto w-full max-w-lg space-y-4 break-keep text-gray-800">
      <form
        noValidate
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
        onChangeCapture={reset}
        onSubmit={(e) => {
          e.preventDefault();
          reset();
          try {
            setResult(calculate());
          } catch (e) {
            if (!(e instanceof RangeError)) throw e;
            setError(e.message);
          }
        }}
      >
        <fieldset disabled={!interactive} className="min-w-0 space-y-4">
          {children}
        </fieldset>
        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-gray-900">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={!interactive}
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
        >
          계산하기
        </button>
      </form>
      <div aria-live="polite">{result !== null && show(result)}</div>
      <Link
        href={"/" + guide + "/guide"}
        className="block py-2 text-center text-sm font-semibold text-blue-700 underline underline-offset-4"
      >
        계산 기준과 예시 보기
      </Link>
    </div>
  );
}

export function Breakdown({
  title,
  total,
  rows,
  children,
}: {
  title: string;
  total: number;
  rows: [string, string][];
  children?: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 text-sm sm:p-6">
      <div className="rounded-xl bg-blue-50 px-2 py-4 text-center text-blue-700">
        <h2 className="font-medium">{title}</h2>
        <p className="mt-1 break-all text-2xl font-bold tabular-nums sm:text-3xl">{won(total)}</p>
      </div>
      <dl className="divide-y divide-gray-100">
        {rows.map(([key, value]) => (
          <div key={key} className="flex flex-wrap justify-between gap-x-3 py-2">
            <dt className="text-gray-600">{key}</dt>
            <dd className="ml-auto break-all text-right font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </section>
  );
}
