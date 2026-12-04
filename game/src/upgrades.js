// upgrades.js — the 12 ship upgrades and what owning them changes.
// One job: turn credits into a better ship, one purchase at a time.

import { UPGRADES } from './config.js';

/** The upgrades the player owns, as a list of their ids. */
export function createUpgrades() {
  return [];
}

/** The full catalogue, for the shop panel. */
export function upgradeCatalogue() {
  return UPGRADES;
}

/** Look an upgrade up by id. */
export function upgradeById(id) {
  return UPGRADES.find((u) => u.id === id);
}

/** Can this upgrade be bought right now? (Not owned, and affordable.) */
export function canBuyUpgrade(owned, credits, id) {
  const up = upgradeById(id);
  if (!up) return false;
  if (owned.includes(id)) return false;
  return credits >= up.cost;
}

/** Buy it: deduct credits, add the id. Returns the upgrade or null. */
export function buyUpgrade(owned, state, id) {
  const up = upgradeById(id);
  if (!up || owned.includes(id) || state.credits < up.cost) return null;
  state.credits -= up.cost;
  owned.push(id);
  return up;
}

/** The owned upgrades as full records, for the ship's stats. */
export function ownedUpgrades(owned) {
  return owned.map((id) => upgradeById(id)).filter(Boolean);
}

/** Total credits spent on upgrades so far. */
export function upgradesSpent(owned) {
  return ownedUpgrades(owned).reduce((sum, up) => sum + up.cost, 0);
}
