import Link from "next/link";

type Props = {
  path: string;
  title: string;
  intro: string;
  headers: string[];
  rows: string[][];
  note: string;
  faq: [string, string][];
  sources: [string, string][];
};

export function won(amount: number) {
  return amount.toLocaleString("ko-KR", { maximumFractionDigits: 2 }) + "원";
}

export function LaborGuide({ path, title, intro, headers, rows, note, faq, sources }: Props) {
  return (
    <main className="mx-auto max-w-2xl space-y-6 break-keep px-4 py-10 text-gray-800">
      <div>
        <Link href={path} className="text-sm font-medium text-blue-700 hover:underline">
          ← 계산기로 돌아가기
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mt-1 text-sm text-gray-600">2026년 12월 확인</p>
        <p className="mt-4 leading-relaxed">{intro}</p>
      </div>
      <section className="rounded-xl border border-gray-200 bg-white p-3 sm:p-5">
        <table className="w-full table-fixed text-right text-xs tabular-nums sm:text-sm">
          <caption className="pb-3 text-left font-semibold text-blue-700">{note}</caption>
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h} scope="col" className="pb-2 first:text-left">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...values]) => (
              <tr key={label} className="border-t border-gray-200">
                <th className="py-3 text-left font-normal" scope="row">
                  {label}
                </th>
                {values.map((v, i) => (
                  <td key={i} className="break-all py-3">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {faq.map(([question, answer]) => (
        <section key={question}>
          <h2 className="font-bold text-gray-900">{question}</h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-700">{answer}</p>
        </section>
      ))}
      <section>
        <h2 className="font-bold text-gray-900">공식 자료</h2>
        <ul>
          {sources.map(([title, href]) => (
            <li key={href}>
              <a className="inline-block py-2 text-sm text-blue-700 underline underline-offset-4" href={href}>
                {title}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Link
        className="block rounded-lg bg-blue-600 py-3 text-center font-semibold text-white hover:bg-blue-700"
        href={path}
      >
        계산기로 돌아가기
      </Link>
    </main>
  );
}
