import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import css from "./bun.module.css";

const titles = {
  intro: "상환 정보",
  bulk: "단체 주문",
  menu: "장사 메뉴",
  goals: "오늘의 목표",
  price: "가격표",
  stock: "재료와 매대",
};
export type PanelKey = keyof typeof titles;

export default function Panel({
  name,
  close,
  children,
}: {
  name: PanelKey;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      data-panel={name}
      ref={ref}
      className={css.panel}
      aria-labelledby="bun-panel-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <header>
          <h2 id="bun-panel-title">{titles[name]}</h2>
          <button data-panel-close aria-label="닫기" onClick={close}>
            <X size={21} />
          </button>
        </header>
        <div className={css.panelBody}>{children}</div>
      </div>
    </dialog>
  );
}
