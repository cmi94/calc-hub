import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { games, type Slug } from "./catalog";
import css from "./arcade.module.css";
export default function LinkGame({ slug }: { slug: Slug }) {
  const game = games.find((g) => g.slug === slug)!;
  return (
    <Link className={css.cross} href={"/games/" + slug} prefetch={false}>
      <Gamepad2 size={23} aria-hidden />
      <span>
        게임으로 해보기<strong>{game.title}</strong>
      </span>
      <b>→</b>
    </Link>
  );
}
