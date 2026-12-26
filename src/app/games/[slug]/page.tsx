import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { games } from "@/games/catalog";
import Player from "@/games/Player";
import css from "@/games/arcade.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return games.map(({ slug }) => ({ slug }));
}
async function entry({ params }: Props) {
  const { slug } = await params;
  return games.find((g) => g.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const g = await entry(props);
  return {
    title: g.title + " · " + g.genre + " 게임",
    description: g.lead,
    alternates: { canonical: "/games/" + g.slug },
  };
}
export default async function GamePage(props: Props) {
  const g = await entry(props);
  return (
    <main className={css.page}>
      <div className={css.crumb}>
        <Link href="/games">← 게임</Link>
        <h1>{g.title}</h1>
        <span>{g.genre}</span>
      </div>
      <Player slug={g.slug} />
      <div className={css.return}>
        <span>게임 속 조건과 금액은 가상입니다. 진행 기록은 이 브라우저에 저장됩니다.</span>
        {g.art !== "bun" && (
          <Link href={g.calc} prefetch={false}>
            {g.label} 계산해 보기 →
          </Link>
        )}
        {g.art === "life" && <Link href="/age">나이 계산기 →</Link>}
      </div>
    </main>
  );
}
