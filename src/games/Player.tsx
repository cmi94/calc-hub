"use client";
import dynamic from "next/dynamic";
import { Component, useCallback, useRef, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { recentKey, type Entry, type PlayEvents, type Slug } from "./catalog";
import { focusRunningBoard } from "./guide";
import { eraseProgress, resetContents } from "./resetGame";
import css from "./arcade.module.css";
const loading = () => (
  <p role="status" className="py-14 text-center">
    게임을 불러오는 중…
  </p>
);
const views = {
  bungeoppang: dynamic<PlayEvents>(() => import("./bun/Game"), { ssr: false, loading }),
  dealer: dynamic<PlayEvents>(() => import("./dealer/Game"), { ssr: false, loading }),
  chicken: dynamic<PlayEvents>(() => import("./chicken/Game"), { ssr: false, loading }),
  home: dynamic<PlayEvents>(() => import("./home/Game"), { ssr: false, loading }),
  career: dynamic<PlayEvents>(() => import("./career/Game"), { ssr: false, loading }),
  life: dynamic<PlayEvents>(() => import("./life/Game"), { ssr: false, loading }),
  love: dynamic<PlayEvents>(() => import("./love/Game"), { ssr: false, loading }),
};
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div role="alert">
        게임을 열지 못했어요.{" "}
        <button className="underline" onClick={() => location.reload()}>
          새로고침
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
function track(event: string, slug: Slug) {
  if (location.hostname === "dagyesan.com") window.gtag?.("event", event, { game_id: slug });
}
function Session({ slug }: { slug: Slug }) {
  const View = views[slug];
  const key = "dgy:replay:v1:" + slug;
  const active = useRef(false);
  const fallback = useRef(0);
  const onStart = useCallback(() => {
    if (active.current) return;
    active.current = true;
    try {
      localStorage.setItem(recentKey, slug);
    } catch {}
    track("game_start", slug);
    let last = fallback.current;
    try {
      last = Number(localStorage.getItem(key)) || last;
    } catch {}
    if (last > 0) {
      const gap = Date.now() - last;
      if (gap >= 0 && gap <= 60000) track("game_first_replay_60s", slug);
      fallback.current = -1;
      try {
        localStorage.setItem(key, "-1");
      } catch {}
    }
  }, [slug, key]);
  const onFinish = useCallback(() => {
    active.current = false;
    track("game_finish", slug);
    let last = fallback.current;
    try {
      last = Number(localStorage.getItem(key)) || last;
    } catch {}
    if (!last) {
      fallback.current = Date.now();
      try {
        localStorage.setItem(key, String(fallback.current));
      } catch {}
      track("game_first_finish", slug);
    }
  }, [slug, key]);
  return <View onStart={onStart} onFinish={onFinish} />;
}
export default function Player({ game, children }: { game: Entry; children: ReactNode }) {
  const { slug } = game;
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [revision, restart] = useState(0);
  const [message, notify] = useState<ReturnType<typeof eraseProgress>>();
  function reset() {
    const sheet = dialog.current;
    if (!sheet?.open) return;
    const result = eraseProgress(slug);
    notify(result);
    if (result !== "blocked") {
      const url = new URL(window.location.href);
      if (slug === "bungeoppang" && url.searchParams.get("mode") === "profit") {
        url.searchParams.delete("mode");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
      restart((n) => n + 1);
    }
    sheet.close(result);
  }
  return (
    <>
      <div className={css.crumb}>
        {children}
        <button
          type="button"
          className={css.resetTrigger}
          data-reset-game
          aria-haspopup="dialog"
          onClick={() => {
            const sheet = dialog.current!;
            sheet.returnValue = "";
            sheet.showModal();
            sheet.dispatchEvent(new Event("guideopen"));
            cancel.current?.focus({ preventScroll: true });
          }}
        >
          <RotateCcw aria-hidden size={15} />
          진행 초기화
        </button>
        <dialog
          ref={dialog}
          className={css.guide}
          data-game-reset-dialog
          aria-labelledby="reset-game-title"
          aria-describedby="reset-game-detail"
          onKeyDown={(e) => e.stopPropagation()}
          onClose={(event) => {
            const sheet = event.currentTarget;
            if (!sheet.open && (!sheet.returnValue || sheet.returnValue === "blocked")) focusRunningBoard();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className={css.resetSheet}>
            <p>{game.title}</p>
            <h2 id="reset-game-title">진행을 초기화할까요?</h2>
            <div id="reset-game-detail">
              이 브라우저에서 이 게임의 진행 상황을 지워요. {resetContents(slug)}도 사라져요. 다른 게임 기록은
              그대로 남아요.
              <strong>지운 기록은 되돌릴 수 없어요.</strong>
            </div>
            <div className={css.resetActions}>
              <button ref={cancel} type="button" data-cancel-reset onClick={() => dialog.current?.close()}>
                취소
              </button>
              <button type="button" data-confirm-reset onClick={reset}>
                기록 삭제하고 시작
              </button>
            </div>
          </div>
        </dialog>
      </div>
      {message === "blocked" || message === "temporary" ? (
        <p role="alert" className={css.resetWarning} data-reset-warning>
          {message === "blocked"
            ? "저장된 기록을 지울 수 없어 초기화하지 못했어요. 브라우저의 저장 권한을 확인해 주세요."
            : "저장 공간에 접근할 수 없어 이 화면에서만 처음부터 시작해요. 다시 열면 이전 기록이 나타날 수 있어요."}
        </p>
      ) : null}
      <Boundary key={slug + ":" + revision}>
        <Session slug={slug} />
      </Boundary>
      <span className="sr-only" role="status">
        {message === "cleared" ? "이 게임의 기록을 삭제했어요. 첫 판부터 시작해요." : ""}
      </span>
    </>
  );
}
