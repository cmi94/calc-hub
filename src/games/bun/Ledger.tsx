import { useState } from "react";
import { BookOpen, ChevronRight } from "lucide-react";
import {
  expandNetwork,
  nextDistrict,
  outstanding,
  partners,
  principal,
  repay,
  spendingLimit,
  type Shop,
} from "./engine";
import css from "./ledger.module.css";

const won = (n: number) => n.toLocaleString("ko-KR") + "원";
function chapter(p: Shop) {
  const debt = outstanding(p);
  if (!debt)
    return [
      "마지막 송금",
      "완납 도장이 찍혔다. 내일도 같은 자리에 나갈 생각이다. 나래에게 첫 봉지를 약속했으니까.",
    ];
  if (debt <= 100_000_000)
    return [
      "마지막 1억",
      "통장에 남은 숫자를 몇 번이나 다시 읽었다. 빚을 다 갚는 날엔 첫 리어카를 찾아가기로 했다.",
    ];
  if (debt <= 500_000_000)
    return [
      "절반을 건넌 밤",
      "보증을 서 줬던 동생에게 먼저 전화를 걸었다. 이번엔 돈을 빌리려는 게 아니었다.",
    ];
  if (partners(p))
    return [
      "한 장 더 온 주문서",
      "우리 간판을 단 가게들이 정산서를 보내왔다. 붕어빵 틀을 닦던 손으로 첫 송금액에 동그라미를 쳤다.",
    ];
  if (p.level === 3)
    return [
      "간판에 적은 내 이름",
      "강변 본점에 옛 동료들이 찾아왔다. 자기 동네에서도 이 맛을 내고 싶다고 했다.",
    ];
  if (p.level === 2)
    return [
      "역 앞의 긴 줄",
      "첫 열차부터 막차까지, 그날 쓴 반죽의 양을 적었다. 누군가에게 이 장사를 가르칠 수 있을 것 같았다.",
    ];
  if (p.level === 1)
    return [
      "내 이름으로 쓴 계약서",
      "시장 골목에 처음으로 내 자리를 얻었다. 덮개를 들추니 아침에 구운 팥 냄새가 아직 남아 있다.",
    ];
  if (debt < principal)
    return ["첫 상환", "아무리 작은 금액이라도 통장에서 빠져나가니 10억이라는 숫자가 처음으로 줄었다."];
  if (p.day > 1)
    return ["첫 상환을 기다리며", "장부에 아직 첫 줄을 쓰지 못했다. 오늘은 어제 남은 재료부터 세어 봤다."];
  return ["폐업 다음 날", "가게를 정리하고 빚 10억 원이 남았다. 주머니엔 5천 원. 빌린 리어카에 불을 붙였다."];
}
export function DebtLine({ shop, open }: { shop: Shop; open: () => void }) {
  const [title, story] = chapter(shop);
  const debt = outstanding(shop);
  return (
    <button data-ledger-open data-debt={debt} className={css.strip} onClick={open}>
      <span>
        <BookOpen size={16} aria-hidden /> {title}
        <b>{debt === principal ? "빚 10억 원" : debt ? "남은 빚 " + won(debt) : "빚 전액 상환"}</b>
        <ChevronRight size={16} aria-hidden />
      </span>
      <small>
        {shop.total || shop.day > 1
          ? debt
            ? "이번 겨울 갚은 돈 " + won(principal - debt) + " · 상환 장부 열기"
            : story
          : "사업을 접고 남은 5천 원으로 다시 시작한다. 첫 목표는 빚 1천 원 갚기."}
      </small>
    </button>
  );
}

export function Ledger({
  shop,
  invoice,
  update,
  close,
}: {
  shop: Shop;
  invoice: number;
  update: (shop: Shop) => void;
  close: () => void;
}) {
  const [note, setNote] = useState("");
  const [title, story] = chapter(shop);
  const left = outstanding(shop),
    paid = principal - left,
    limit = spendingLimit(shop, invoice);
  const next = nextDistrict(shop);
  const target =
    [1000, 10000, 1000000, 100000000, 500000000, 900000000, principal].find((v) => v > paid) ?? principal;
  const steps = Array.from(
    new Set([Math.min(1000, left), Math.min(10000, left), Math.min(limit, left)]),
  ).filter((v) => v > 0);
  const canGrow = next && expandNetwork(shop, invoice) !== shop;
  return (
    <article className={css.book} data-ledger data-debt={left}>
      <header>
        <span>막차 붕어빵 · {shop.day}일째</span>
        <button onClick={close}>가게로 돌아가기</button>
      </header>
      <h2>{left ? title : "완납 · 다시 내 가게"}</h2>
      <p>{story}</p>
      <section>
        <div>
          처음 빚 <b>10억 원</b>
        </div>
        <div>
          갚은 돈 <b>{won(paid)}</b>
        </div>
        <div className={css.balance}>
          남은 빚 <b>{won(left)}</b>
        </div>
        <progress aria-label="다음 상환 목표" value={paid} max={target} />
        <small>
          {left ? "다음 목표 · 누적 " + won(target) + " 상환" : "빚을 다 갚았어요. 가게는 계속 열 수 있어요."}
        </small>
      </section>
      {left > 0 && (
        <>
          <h3>직접 더 갚기</h3>
          <p>마감 때 순이익의 10%를 갚아요. 적자일 땐 쉬고, 상금은 지갑에 남아요.</p>
          <small>
            {shop.total
              ? "재료비와 외상을 남기고 " + won(Math.min(left, limit)) + "까지 갚을 수 있어요."
              : "첫 판매를 마친 다음부터 직접 갚을 수 있어요."}
          </small>
          <div className={css.actions}>
            {steps.map((n) => (
              <button
                key={n}
                data-repay={n}
                disabled={!shop.total || n > limit}
                onClick={() => {
                  const p = repay(shop, n, invoice);
                  if (p === shop) return;
                  update(p);
                  setNote(won(n) + "을 더 갚았어요.");
                }}
              >
                {won(n)} 갚기
              </button>
            ))}
          </div>
          <h3>가맹점 {partners(shop)}곳</h3>
          <p>
            본점까지 키우면 동료들과 가맹점을 열 수 있어요. 마감 때마다 가맹점 한 달치 이익에서 절반을 모아
            빚부터 갚아요.
          </p>
          {next ? (
            <>
              <small>
                {next.name} · 본점과 누적 판매 {next.sales}마리 필요 (현재 {shop.total}마리)
              </small>
              <button
                data-expand-network
                disabled={!canGrow}
                onClick={() => {
                  const p = expandNetwork(shop, invoice);
                  if (p === shop) return;
                  update(p);
                  setNote(next.name + " 계약 완료 · 총 " + next.shops + "곳");
                }}
              >
                {next.shops}곳으로 확대 · {won(next.cost)}
              </button>
            </>
          ) : (
            <b>전국 가맹점 계약 완료</b>
          )}
          <details>
            <summary>가맹점 상환액은 어떻게 정하나요?</summary>
            <p>
              게임 속 하루 영업을 가맹점 한 달의 기준으로 삼아요. 오늘 순이익과 판매액에서 쓴 재료비와
              자리·봉투 값을 뺀 금액 중 작은 쪽이 기준이에요. 하루 한 곳당 최대 2만 원까지 인정해요. 그 금액의
              절반에 30일과 가맹점 수를 곱해 남은 빚까지만 갚아요. 적자일 때는 보내지 않아요.
            </p>
          </details>
        </>
      )}
      <p role="status">{note}</p>
      <button onClick={close}>장사 준비로</button>
    </article>
  );
}
