"use client";

import { useRef } from "react";
import { BookOpen, Keyboard, X } from "lucide-react";
import type { Entry } from "./catalog";
import { guides } from "./guide";
import css from "./arcade.module.css";

export default function GuideButton({ game }: { game: Entry }) {
  const guide = guides[game.slug];
  const sheet = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={css.guideTrigger}
        data-help
        aria-haspopup="dialog"
        onClick={() => {
          const dialog = sheet.current!;
          dialog.showModal();
          dialog.dispatchEvent(new Event("guideopen"));
        }}
      >
        <BookOpen size={16} aria-hidden />
        조작법
      </button>
      <dialog
        ref={sheet}
        data-game-guide
        className={css.guide}
        aria-labelledby="guide-title"
        onClose={(event) => {
          // Driving and cooking resume immediately. Return the keyboard to the playfield.
          if (event.currentTarget.open) return;
          const board = document.querySelector<HTMLCanvasElement>(
            '[data-game][data-phase="sale"] [data-stage][data-ready="true"] canvas',
          );
          if (!board) return;
          board.focus({ preventScroll: true });
          const bounds = board.getBoundingClientRect();
          if (bounds.top < (innerWidth >= 1024 ? 60 : 0) || bounds.bottom > innerHeight)
            board.scrollIntoView({ block: "center", behavior: "instant" });
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div>
          <div className={css.guideArt} style={{ backgroundImage: "url(/games-art/" + game.art + ".png)" }}>
            <button type="button" aria-label="조작법 닫기" onClick={() => sheet.current?.close()}>
              <X aria-hidden size={20} />
            </button>
          </div>
          <div className={css.guideText}>
            <h2 id="guide-title">{guide.goal}</h2>
            <ol>
              {guide.steps.map((step, i) => (
                <li key={step}>
                  <b aria-hidden>{i + 1}</b>
                  {step}
                </li>
              ))}
            </ol>
            <p>
              <Keyboard aria-hidden size={18} />
              {guide.keys}
            </p>
            <button type="button" onClick={() => sheet.current?.close()}>
              게임으로 돌아가기
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
