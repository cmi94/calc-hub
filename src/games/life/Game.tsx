"use client";

import { useState } from "react";
import { useStory, type StoryEvents } from "../love/useStory";
import {
  ages,
  chooseLife,
  destinations,
  finale,
  lifeState,
  nextStop,
  passengerQuote,
  readLife,
  resources,
  storyGoals,
  workName,
} from "./journey";
import { Station } from "./Station";
import s from "./Game.module.css";

function storyHint(reason: string) {
  if (reason.includes("활력")) return "먼저 쉴 시간을 내 보세요";
  if (reason.includes("또는")) return "이웃을 늘리거나 잔칫돈을 모으세요";
  if (reason.includes("인연")) return "솜씨를 쌓고 이웃과 어울려 보세요";
  if (reason.includes("재주") && reason.includes("여윳돈")) return "솜씨를 쌓고 개업 자금을 모으세요";
  if (reason.includes("여윳돈")) return "일을 맡아 여윳돈을 모으세요";
  if (reason.includes("재주")) return "앞선 역에서 재주를 쌓으세요";
  return reason;
}

function Effects({ values }: { values: number[] }) {
  return (
    <span className={s.effects}>
      {values.map((n, i) =>
        n ? (
          <span key={i} data-cost={n < 0}>
            {resources[i]} {n > 0 ? "+" : ""}
            {n}
          </span>
        ) : null,
      )}
    </span>
  );
}

export default function Game(events: StoryEvents) {
  const { save, frame, ready, temporary, select, write } = useStory(
    "dagyesan.life.v1",
    readLife,
    chooseLife,
    (item) => finale(lifeState(item))?.score ?? null,
    events,
  );
  const [confirm, setConfirm] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const state = lifeState(save);
  const step = save.history.length;
  const station = nextStop(state);
  const end = finale(state);
  const last = state.log.at(-1);
  const again = (alternate: boolean) => {
    setConfirm(false);
    setMessage(null);
    write({ ...save, history: [], seed: alternate ? (save.seed + 1) % 3 : save.seed });
  };
  return (
    <section data-game="life" ref={frame} className={s.game} aria-label="인생 급행열차">
      <div className={s.sign}>
        <h2>인생 급행열차</h2>
        <button type="button" data-story-mode aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>
          {quiet ? "점수 보기" : "점수 숨기기"}
        </button>
        <span>{end ? "종착역" : `${step + 1} / ${ages.length} 정거장`}</span>
      </div>
      <div className={s.body}>
        <div className={s.scene}>
          <Station state={state} place={station.place} />
          <div className={s.route} aria-label="지나온 나이">
            {ages.map((age, i) => (
              <span key={age} data-state={i < step ? "past" : i === step ? "now" : "later"}>
                {(i === step || i === 0 || i === 12) && <small>{age}세</small>}
              </span>
            ))}
          </div>
          {!quiet && (
            <div className={s.stats}>
              {state.stats.map((v, i) => (
                <div key={i}>
                  <span>{resources[i]}</span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          )}
          <div className={s.people}>
            <b>{workName(state)}</b>
            {state.people.length > 0 && (
              <button
                type="button"
                data-companion
                onClick={() => {
                  const i = message ? state.people.indexOf(message) : state.people.length;
                  setMessage(i > 0 ? state.people[i - 1] : null);
                }}
              >
                {message
                  ? state.people.indexOf(message) > 0
                    ? "다른 동행의 말"
                    : "안부 닫기"
                  : "동행과 대화하기"}
              </button>
            )}
            {state.owned && <span>가게 보유</span>}
            {state.mentor && <span>멘토</span>}
          </div>
          {message && (
            <p key={message} className={s.quote}>
              <b>{message}</b> “{passengerQuote(state, message)}”
            </p>
          )}
          {last && (
            <div className={s.last} key={step}>
              <b>
                {last.age}세에 {last.name}
              </b>
              <p>{last.detail}</p>
              {last.meeting && <small>새 인연 · {last.meeting}</small>}
            </div>
          )}
        </div>
        <div className={s.page} aria-live="polite">
          {end ? (
            <div data-ending={end.id} className={s.ending}>
              <small>
                {end.town}에서 출발한 {workName(state)}의 이야기
              </small>
              <h3>{end.name}</h3>
              <div className={s.letter}>
                <b>「{end.title}」</b>
                <p>{end.line}</p>
                <small>여든 살의 내가, 여덟 살의 나에게</small>
              </div>
              {!quiet && (
                <>
                  <p>
                    완주 점수 {end.score}점 · 최고 {save.best}점
                  </p>
                  <p className={s.tip}>
                    여윳돈·재주·인연·활력은 각각 15점까지, 동행 1명당 3점, 특별 행동 1회당 4점으로 총
                    100점까지 받아요.
                  </p>
                </>
              )}
              <button type="button" data-replay className={s.go} onClick={() => again(true)}>
                다른 사건으로 새 인생 시작
              </button>
              <button type="button" className={s.retry} onClick={() => again(false)}>
                같은 사건에서 다시 선택하기
              </button>
            </div>
          ) : (
            <>
              <h3>
                {ages[step]}세 · {station.place}
              </h3>
              <p key={step}>{station.event}</p>
              <div className={s.goal}>{quiet ? storyGoals[step] : station.goal}</div>
              <div className={s.choices}>
                {station.actions.map((a, i) => (
                  <button
                    key={i}
                    data-choice={i}
                    data-unlocked={a.gate && !a.locked ? "true" : undefined}
                    disabled={!ready || !!a.locked}
                    type="button"
                    onClick={() => {
                      setConfirm(false);
                      setMessage(null);
                      select(i);
                    }}
                  >
                    <span className={s.title}>
                      {a.gate && !a.locked && <small>해금</small>}
                      {a.name}
                    </span>
                    {a.locked ? (
                      <span className={s.lock}>잠김 · {quiet ? storyHint(a.locked) : a.locked}</span>
                    ) : (
                      !quiet && <Effects values={a.change} />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <details className={s.journal} key={step}>
        <summary>
          내 차표첩 · 결말 {save.album.length}/{destinations.length} · {save.runs}회 완주
        </summary>
        {state.people.length > 0 && <p>동행 · {state.people.join(", ")}</p>}
        {state.log.map((a) => (
          <div key={a.age}>
            <b>
              {a.age}세 · {a.name}
            </b>
            <p>{a.detail}</p>
            {!quiet && <Effects values={a.change} />}
          </div>
        ))}
        <h4>종착역 모으기</h4>
        {destinations.map((d, i) => (
          <p key={d.name}>{save.album.includes(i) ? "✓ " + d.name : "◇ " + d.hint}</p>
        ))}
      </details>
      <div className={s.foot}>
        <p>{temporary ? "이 화면에서만 유지" : "기기에 자동 저장"} · 가상 인물과 게임 재화</p>
        {!end &&
          step > 0 &&
          (confirm ? (
            <div>
              이번 여행을 지울까요? 모은 결말은 남아요.
              <button type="button" onClick={() => again(false)}>
                처음으로
              </button>
              <button type="button" onClick={() => setConfirm(false)}>
                계속하기
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)}>
              다시 시작
            </button>
          ))}
      </div>
    </section>
  );
}
