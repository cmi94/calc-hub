"use client";
import { useLayoutEffect, useRef } from "react";
import { Check, ChevronDown, Star, type LucideIcon } from "lucide-react";
import styles from "./shift.module.css";

type Task = readonly [string, LucideIcon];
type ShiftProps = {
  tasks: readonly Task[];
  current: number;
  log: { stamp?: boolean; quest?: string }[];
  days: number;
  round: number;
  earned: number;
  bonus: string;
  mission: string;
};

export function ShiftRoute({ tasks, current, log, days, round, earned, bonus, mission }: ShiftProps) {
  const route = useRef<HTMLOListElement>(null);
  const finished = current === tasks.length - 1;
  const count = log.reduce((n, entry) => n + Number(!!entry.stamp), 0);
  const last = log.at(-1);
  const total = earned + count;
  const step = round + "-" + log.length + "-" + current;
  const previous = useRef(step);
  useLayoutEffect(() => {
    const bar = route.current;
    if (previous.current === step || !bar) return;
    previous.current = step;
    // Return to the next action only when it would be above the visible playing area.
    const game = bar.closest<HTMLElement>("[data-game]");
    if (!game) return;
    const top = innerWidth >= 1024 ? 60 : 0;
    if (game.getBoundingClientRect().top < top - 2)
      game.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step]);
  return (
    <>
      <ol ref={route} className={styles.track} aria-label="오늘의 순서" data-route-step={current}>
        {tasks.map(([name, Icon], i) => (
          <li
            key={name}
            data-state={i < current ? "past" : i === current ? "here" : "next"}
            aria-current={current === i ? "step" : undefined}
          >
            {i < current ? <Check size={15} aria-label="완료" /> : <Icon size={15} aria-hidden />}
            {name}
          </li>
        ))}
      </ol>
      <details key={step} className={styles.mission} data-stamps={total} data-round={round}>
        <summary>
          <Star aria-hidden size={15} fill={finished && !last?.stamp ? "none" : "currentColor"} />
          <b>
            {finished
              ? last?.quest
                ? (last.stamp ? "성공 · " : "미달 · ") + last.quest
                : "오늘은 쉬어 가요"
              : mission}
          </b>
          <span>별 {total}개</span>
          <ChevronDown aria-hidden size={16} />
        </summary>
        <div>
          <p>
            {round}회차 · 이번 판 별 {count}개 · {days - log.length}일 남음
          </p>
          <ol aria-label="하루별 별 기록">
            {Array.from({ length: days }, (_, i) => (
              <li
                key={i}
                data-state={
                  log[i]?.stamp ? "won" : log[i] ? "past" : !finished && i === log.length ? "today" : "next"
                }
                aria-label={
                  i +
                  1 +
                  "일 " +
                  (log[i]?.stamp
                    ? "성공"
                    : log[i]?.quest
                      ? "미달"
                      : log[i]
                        ? "휴식"
                        : !finished && i === log.length
                          ? "오늘"
                          : "예정")
                }
              >
                {log[i]?.stamp ? "★" : log[i] ? "–" : i + 1}
              </li>
            ))}
          </ol>
          <p>
            {earned >= 5
              ? bonus + " 적용 중"
              : total >= 5
                ? "다음 판부터 " + bonus + " 해금!"
                : "별 " + (5 - total) + "개 더 모으면 다음 판부터 " + bonus}
          </p>
        </div>
      </details>
    </>
  );
}
