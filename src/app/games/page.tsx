import Link from "next/link";
import type { Metadata } from "next";
import { games } from "@/games/catalog";
import css from "@/games/arcade.module.css";

export const metadata: Metadata = {
  title: "다계산 게임장  ·  타이쿤과 인생 시뮬레이션",
  description: "막차 붕어빵부터 내 집 마련까지, 직접 굽고 달리고 가꾸는 일곱 가지 도전에 나서세요.",
  alternates: { canonical: "/games" },
};
export default function Games() {
  const [bun, ...others] = games;
  return (
    <main className={css.hub}>
      <h1>
        다계산 <span>게임장</span>
      </h1>
      <Link className={css.feature} href="/games/bungeoppang" prefetch={false}>
        <div>
          <small>겨울 장사 타이쿤</small>
          <h2>막차 붕어빵</h2>
          <p>{bun.lead}</p>
          <b>장사 시작하기　▶</b>
        </div>
      </Link>
      <div className={css.list}>
        {others.map((g) => (
          <Link key={g.slug} href={"/games/" + g.slug} prefetch={false}>
            <div className={css.poster} style={{ backgroundImage: "url(/games-art/" + g.art + ".png)" }}>
              <span>{g.genre}</span>
            </div>
            <div className={css.desc}>
              <h2>{g.title}</h2>
              <p>{g.lead}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
