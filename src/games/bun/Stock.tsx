import { useEffect, useRef, useState } from "react";
import { Bean, Sandwich, Sprout, Milk, Minus, Pizza, Plus, Wheat, X } from "lucide-react";
import {
  type Shift,
  maxPacks,
  menus,
  menuCount,
  pack,
  packPrice,
  purchase,
  quoteCart,
  prepareDay,
  standardCart,
} from "./engine";
import css from "./bun.module.css";

const labels = ["반죽", ...menus.map((m) => m.name)];
const icons = [Wheat, Bean, Milk, Sprout, Sandwich, Pizza];
const won = (v: number) => v.toLocaleString("ko-KR") + "원";
export default function Stock({
  s,
  close,
  confirm,
}: {
  s: Shift;
  close: () => void;
  confirm: (next: Shift) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const fresh = prepareDay(s.shop, s.tier, s.festival);
  const [cart, setCart] = useState(() =>
    s.ordered ? s.stock.map((g, i) => (g - fresh.stock[i]) / pack(i)) : standardCart(fresh),
  );
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const draft = prepareDay(s.shop, s.tier, s.festival);
  const ready = purchase(draft, cart);
  const value = quoteCart(fresh, cart);
  const count = menuCount(s.shop.level);
  const portions = Math.min(
    Math.floor((fresh.stock[0] + cart[0] * pack(0)) / 50),
    cart.slice(1).reduce((total, n, i) => total + Math.floor((fresh.stock[i + 1] + n * pack(i + 1)) / 15), 0),
  );
  function add(i: number, d: number) {
    setCart((list) => list.map((v, k) => (k === i ? v + d : v)));
  }
  return (
    <dialog
      ref={ref}
      data-cart
      className={css.cart}
      aria-labelledby="stock-title"
      onKeyDown={(e) => {
        if (/^[1-4]$/.test(e.key)) e.stopPropagation();
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
      onCancel={close}
    >
      <header>
        <div>
          <small>
            {s.shop.day}일째 · {s.supply.headline}
          </small>
          <h2 id="stock-title">새벽 장보기</h2>
        </div>
        <button onClick={close} aria-label="장보기 닫기">
          <X size={20} />
        </button>
      </header>
      <div className={css.basket}>
        <p>
          {!!s.shop.due && <b>오늘 갚을 외상 {won(s.shop.due)} · </b>}기본 한 마리에 반죽 50g과 속 15g이
          들어요. <b data-capacity={portions}>지금 재료로 {portions}마리</b>까지 구울 수 있어요.
        </p>
        <div className={css.cartActions}>
          <button onClick={() => setCart(standardCart(fresh))}>기본 수량</button>
          <button onClick={() => setCart(cart.map(() => 0))}>비우기</button>
        </div>
        {cart.slice(0, count + 1).map((n, i) => {
          const name = labels[i],
            Icon = icons[i];
          const grams = fresh.stock[i] + n * pack(i),
            servings = Math.floor(grams / (i ? 15 : 50));
          return (
            <div className={css.pack} key={name} data-pack={i}>
              <Icon aria-hidden size={24} />
              <div>
                <b>{name}</b>{" "}
                <small>
                  {pack(i)}g · {won(packPrice(s, i))}
                </small>
                <small data-servings={servings}>
                  {fresh.stock[i] > 0 ? "보관 " + fresh.stock[i] + "g + " : ""}
                  {n * pack(i)}g · {servings}마리분
                </small>
              </div>
              <button aria-label={name + " 한 봉 빼기"} disabled={!n} onClick={() => add(i, -1)}>
                <Minus size={18} />
              </button>
              <b data-qty={n}>{n}봉</b>
              <button
                aria-label={name + " 한 봉 담기"}
                disabled={grams >= maxPacks * pack(i)}
                onClick={() => add(i, 1)}
              >
                <Plus size={18} />
              </button>
            </div>
          );
        })}
        <p>기본 수량은 가게 크기에 맞춰 부족한 재료만 채워요. 뜯지 않은 봉지는 내일도 쓸 수 있어요.</p>
      </div>
      <footer>
        <small aria-live="polite">
          {!ready
            ? "반죽과 원하는 속을 한 봉씩 담아 주세요."
            : "마감 때 재료비와 자리·봉투 값을 내요. 모자라면 외상!"}
        </small>
        <button
          data-stock-buy
          disabled={!ready}
          onClick={() => {
            draft.portion = s.portion;
            confirm(draft);
          }}
        >
          {value ? won(value) + "어치 사기" : "보관한 재료로 준비하기"}
        </button>
      </footer>
    </dialog>
  );
}
