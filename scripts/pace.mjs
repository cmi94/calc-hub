// Browser-driver only. No waits, storage or tracking are added to the production site.
// Rates describe a repeatable scenario, not observations of human reading or reaction times.
import { performance } from "node:perf_hooks";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";

const now = () => performance.now();
const sec = (ms) => Math.round(ms) / 1000;
const speed = Number(process.env.PACE_SPEED || 1);
assert.ok(Number.isFinite(speed) && speed >= 0.5 && speed <= 2);

export function session(game) {
  let start,
    last,
    ended = false;
  const laps = [];
  const zero = () => ({ read: 0, choose: 0, move: 0, chars: 0, choices: 0, gestures: 0 });
  let chunk = zero();
  function startClock() {
    assert.equal(start, undefined);
    start = last = now();
  }
  async function spend(category, ms) {
    assert.ok(start !== undefined && !ended);
    if (ms <= 0) return;
    const before = now();
    await delay(ms / speed);
    chunk[category] += now() - before;
  }
  async function read(value, options = 0) {
    assert.ok(Number.isInteger(options) && options >= 0);
    const size = Array.from(String(value).trim().replace(/\s+/gu, " ")).length;
    chunk.chars += size;
    chunk.choices += Number(options > 1);
    await spend("read", (size * 1000) / 12);
    if (options > 1) await spend("choose", 850 + 350 * (options - 1));
  }
  async function move(groups = 1) {
    chunk.gestures += groups;
    await spend("move", 380 * groups);
  }
  function record(name, at) {
    const ms = at - last;
    const row = {
      name,
      seconds: sec(ms),
      reading: sec(chunk.read),
      thinking: sec(chunk.choose),
      reaction: sec(chunk.move),
      other: sec(ms - chunk.read - chunk.choose - chunk.move),
      chars: chunk.chars,
      choices: chunk.choices,
      gestures: chunk.gestures,
    };
    laps.push(row);
    console.log("LAP", game, JSON.stringify(row));
    chunk = zero();
    last = at;
    return row;
  }
  function lap(name) {
    assert.ok(last !== undefined && !ended);
    return record(name, now());
  }
  function end(ending) {
    assert.ok(last !== undefined && !ended);
    const at = now();
    if (at - last > 50 || chunk.chars || chunk.gestures || !laps.length) record("마무리", at);
    const sum = (k) => Math.round(laps.reduce((total, row) => total + row[k], 0) * 1000) / 1000;
    const totals = {
      game,
      ending,
      speed,
      seconds: sec(at - start),
      reading: sum("reading"),
      thinking: sum("thinking"),
      reaction: sum("reaction"),
      other: sum("other"),
      chars: sum("chars"),
      choices: sum("choices"),
      gestures: sum("gestures"),
    };
    console.log("RESULT", JSON.stringify(totals));
    ended = true;
    return totals;
  }
  return { start: startClock, read, move, lap, end };
}
