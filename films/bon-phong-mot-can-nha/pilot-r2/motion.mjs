// Scoped choreography variant; immutable r1 owns every other action and camera.
import {evaluate as original} from '../pilot/motion.mjs';
import {ramp} from '../../../runtime/animation/math.mjs';

export function evaluate(frame, timeline) {
  const state = original(frame, timeline);
  if (state.frame < 1695) return state;
  const offset = 0.35 * ramp(state.frame, 1705, 1770);
  state.desk[2] += offset;
  for (const id of ['vy', 'quynh']) {
    const actor = state.characters[id];
    actor.position[2] += offset;
    // Contact targets share these world-hand arrays in the original evaluator.
    for (const target of Object.values(actor.worldHands)) target[2] += offset;
  }
  return state;
}
