"use client";

import { useState, useRef } from "react";
import { Camera, Check, Moon, Star, Sun, ChevronDown, RotateCcw } from "lucide-react";
import { Film, CastSheet } from "./Film";
import PhaserStage from "../PhaserStage";
import { RoundCard } from "../RoundCard";
import { TurnBar } from "../TurnBar";
import { Prepare, Result } from "./RoundPanel";
import { cameraEvent } from "./events";
import { editing, montage, playback, response, recipient } from "./montage";
import { filmScene } from "./filmScene";
import { cameraHint, canReply, setLight, tones, type Capture } from "./camera";
import {
  backOfKeepsake,
  cast,
  chooseLove,
  days,
  endings,
  guestNames,
  lastChoices,
  loveGoals,
  loveState,
  quietGoals,
  readLove,
  turnCount,
} from "./story";
import { useStory, revealChoice, type StoryEvents } from "./useStory";
import s from "./Game.module.css";

export default function Game(events: StoryEvents) {
  const { frame, save, ready, temporary, select, write, begin, round, prepare, update, preview, close } =
    useStory(
      "dagyesan.love.v1",
      readLove,
      chooseLove,
      (item) => loveState(item.history).ending?.score ?? null,
      events,
    );
  const {
    turn,
    route,
    partner,
    current,
    previous,
    spark,
    trust,
    trustChange,
    keepsake,
    remembered,
    ending,
    crew,
    memories,
  } = loveState(save.history);
  const [confirm, setConfirm] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const script = useRef<HTMLDivElement>(null);
  const capture: Capture = round?.photo ?? {
    phase: [2, 4, 6, 7].includes(turn) ? "prop" : "eyes",
    candidate: -1,
    stamp: 0,
    miss: false,
  };
  const [take, retake] = useState(0);
  const prints = save.prints ?? [];
  const cut = round?.cut ?? 0;
  const cutting = editing(turn) && capture.phase === "done";
  const waiting = cutting && !cut;
  const lastCut = save.cuts?.[turn - 1] ?? 0;
  const audience = new Set((save.cuts ?? []).filter(Boolean).map(recipient));
  const gold = prints.filter((n) => n >= 4).length;
  const mission = 4 + (Math.max(0, save.runs - Number(!!ending)) % 3);
  const printed = prints.filter((n) => n % 4 >= 2);
  const currentGold = gold + Number(capture.phase === "done" && capture.stamp >= 4);
  const warm = printed.filter((n) => n % 4 === 2).length;
  const restart = () => {
    update({ photo: undefined, cut: 0 });
    retake((n) => n + 1);
  };
  const person = cast[turn ? route : Math.max(0, capture.candidate)];
  const incident = ending ? undefined : cameraEvent(save.history, save.runs);
  const card = round?.revealed ? incident : undefined;
  const light = setLight(save.history, save.runs, round?.kit);
  const outcome = preview && loveState(preview.history);
  const stage = !round ? "prep" : preview ? "close" : "play";
  const shot = capture.phase === "print" || capture.phase === "done";
  const hint = cameraHint(turn, capture, person.name);
  const place = ending
    ? "다음 계절"
    : turn === 0
      ? "항구의 여름극장"
      : turn === 7
        ? "마지막 상영"
        : (current?.place ?? "");
  const canHelp = current?.replies.length === 4;
  const previousChoice =
    previous &&
    (previous.trust < 0 ? "조금 멀어진 마음" : previous.spark >= 2 ? "두근거린 순간" : "서로를 알아간 순간");
  const worried = ending ? ending.id % endings.length === 4 : turn === 4 || (previous?.trust ?? 0) < 0;
  const nextGoal =
    turn === 4 && !keepsake
      ? "상영을 마치면 첫 만남을 다시 떠올릴 수 있어요."
      : (quiet ? quietGoals : loveGoals)[turn]?.replace("{동료}", guestNames[route]);
  const replay = () => {
    setConfirm(false);
    retake((n) => n + 1);
    write({ ...save, history: [], prints: [], cuts: [] });
  };
  const options =
    turn === 0
      ? cast.map((p) => p.name + " · " + p.role)
      : current
        ? current.replies.map((r) => r.label)
        : lastChoices;
  const lateCue =
    save.history[6] === 3
      ? ["도장 찍힌 표를 만지작거리며 ", "도하의 ‘수신 완료’를 떠올리며 ", "종이비행기를 무릎에 올려 두고 "][
          route
        ]
      : "빈 관객석에 앉아 ";

  return (
    <section ref={frame} data-game="love" className={s.game} aria-label="연애 시뮬레이션 영사실의 여름">
      <div className={s.ribbon}>
        <h2>
          {ending
            ? "영화제 폐막"
            : stage !== "play"
              ? days[turn] + (stage === "prep" ? " · 촬영 준비" : " · 촬영 마감")
              : days[turn] +
                " · " +
                (waiting
                  ? "편집"
                  : capture.phase === "done"
                    ? "대화"
                    : capture.phase === "print"
                      ? "인화"
                      : "촬영")}
        </h2>
        <button type="button" data-story-mode aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>
          {quiet ? "점수 보기" : "점수 숨기기"}
        </button>
        <span>{ending ? "상영 종료" : `장면 ${turn + 1} / ${turnCount}`}</span>
      </div>
      {!ending && <TurnBar step={stage} round={turn + 1} environment={light.environment} />}
      {!ending && !round ? (
        <Prepare
          title={place + " · 오늘의 촬영"}
          prepare={prepare}
          ready={ready}
          options={[
            ["표준 구도로 촬영", "눈을 정확히 맞추면 짧게 눌러도 찍혀요."],
            ["넓은 구도로 촬영", "초점 원이 넓어져요. 대신 조금 더 길게 눌러요."],
          ]}
        >
          <p>
            {turn
              ? partner.name +
                "의 " +
                (capture.phase === "prop" ? "소품을 먼저 찍고 얼굴을 담아요." : "표정을 담아요.")
              : "극장이 문을 닫기 전에 마지막 영화제를 준비해요. 세 사람 중 한 사람과 여덟 장면을 남겨요."}
          </p>
          <p>
            선명한 사진 {gold}장 · 목표 {mission}장. 촬영 화면을 한 번 눌러 빛부터 확인해요.
          </p>
        </Prepare>
      ) : round && outcome ? (
        <Result title={place + " · 필름 기록"} ready={ready} last={turn === turnCount - 1} close={close}>
          <p>
            <b>
              {tones[capture.stamp % 4]} 필름 · {capture.stamp >= 4 ? "선명한 한 컷" : "흔들린 한 컷"}
            </b>{" "}
            · 선명 {currentGold}장 · 목표 {mission}장
          </p>
          {incident && <p>{capture.effect ? incident.used : incident.candid}</p>}
          {!!cut && <p>{playback(turn, route, cut)}</p>}
          <p>
            <b>{options[round.choice!]}</b>
          </p>
          <p>{outcome.ending?.note ?? outcome.previous?.response ?? outcome.partner.line}</p>
          {!quiet && (
            <p>
              설렘 {spark} → {outcome.spark} · 신뢰 {trust} → {outcome.trust}
            </p>
          )}
        </Result>
      ) : (
        <div className={s.layout}>
          <div className={s.left}>
            {!ending && (
              <div className={s.task}>
                <span>
                  {currentGold >= mission ? "★ 한마디 해금" : "★ 선명 " + currentGold + "/" + mission}
                </span>
                <ol className={s.negatives} aria-label="지금까지 찍은 필름">
                  {days.map((day, i) => {
                    const active = i === turn;
                    const stamp = active && capture.phase === "done" ? capture.stamp : prints[i];
                    const tone = stamp ? stamp % 4 : 0;
                    const Icon = tone === 3 ? Moon : tone === 2 ? Sun : stamp >= 4 ? Star : Check;
                    const recorded = i < turn || (active && capture.phase === "done");
                    return (
                      <li
                        key={day}
                        aria-current={active ? "step" : undefined}
                        aria-label={
                          day +
                          " · " +
                          (recorded
                            ? (stamp >= 4 ? "선명한 " : "") + tones[tone]
                            : active
                              ? "촬영 중"
                              : "예정")
                        }
                        data-tone={recorded ? tone : undefined}
                      >
                        {recorded ? (
                          <Icon size={14} aria-hidden />
                        ) : active ? (
                          <Camera size={15} aria-hidden />
                        ) : (
                          i + 1
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
            <div className={s.art}>
              <div hidden={!ending}>
                <Film
                  route={route}
                  turn={turn}
                  smile={!!ending || (previous?.spark ?? 0) >= 2}
                  worried={worried}
                  crew={crew}
                  place={place}
                  background={!ending}
                />
                <CastSheet />
              </div>
              {ready &&
                !ending &&
                (cutting ? (
                  <PhaserStage
                    key={"edit" + turn}
                    id="love-cut"
                    width={480}
                    height={300}
                    label="아래 세 컷 중 두 컷을 필름에 올려요. 번호 1~3으로도 고를 수 있어요."
                    create={montage(turn, route, (value) => update({ cut: value }))}
                  />
                ) : (
                  <PhaserStage
                    key={turn + "-" + take}
                    id="love"
                    width={480}
                    height={300}
                    label={
                      "영화제 카메라. 화살표로 조준하고 스페이스를 눌러 촬영. 인화는 좌우 화살표." +
                      (incident ? " 처음엔 화면이나 스페이스로 빛 확인. 그 뒤 F 키로 현장 도구 사용." : "")
                    }
                    create={filmScene({
                      turn,
                      route,
                      wide: save.runs > 0,
                      crew,
                      begin,
                      report: (value) => update({ photo: value }),
                      event: incident,
                      initial: round?.photo,
                      revealed: !!round?.revealed,
                      light,
                    })}
                  />
                ))}
              <div className={s.stamp} hidden={cutting}>
                {place}
                {!ending && save.runs > 0 && " · 광각"}
              </div>
            </div>
            {!ending && (
              <div
                data-phase={capture.phase}
                data-candidate={capture.candidate}
                className={s.director}
                aria-live="polite"
              >
                <span data-edit={cutting ? cut : undefined}>
                  {waiting
                    ? audience.size
                      ? "끝 컷 선택 · 1 소장본 / 2 극장 기록 / 3 초대장"
                      : "두 컷을 끌거나 숫자키로 골라요. 끝 컷은 1 소장본 · 2 극장 기록 · 3 초대장."
                    : cut
                      ? playback(turn, route, cut)
                      : !card
                        ? "화면을 한 번 누르거나 스페이스로 촬영할 곳의 빛을 살펴요."
                        : hint}
                </span>
                {capture.phase === "done" && (
                  <div className={s.tools}>
                    <button data-reshoot type="button" onClick={restart}>
                      <RotateCcw size={15} aria-hidden />
                      다시 찍기
                    </button>
                    {!waiting && (
                      <button data-script type="button" onClick={() => revealChoice(script.current)}>
                        {turn === 0 ? "첫 대화 보기" : "대답 고르기"}
                        <ChevronDown size={16} aria-hidden />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            <div className={s.info}>
              {card && <RoundCard event={card} when={days[turn] + " · 영화제 기록 촬영 중"} />}
              {card && (
                <p
                  className={s.event}
                  data-event-response={
                    shot ? (capture.effect ? "used" : "candid") : (capture.effect ?? "ready")
                  }
                  aria-live="polite"
                >
                  {shot
                    ? capture.effect
                      ? card.used
                      : card.candid
                    : capture.effect
                      ? "✓ " +
                        card.tool +
                        " 사용 중 · " +
                        (capture.phase === "prop" ? "소품부터 찍어요." : "이제 눈을 맞춰요.")
                      : "촬영 전에 아래 손잡이를 밀거나 F 키로 " + card.tool + " 사용"}
                </p>
              )}
              {turn > 0 ? (
                <div className={s.stats}>
                  {!quiet && (
                    <>
                      <div>
                        <span>설렘</span>
                        <b>{spark}</b>
                        {previous && previous.spark > 0 && <small>+{previous.spark}</small>}
                      </div>
                      <div>
                        <span>신뢰</span>
                        <b>{trust}</b>
                        {trustChange !== 0 && (
                          <small>
                            {trustChange > 0 && "+"}
                            {trustChange}
                          </small>
                        )}
                      </div>
                    </>
                  )}
                  {quiet && (
                    <span>
                      {partner.name} · {partner.role}
                    </span>
                  )}
                  {crew && turn === 4 && <span>{guestNames[route]} 합류</span>}
                  {save.history[4] === 3 && <span>상영 지원 · {guestNames[route]}</span>}
                </div>
              ) : (
                <div className={s.premise}>같은 극장, 세 사람의 여름 · 결말 15가지</div>
              )}
              {!!lastCut && !ending && (
                <p className={s.cut}>
                  {response(route, lastCut)}{" "}
                  {audience.size === 3
                    ? "세 가지 판본을 모두 완성했어요."
                    : "폐막 뒤 한 장면 더 · 남은 판본 " +
                      ["소장본", "극장 기록", "초대장"].filter((_, i) => !audience.has(i)).join("·")}
                </p>
              )}
              {previous && !ending && (
                <p key={turn} className={s.reply}>
                  <b>{previousChoice}</b> {previous.response}
                </p>
              )}
              {keepsake && (
                <details className={s.token} key={"memory" + turn}>
                  <summary>
                    {remembered ? "★ " : ""}
                    {partner.keepsake} · 숨은 쪽지
                  </summary>
                  <p>{backOfKeepsake[route][remembered ? 1 : 0]}</p>
                </details>
              )}
            </div>
          </div>
          <div ref={script} className={s.script} aria-live="polite">
            {ending ? (
              <div data-ending={ending.id} className={s.ending}>
                <span>
                  {partner.name}
                  {route === 1 ? "와" : "과"}의 여름 · {save.album.length} / {endings.length * cast.length}{" "}
                  수집
                </span>
                <h3>{ending.title}</h3>
                {ending.note && <strong>{ending.note}</strong>}
                <p>{ending.story}</p>
                {!!audience.size && (
                  <div className={s.cut}>
                    <b>내가 편집한 여름</b>
                    {save.cuts?.map((v, i) => (v ? <p key={i}>{playback(i, route, v)}</p> : null))}
                    {audience.size === 3
                      ? "영사기가 멎자 스크린 뒤에서 아이들이 박수를 쳤다. 마지막 줄의 관객이 내년에 또 보자고 했다. 극장 문에 ‘여름에 다시 만나요’라는 쪽지가 붙었다."
                      : audience.has(1)
                        ? "극장 자료실 첫 칸에 우리의 영화가 꽂혔다."
                        : "극장 불이 꺼진 뒤에도 우리 서랍에 그날의 영화가 남았다."}
                  </div>
                )}
                {printed.length > 0 && (
                  <p className={s.cut}>
                    {warm >= 2
                      ? "극장 유리문에 건 사진에 늦은 오후의 햇살이 들었다."
                      : "달빛처럼 푸른 사진을 상영관 스크린에 비췄다."}{" "}
                    {gold >= mission
                      ? [
                          "윤슬이 내 눈에도 별 모양 반사판이 보인다며 웃었다.",
                          "도하는 사진 너머로 웃음소리가 들린다고 했다.",
                          "가온은 여백마다 그날의 대사를 채워 주었다.",
                        ][route]
                      : "흔들린 장면까지 우리 영화에 담겼다."}
                  </p>
                )}
                {!quiet && (
                  <div className={s.summary}>
                    둘의 호흡 {ending.score}점 · 최고 {save.best}점
                  </div>
                )}
                {printed.length === 3 && warm > 0 && warm < 3 && (
                  <p className={s.cut}>
                    낮과 밤을 모두 담은 필름이 돌아간다.{" "}
                    {
                      [
                        "윤슬이 유리창에 비친 내 모습도 오려 붙였다.",
                        "도하가 낮에 딴 웃음소리 위에 밤 파도를 얹었다.",
                        "가온이 마지막 자막에 ‘두 번의 여름’이라고 썼다.",
                      ][route]
                    }
                  </p>
                )}
                <p className={s.cut}>
                  {gold >= mission ? "선명한 필름 임무 성공!" : "초점 임무는 아쉽게 놓쳤어요."} 다음 영화제엔
                  광각 렌즈를 가져가요. 눈을 맞출 수 있는 범위가 넓어져요. 새 목표는 선명한 사진{" "}
                  {4 + (save.runs % 3)}
                  장입니다.
                </p>
                <button type="button" data-replay onClick={replay} className={s.replay}>
                  첫날로 돌아가 동료 다시 고르기
                </button>
              </div>
            ) : (
              <>
                <div className={s.cue} key={turn}>
                  {turn === 0 ? (
                    <>
                      <h3>첫 사진에 누구를 담을까요?</h3>
                      <p>
                        극장이 문을 닫기까지 두 달. 스물일곱의 여름, 마지막 영화제에 쓸 내 명찰 옆으로 세 장이
                        더 놓였다.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        {current?.cue ??
                          lateCue + "마지막 필름이 돌아가는 소리를 들었다. 이제 내 마음을 전할 시간이다."}
                      </p>
                      <span>{partner.name}</span>
                      <h3>
                        “
                        {current?.line ??
                          (remembered
                            ? "우리의 첫날을 그렇게 잘 기억해 줘서 고마워요. 내일은요?"
                            : "영화제가 끝나도 우리 계속 만날 수 있을까요?")}
                        ”
                      </h3>
                    </>
                  )}
                </div>
                <div className={s.goal}>
                  {canHelp && <b>새 선택 열림 · </b>}
                  {capture.phase === "print"
                    ? "낮과 밤의 빛을 모두 담으면 마지막에 보너스 장면이 나와요."
                    : turn === 0
                      ? "마지막 상영까지 선명한 사진 " + mission + "장을 남겨요. 둘만의 한마디가 열려요."
                      : nextGoal}
                </div>
                {capture.phase === "done" && !cutting && turn > 0 && (
                  <p className={s.cut}>
                    {capture.stamp % 4 === 2
                      ? "“빛이 꼭 귤 색깔이네요. 이대로 간직해요.”"
                      : capture.stamp % 4 === 3
                        ? "“파란 밤에 둘만 남겨진 것 같아요.”"
                        : capture.stamp >= 4
                          ? [
                              "“렌즈 뒤에서 웃는 거 다 보여요.”",
                              "“셔터 소리도 녹음했어요. 들어 볼래요?”",
                              "“이 사진이 우리 책의 첫 장이겠네요.”",
                            ][route]
                          : "“조금 흔들려도 좋아요. 딱 오늘 같아서.”"}
                  </p>
                )}
                <div className={s.options}>
                  {options.map((label, i) => (
                    <button
                      type="button"
                      key={i}
                      data-choice={i}
                      data-unlocked={canHelp && i === 3 ? "true" : undefined}
                      disabled={!ready || waiting || !canReply(capture, turn, i)}
                      onClick={() => {
                        setConfirm(false);
                        if (waiting || !canReply(capture, turn, i)) return;
                        select(i, capture.stamp + 8 * cut);
                      }}
                    >
                      <b>{i === 3 && canHelp ? "★" : i + 1}</b>
                      <span>
                        {label}
                        {turn === 0 && <small>{cast[i].line}</small>}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
      <details className={s.book} key={save.runs + "-" + turn}>
        <summary>
          필름첩 · 결말 {save.album.length}/15 · {save.runs}회 완주
        </summary>
        <p className={s.help}>
          눈높이에 원이 차도록 꾹 눌러요. 키보드로는 화면을 선택한 뒤 방향키로 조준하고 스페이스를 길게
          눌러요. 소품이 빛나면 먼저 찍어요. 인화는 한쪽 끝부터 반대쪽까지 밀거나 좌우 방향키를 사용하세요.
          선명한 사진 {mission}장을 모으면 마지막에 상대가 특별한 한마디를 남겨요.
        </p>
        {prints.length > 0 && (
          <div className={s.frames}>
            {prints.map((n, i) => (
              <div key={i} data-tone={n % 4}>
                <b>{days[i]}</b>
                {n >= 4 ? "★ " : ""}
                {tones[n % 4]}
              </div>
            ))}
          </div>
        )}
        {memories.length > 0 && (
          <ol>
            {memories.map((r, i) => (
              <li key={i}>
                <b>
                  {days[i + 1]}　{r.label}
                </b>
                <p>{r.response}</p>
              </li>
            ))}
          </ol>
        )}
        {cast.map((p, i) => (
          <div key={p.name} className={s.collection}>
            <b>{p.name}</b>
            {endings.map((e, j) => (
              <p key={e.title}>
                {save.album.includes(i * endings.length + j) ? "✓ " + e.title : "◇ " + e.clue}
              </p>
            ))}
          </div>
        ))}
      </details>
      <div className={s.footer}>
        <span>{temporary ? "현재 화면에서만 유지" : "이 기기에 자동 저장"} · 가상 이야기</span>
        {turn > 0 &&
          !ending &&
          !preview &&
          (confirm ? (
            <div>
              이 이야기를 지울까요? 모은 결말은 남아요.
              <button type="button" onClick={replay}>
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
