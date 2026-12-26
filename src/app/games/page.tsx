import type { Metadata } from "next";
import Library from "@/games/Library";
import css from "@/games/arcade.module.css";

export const metadata: Metadata = {
  title: "다계산 게임장  ·  타이쿤과 인생 시뮬레이션",
  description: "막차 붕어빵부터 내 집 마련까지, 직접 굽고 달리고 가꾸는 일곱 가지 도전에 나서세요.",
  alternates: { canonical: "/games" },
};
export default function Games() {
  return (
    <main className={css.hub}>
      <Library />
    </main>
  );
}
