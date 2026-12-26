"use client";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { CircleHelp, Link2, RotateCcw, Star } from "lucide-react";
import { useFavorites } from "@/lib/hooks/useFavorites";
import { tips } from "./tips";
import { CalculationBasis } from "./CalculationBasis";
import css from "./tools.module.css";

// Ignore input only during hydration. Otherwise fast typing can be overwritten by the initial render.
const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export default function CalcTools({ name, children }: { name: string; children: ReactNode }) {
  const ready = useSyncExternalStore(subscribe, client, server);
  const { toggle, isFavorite, temporary } = useFavorites();
  const [panel, open] = useState<"help" | "reset" | "copy" | "fallback" | null>(null);
  const [version, update] = useState(0);
  const fav = isFavorite(name);
  async function copy() {
    // The user may have personal details in a query string. Share only the public route.
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      open("copy");
    } catch {
      open("fallback");
    }
  }
  return (
    <fieldset
      disabled={!ready}
      aria-busy={!ready}
      data-calculator={name}
      data-version={version}
      className={css.wrap}
    >
      <div role="group" aria-label="계산기 도구" className={css.row}>
        <button
          type="button"
          aria-pressed={fav}
          onClick={() => {
            toggle(name);
            open(null);
          }}
        >
          <Star fill={fav ? "currentColor" : "none"} />
          {fav ? "저장됨" : "즐겨찾기"}
        </button>
        <button
          type="button"
          aria-expanded={panel === "help"}
          onClick={() => open(panel === "help" ? null : "help")}
        >
          <CircleHelp />
          도움말
        </button>
        <button type="button" onClick={copy}>
          <Link2 />
          주소 복사
        </button>
        <button
          type="button"
          aria-expanded={panel === "reset"}
          onClick={() => open(panel === "reset" ? null : "reset")}
        >
          <RotateCcw />
          초기화
        </button>
      </div>
      <div aria-live="polite" className={css.info}>
        {temporary && <p>브라우저 저장이 제한돼 이 화면에서만 즐겨찾기를 사용할 수 있어요.</p>}
        {panel === "help" && <p>{tips[name]}</p>}
        {panel === "copy" && <p>입력값을 제외한 계산기 주소를 복사했어요.</p>}
        {panel === "fallback" && (
          <label>
            아래 주소를 선택해 복사하세요.
            <input readOnly value={location.origin + location.pathname} onFocus={(e) => e.target.select()} />
          </label>
        )}
        {panel === "reset" && (
          <div className={css.confirm}>
            입력과 결과를 지울까요?
            <button type="button" onClick={() => open(null)}>
              취소
            </button>
            <button
              type="button"
              onClick={() => {
                update((v) => v + 1);
                open(null);
              }}
            >
              지우기
            </button>
          </div>
        )}
      </div>
      <div key={version} className={css.body} data-fields>
        {children}
      </div>
      <CalculationBasis id={name} />
    </fieldset>
  );
}
