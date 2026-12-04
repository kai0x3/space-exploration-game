// resources.js — the six resources: cargo, mining, prices and selling.
// One job: make every unit in the hold worth a decision.

import { RESOURCES } from './config.js';

export function createCargo() {
  const cargo = {};
  for (const res of RESOURCES) cargo[res.id] = 0;
  return cargo;
}

/** Total units in the hold. */
export function cargoUsed(cargo) {
  return RESOURCES.reduce((sum, res) => sum + (cargo[res.id] || 0), 0);
}

/** Can this many more units fit in the hold? */
export function cargoFits(cargo, cargoMax, amount) {
  return cargoUsed(cargo) + amount <= cargoMax;
}

/** Add units, capped by the hold; returns how many actually went in. */
export function addCargo(cargo, cargoMax, resourceId, amount) {
  const room = Math.max(0, cargoMax - cargoUsed(cargo));
  const taken = Math.min(room, amount);
  cargo[resourceId] = (cargo[resourceId] || 0) + taken;
  return taken;
}

/** Take units out; returns how many were actually there. */
export function removeCargo(cargo, resourceId, amount) {
  const have = cargo[resourceId] || 0;
  const taken = Math.min(have, amount);
  cargo[resourceId] = have - taken;
  return taken;
}

/** Credit value of the whole hold at base prices. */
export function cargoValue(cargo) {
  return RESOURCES.reduce((sum, res) => sum + (cargo[res.id] || 0) * res.price, 0);
}

/** Sell everything in the hold; returns the credits earned. */
export function sellAllCargo(cargo) {
  const value = cargoValue(cargo);
  for (const res of RESOURCES) cargo[res.id] = 0;
  return value;
}

/** The resource table, for the HUD and the shop. */
export function resourceList() {
  return RESOURCES;
}

/** Look a resource up by id. */
export function resourceById(id) {
  return RESOURCES.find((r) => r.id === id) || RESOURCES[0];
}

/**
 * Mine a site: yields 2-4 units of each of the site's resources, plus the
 * survey bonus from a Deep Scanner. Returns a list of {id, amount} hauls.
 */
export function mineSite(random, site, surveyBonus) {
  const hauls = [];
  for (const id of site.resources) {
    const amount = 2 + Math.floor(random() * 3) + surveyBonus;
    hauls.push({ id, amount });
  }
  return hauls;
}

/** A survey's yield: 1-2 units of the site's first resource, plus the bonus. */
export function surveyYield(random, site, surveyBonus) {
  return 1 + Math.floor(random() * 2) + surveyBonus;
}
