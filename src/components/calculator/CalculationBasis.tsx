import { basis } from "./basis";
import css from "./tools.module.css";

export function CalculationBasis({ id }: { id: string }) {
  const item = basis[id];
  if (!item) return null;
  return (
    <section className={css.basis} aria-label="계산 기준과 출처">
      <div>
        <strong>{item.title}</strong>
        <time dateTime={item.checked}>{item.checked.replaceAll("-", ".")} 확인</time>
      </div>
      <p>{item.scope}</p>
      <ul>
        {item.sources.map(([name, href]) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noreferrer">
              {name}
              <span aria-hidden> ↗</span>
              <span className="sr-only"> (새 창)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
