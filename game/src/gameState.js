// gameState.js — one fresh run of the Reach, and the numbers the HUD reads.
// One job: build the state every screen (title, play, end, screenshots) draws.

import { HOME_SYSTEM } from './config.js';
import { createRandom } from './random.js';
import { createStarMap } from './starMap.js';
import { createCargo, cargoValue } from './resources.js';
import { createShip, dockShip, refuelCost, shipStats } from './ship.js';
import { dealMissions } from './missions.js';
import { createLog, logLine } from './discoveries.js';
import { createUpgrades, ownedUpgrades } from './upgrades.js';

/** Build a brand-new run from a seed. */
export function createGameState(seed) {
  const random = createRandom(seed);
  const map = createStarMap(random);
  const ship = createShip();
  const home = map.systems[0];
  dockShip(ship, home);
  const state = {
    seed,
    random,
    systems: map.systems,
    siteTotal: map.siteTotal,
    ship,
    cargo: createCargo(),
    credits: 120,
    day: 1,
    screen: 'title',
    visited: new Set([0]),
    revealed: new Set([0]),
    surveyedCount: 0,
    discoveries: [],
    log: createLog(),
    missions: dealMissions(random, map.systems),
    upgradesOwned: createUpgrades(),
    selectedSystemId: 0,
    selectedSiteId: 0,
    route: null,
    scanPulse: null,
    banner: null,
    message: '',
    ending: null,
    stats: null,
    ghostSeen: false,
    cargoValue: 0,
    refuelCost: 0,
    cargoMax: 60,
    fuelMax: 100,
  };
  logLine(state.log, 1, `Day 1 — ${HOME_SYSTEM}: the Kestrel leaves port. 30 days to the nova.`);
  refreshDerived(state);
  return state;
}

/** Recompute the numbers the HUD reads from the ship, cargo and upgrades. */
export function refreshDerived(state) {
  const owned = ownedUpgrades(state.upgradesOwned);
  const stats = shipStats(state.ship, owned);
  state.fuelMax = stats.fuelMax;
  state.cargoMax = stats.cargoMax;
  state.cargoValue = cargoValue(state.cargo);
  state.refuelCost = refuelCost(state.ship, stats);
  state.ship.fuel = Math.min(state.ship.fuel, stats.fuelMax);
}

/** The upgrade effects that change a flight or a survey. */
export function upgradeEffects(state) {
  const owned = ownedUpgrades(state.upgradesOwned);
  const effects = { fuelSave: 0, surveyBonus: 0, scanRange: 0, shield: 0, scoop: 0, repair: 0, nav: false };
  for (const up of owned) {
    if (up.apply.fuelSave) effects.fuelSave = Math.max(effects.fuelSave, up.apply.fuelSave);
    if (up.apply.surveyBonus) effects.surveyBonus += up.apply.surveyBonus;
    if (up.apply.scanRange) effects.scanRange += up.apply.scanRange;
    if (up.apply.shield) effects.shield = Math.max(effects.shield, up.apply.shield);
    if (up.apply.scoop) effects.scoop += up.apply.scoop;
    if (up.apply.repair) effects.repair += up.apply.repair;
    if (up.apply.nav) effects.nav = true;
  }
  return effects;
}
