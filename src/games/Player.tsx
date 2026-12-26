"use client";
import dynamic from "next/dynamic";
import { Component, useCallback, useRef, type ReactNode } from "react";
import { recentKey, type PlayEvents, type Slug } from "./catalog";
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
export default function Player({ slug }: { slug: Slug }) {
  return (
    <Boundary key={slug}>
      <Session slug={slug} />
    </Boundary>
  );
}
