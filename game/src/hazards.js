// hazards.js — the 8 hazards that strike on flights and surveys.
// One job: make the dark between stars cost something.

import { HAZARDS } from './config.js';
import { randomPick } from './random.js';

/** The catalogue, for the help panel and the log. */
export function hazardCatalogue() {
  return HAZARDS;
}

/** Roll a hazard: a flight into the unknown has a 1-in-3 chance of trouble. */
export function rollFlightHazard(random) {
  if (random() > 0.34) return null;
  return randomPick(random, HAZARDS);
}

/** A survey has a smaller chance, 1-in-5, and never a ghost signal twice. */
export function rollSurveyHazard(random, ghostSeen) {
  if (random() > 0.2) return null;
  const pool = ghostSeen ? HAZARDS.filter((h) => h.id !== 'ghost') : HAZARDS;
  return randomPick(random, pool);
}

/**
 * Apply a hazard to the ship and cargo. Shields halve hull damage.
 * Returns a human line describing what happened.
 */
export function applyHazard(state, hazard, shieldFactor) {
  const hullHit = Math.round(hazard.hull * (1 - shieldFactor));
  state.ship.hull = Math.max(0, state.ship.hull - hullHit);
  state.ship.fuel = Math.max(0, state.ship.fuel - hazard.fuel);
  let line = `HAZARD — ${hazard.name}: ${hazard.text}`;
  if (hazard.cargo) {
    let lost = 0;
    for (const id of Object.keys(state.cargo)) {
      const take = Math.min(state.cargo[id], 2);
      state.cargo[id] -= take;
      lost += take;
    }
    if (lost > 0) line += ` Lost ${lost} cargo.`;
  }
  if (hullHit > 0) line += ` Hull -${hullHit}.`;
  if (hazard.fuel > 0) line += ` Fuel -${hazard.fuel}.`;
  return line;
}

/** Is the hull gone? A wrecked ship ends the run. */
export function shipWrecked(state) {
  return state.ship.hull <= 0;
}
