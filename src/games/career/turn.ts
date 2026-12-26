// Keep the operation, preview and confirmation as individual replayable actions.
export const prepare = 500;
export const dispatch = 502;
export const confirm = 503;
export const pickUp = 510;
export const review = 600;

export type Turn = {
  plan: 0 | 1;
  started: boolean;
  held?: number;
  pending?: number;
};

export function phase(turn: Turn | undefined, inProgress: boolean) {
  if (turn?.pending !== undefined) return "close";
  // A partially played save from before the three screens opens on its board.
  return turn || inProgress ? "play" : "prep";
}
