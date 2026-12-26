"use client";

import { useEffect, useRef, useState } from "react";
import { watchGuide } from "./guide";
import type Phaser from "phaser";

export type StageProps = {
  id: string;
  width: number;
  height: number;
  label: string;
  create: (scene: Phaser.Scene, engine: typeof Phaser) => void | ((time: number, delta: number) => void);
};

// One canvas per mounted game. React owns the surrounding UI, the scene owns pointer and keyboard input.
// The caller keeps the simulation in a ref. Repainting a HUD must never restart a round.
export default function PhaserStage({ id, width, height, label, create }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const build = useRef(create);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    build.current = create;
  }, [create]);
  useEffect(() => {
    const parent = host.current!;
    const canvas = document.createElement("canvas");
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application");
    canvas.setAttribute("aria-label", label);
    canvas.style.cssText = "display:block;touch-action:none;outline-offset:-4px";
    const focus = () => {
      if (game?.isBooted) game.scale.updateBounds();
      if (document.activeElement !== canvas) canvas.focus({ preventScroll: true });
    };
    canvas.addEventListener("pointerdown", focus, true);
    let disposed = false;
    let game: Phaser.Game | undefined;
    let observer: ResizeObserver | undefined;
    let stopGuide: (() => void) | undefined;
    setState("loading");
    const problem = (err: unknown) => {
      if (!disposed) {
        console.error("Game scene failed", id, err);
        setState("error");
      }
    };
    import("phaser")
      .then((module) => {
        if (disposed) return;
        const P = module.default ?? module;
        class Board extends P.Scene {
          runFrame: ReturnType<StageProps["create"]> = undefined;
          activeTime = 0;
          create() {
            if (disposed) return;
            try {
              this.runFrame = build.current(this, P);
              stopGuide = watchGuide(this.game);
              setState("ready");
            } catch (err) {
              problem(err);
            }
          }
          update(_time: number, delta: number) {
            if (disposed || document.hidden || !this.runFrame) return;
            // A background tab or a device rotation cannot consume a player's whole turn.
            const dt = Math.max(0, Math.min(80, delta));
            this.activeTime += dt;
            try {
              this.runFrame(this.activeTime, dt);
            } catch (err) {
              this.runFrame = undefined;
              problem(err);
            }
          }
        }
        game = new P.Game({
          parent,
          canvas,
          width,
          height,
          type: P.CANVAS,
          scene: Board,
          scale: { mode: P.Scale.FIT, autoCenter: P.Scale.CENTER_BOTH },
          input: { keyboard: { target: canvas }, activePointers: 2 },
          banner: false,
          backgroundColor: "#19243a",
          audio: { noAudio: true },
          fps: { target: 60 },
          autoFocus: false,
          disableContextMenu: true,
        });
        observer = new ResizeObserver(() => {
          if (!disposed && game?.isBooted) game.scale.refresh();
        });
        observer.observe(parent);
      })
      .catch(problem);
    return () => {
      disposed = true;
      observer?.disconnect();
      stopGuide?.();
      canvas.removeEventListener("pointerdown", focus, true);
      game?.destroy(true);
      canvas.remove();
    };
  }, [id, width, height, attempt]);
  useEffect(() => {
    host.current?.querySelector("canvas")?.setAttribute("aria-label", label);
  }, [label, state]);
  return (
    <div
      data-stage={id}
      data-ready={state === "ready"}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: width + "/" + height,
        overflow: "hidden",
        touchAction: "none",
        isolation: "isolate",
      }}
    >
      <div ref={host} style={{ position: "absolute", inset: 0 }} />
      {state !== "ready" && (
        <div
          role="status"
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            color: "#fff",
            background: "#19243a",
            fontSize: 14,
          }}
        >
          {state === "error" ? (
            <button type="button" onClick={() => retry((x) => x + 1)}>
              장면 다시 열기
            </button>
          ) : (
            "무대 준비 중…"
          )}
        </div>
      )}
    </div>
  );
}
