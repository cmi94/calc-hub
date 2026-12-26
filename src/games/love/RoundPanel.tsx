import type { ReactNode } from "react";
import s from "./RoundPanel.module.css";

type Common = { title: string; children: ReactNode; ready: boolean };
export function Prepare({
  title,
  children,
  ready,
  options,
  prepare,
}: Common & { options: [string, string][]; prepare: (kit: 0 | 1) => void }) {
  return (
    <section className={s.panel} data-prepare aria-label="준비">
      <h3>{title}</h3>
      {children}
      <div className={s.kits}>
        {options.map(([name, description], i) => (
          <button
            key={name}
            data-kit={i}
            type="button"
            disabled={!ready}
            onClick={() => prepare(i === 0 ? 0 : 1)}
          >
            <b>{name} →</b>
            <span>{description}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Result({
  title,
  children,
  ready,
  close,
  last,
}: Common & { close: () => void; last: boolean }) {
  return (
    <section className={s.panel} data-turn-result aria-label="마감 결과">
      <h3>{title}</h3>
      {children}
      <button className={s.close} data-close-turn type="button" disabled={!ready} onClick={close}>
        {last ? "마감 확정 · 결말 보기" : "마감 확정 · 다음 준비"}
      </button>
    </section>
  );
}
