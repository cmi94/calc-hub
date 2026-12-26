"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Clock3, Gamepad2, ChevronRight, Play, History, Store } from "lucide-react";
import { games, type Entry, type Slug, recentKey } from "./catalog";
import css from "./arcade.module.css";

// Rounded minute ranges for the two measured first-ending paths in docs/game-review/playtime.md.
const formats: Record<Exclude<Slug, "bungeoppang">, [string, string]> = {
  career: ["최대 12년", "3~5분"],
  home: ["12계절", "3~6분"],
  dealer: ["경매 8일", "3~4분"],
  chicken: ["영업 10일", "2~4분"],
  love: ["사진 8장", "2~3분"],
  life: ["13장면", "2~3분"],
};
const artSize: Record<Entry["art"], [number, number]> = {
  bun: [254, 94],
  career: [780, 480],
  home: [918, 482],
  dealer: [572, 278],
  chicken: [1772, 532],
  love: [850, 444],
  life: [882, 386],
};
function Poster({ game, featured = false }: { game: Entry; featured?: boolean }) {
  const [width, height] = artSize[game.art];
  return (
    <div className={featured ? css.featureArt : css.poster}>
      <Image
        src={"/games-art/" + game.art + ".png"}
        alt=""
        width={width}
        height={height}
        loading={featured ? "eager" : "lazy"}
      />
    </div>
  );
}
const intro = (game: Entry) =>
  game.art === "bun"
    ? "도매가를 보고 판매가를 정해요. 주문에 맞춰 재료를 사고 직접 구워 나흘간 겨울장 우승에 도전해요."
    : game.lead;
function Length({ game }: { game: Entry }) {
  if (game.slug === "bungeoppang")
    return (
      <span className={css.length}>
        <Store size={14} aria-hidden />
        겨울장 4일 · 재고 경영
      </span>
    );
  const [goal, time] = formats[game.slug];
  return (
    <span className={css.length}>
      <Clock3 size={14} aria-hidden />
      {goal} · 약 {time}
    </span>
  );
}
const filters = ["전체", "장사", "직장·생활", "이야기"];
const filterKey = "dgy:library-filter:v1";
const category = (game: Entry) =>
  game.genre === "타이쿤" ? 1 : ["home", "career"].includes(game.slug) ? 2 : 3;
export default function Library() {
  const [filter, pick] = useState(0);
  const [recent, setRecent] = useState<string | null>(null);
  useEffect(() => {
    function restore() {
      try {
        const saved = sessionStorage.getItem(filterKey);
        pick(Math.max(0, filters.indexOf(saved ?? "")));
      } catch {}
      try {
        setRecent(localStorage.getItem(recentKey));
      } catch {}
    }
    restore();
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  function chooseFilter(index: number) {
    pick(index);
    try {
      sessionStorage.setItem(filterKey, filters[index]);
    } catch {}
  }
  const list = games.filter((g) => filter === 0 || category(g) === filter);
  const hero = list.find((g) => g.slug === recent) ?? list[0];
  const others = list.filter((g) => g !== hero);
  const last = recent === hero.slug;
  return (
    <>
      <div className={css.browse}>
        <h1>
          <Gamepad2 aria-hidden strokeWidth={2.35} />
          다계산 <span>게임장</span>
        </h1>
        <div role="group" aria-label="게임 종류" className={css.filters}>
          {filters.map((name, i) => (
            <button type="button" key={name} aria-pressed={filter === i} onClick={() => chooseFilter(i)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div data-library aria-live="polite">
        <Link className={css.feature} href={"/games/" + hero.slug} prefetch={false}>
          <Poster game={hero} featured />
          <div className={css.featureText}>
            <small>
              {last ? (
                <>
                  <History size={15} aria-hidden />
                  최근 플레이
                </>
              ) : (
                hero.genre
              )}
              <Length game={hero} />
            </small>
            <h2>{hero.title}</h2>
            <p>{intro(hero)}</p>
            <b>
              {last ? "다시 열기" : hero.art === "bun" ? "장사 시작하기" : "게임 시작하기"}
              <Play size={15} fill="currentColor" aria-hidden />
            </b>
          </div>
        </Link>
        <div className={css.list}>
          {others.map((g) => (
            <Link key={g.slug} href={"/games/" + g.slug} prefetch={false}>
              <Poster game={g} />
              <div className={css.desc}>
                <h2>
                  {g.title}
                  <ChevronRight aria-hidden size={17} />
                </h2>
                <p>{intro(g)}</p>
                <div className={css.metadata}>
                  <span>{g.genre}</span>
                  <Length game={g} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <p className={css.timeNote}>
        예상 시간은 두 가지 속도로 첫 결말까지 모의 플레이한 기록을 분 단위로 반올림했어요.
      </p>
    </>
  );
}
