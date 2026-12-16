/** One looping scene: every element property gets a single loop-long WAAPI animation, so seek, pause and resume are exact. */
export const TRAVEL = 'cubic-bezier(0.45, 0, 0.1, 1)';
export const ARRIVE = 'cubic-bezier(0.25, 0.8, 0.25, 1)';

/** [start ms, duration ms, value to reach, easing] */
export type Step = [at: number, dur: number, to: string, ease?: string];

/** Expands steps into keyframes that hold between steps. Steps must be ordered and must not overlap. */
export function keyframes(prop: string, from: string, steps: Step[], loop: number): Keyframe[] {
  const out: Keyframe[] = [{ offset: 0, [prop]: from }];
  let value = from;
  let end = 0;
  for (const [at, dur, to, ease = TRAVEL] of steps) {
    if (at < end || at + dur > loop) throw new Error(`timeline step out of order at ${at}`);
    out.push({ offset: at / loop, [prop]: value, easing: ease }, { offset: (at + dur) / loop, [prop]: to });
    value = to;
    end = at + dur;
  }
  if (value !== from) throw new Error(`timeline does not close its loop: ${prop} ends at ${value}`);
  out.push({ offset: 1, [prop]: value });
  return out;
}
