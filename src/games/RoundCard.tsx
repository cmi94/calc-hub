import { Tickets } from "lucide-react";
import styles from "./round.module.css";

export type RoundEvent = { id: string; title: string; story: string; rule: string };

export function RoundCard({ event, when }: { event: RoundEvent; when: string }) {
  return (
    <aside key={event.id} data-round-event={event.id} aria-label={when + " 사건"} className={styles.card}>
      <div className={styles.head}>
        <Tickets size={16} aria-hidden />
        <span>{when}</span>
        <b>{event.title}</b>
      </div>
      <div className={styles.story}>{event.story}</div>
      <div className={styles.rule}>{event.rule}</div>
    </aside>
  );
}
