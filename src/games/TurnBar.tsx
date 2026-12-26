import { Radio } from "lucide-react";
import css from "./turn.module.css";

const steps = [
  ["prep", "준비"],
  ["play", "운영"],
  ["close", "마감"],
] as const;
export function TurnBar({
  step,
  round,
  environment,
}: {
  step: (typeof steps)[number][0];
  round: number;
  environment: string;
}) {
  return (
    <div data-turn={step} data-round={round} className={css.wrap}>
      <div className={css.strip} role="group" aria-label={round + "라운드 진행 순서"}>
        <b>{round}R</b>
        {steps.map(([id, label], i) => (
          <span key={id} aria-current={step === id ? "step" : undefined}>
            <i>{i + 1}</i>
            {label}
          </span>
        ))}
      </div>
      {step === "prep" && (
        <div className={css.brief} data-environment>
          <b>
            <Radio aria-hidden size={16} />
            게임마스터
          </b>
          <span>{environment}</span>
        </div>
      )}
    </div>
  );
}
export default TurnBar;
