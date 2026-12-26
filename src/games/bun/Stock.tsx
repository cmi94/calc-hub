import { useEffect, useRef, useState } from "react";
import { Bean, Sandwich, Sprout, Milk, Minus, Pizza, Plus, Wheat, X } from "lucide-react";
import {
  type Shift,
  maxPacks,
  menus,
  menuIds,
  pack,
  packPrice,
  purchase,
  quoteCart,
  prepareDay,
  affordableCart,
  availableCash,
  topUp,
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
  const extra = s.made > 0;
  const fresh = extra ? s : prepareDay(s.shop, s.tier, s.festival);
  const budget = availableCash(s.shop, extra ? s.invoice : 0);
  const base = () => (extra ? s.stock.map(() => 0) : affordableCart(fresh, budget));
  const [cart, setCart] = useState(() =>
    s.ordered && !extra ? s.stock.map((g, i) => (g - fresh.stock[i]) / pack(i)) : base(),
  );
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const draft = prepareDay(s.shop, s.tier, s.festival);
  const next = extra ? topUp(s, cart) : purchase(draft, cart) ? draft : undefined;
  const ready = !!next;
  const value = quoteCart(fresh, cart);
  const items = [0, ...menuIds(s.shop.level, s.shop.day).map((id) => id + 1)];
  const room = items.filter((i) => fresh.stock[i] + pack(i) <= maxPacks * pack(i));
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
      data-available={budget}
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
          <h2 id="stock-title">{extra ? "추가 장보기" : "새벽 장보기"}</h2>
        </div>
        <button onClick={close} aria-label="장보기 닫기">
          <X size={20} />
        </button>
      </header>
      <div className={css.basket}>
        <p>
          <b className={css.wallet} data-balance={budget - value}>
            장보기 예산 {won(budget)} ·{" "}
            {value > budget ? won(value - budget) + " 부족" : "남는 돈 " + won(budget - value)}
          </b>
          {!!s.shop.due && <b>오늘 갚을 외상 {won(s.shop.due)} · </b>}
          {s.shop.day === 1
            ? "첫날은 팥붕만 팔아요. "
            : s.shop.day === 2
              ? "오늘부터 슈크림을 살 수 있어요. "
              : s.shop.day === 3
                ? "오늘부터 피자 속을 살 수 있어요. "
                : s.shop.day === 4
                  ? "오늘부터 단체 주문 전화가 와요. "
                  : ""}
          기본 한 마리에 반죽 50g과 속 15g이 들어요.{" "}
          <b data-capacity={portions}>지금 재료로 {portions}마리</b>까지 구울 수 있어요.
        </p>
        <div className={css.cartActions}>
          {!extra && <button onClick={() => setCart(base())}>기본 수량</button>}
          <button onClick={() => setCart(cart.map(() => 0))}>비우기</button>
        </div>
        {items.map((i) => {
          const n = cart[i];
          const name = labels[i],
            Icon = icons[i];
          const grams = fresh.stock[i] + n * pack(i),
            full = grams + pack(i) > maxPacks * pack(i),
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
                  {fresh.stock[i] > 0 ? "남은 " + fresh.stock[i] + "g + " : ""}
                  {n * pack(i)}g · {servings}마리분{full && <br />}
                  {full && "한 봉 더 넣을 자리가 없어요"}
                </small>
              </div>
              <button aria-label={name + " 한 봉 빼기"} disabled={!n} onClick={() => add(i, -1)}>
                <Minus size={18} />
              </button>
              <b data-qty={n}>{n}봉</b>
              <button
                aria-label={name + " 한 봉 담기"}
                disabled={full || value + packPrice(s, i) > budget}
                onClick={() => add(i, 1)}
              >
                <Plus size={18} />
              </button>
            </div>
          );
        })}
        <p>
          {extra
            ? "이미 쓴 재료는 돌려받을 수 없어요. 미리 구운 빵과 틀은 그대로 남아요."
            : "준비한 맛만 주문받아요. 한 번 품절된 맛도 다시 찾는 손님이 있어요. 뜯지 않은 봉지는 내일도 써요."}
        </p>
      </div>
      <footer>
        <small aria-live="polite">
          {value > budget
            ? "예산을 넘겼어요. 봉지 수를 줄여 주세요."
            : !ready
              ? extra
                ? !room.length
                  ? "보관할 자리가 없어요. 남은 재료를 먼저 써 주세요."
                  : room.every((i) => packPrice(s, i) > budget)
                    ? "남은 예산으로는 한 봉도 살 수 없어요."
                    : "더 살 재료를 담아 주세요."
                : "반죽과 속 값이 부족하면 다른 봉지를 빼 주세요."
              : "담은 재료비를 빼고 " + won(budget - value) + " 남아요."}
        </small>
        <button
          data-stock-buy
          data-invoice={value}
          disabled={!ready}
          onClick={() => {
            if (!next) return;
            next.portion = s.portion;
            next.oiled = s.oiled.slice();
            confirm(next);
          }}
        >
          {value ? won(value) + "어치 사기" : extra ? "추가 구매" : "보관한 재료로 준비하기"}
        </button>
      </footer>
    </dialog>
  );
}
