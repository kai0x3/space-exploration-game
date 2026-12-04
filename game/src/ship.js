// ship.js — the SV Kestrel: where it is, how it flies, and what it burns.
// One job: thrust, drift and fuel, so a route is always a decision.

import { jumpDays, jumpFuelCost, systemDistance } from './starMap.js';

export const SHIP_BASE = {
  fuelMax: 100,
  hullMax: 100,
  cargoMax: 60,
  speed: 340, // map units per second at full burn
};

export function createShip() {
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    systemId: 0,
    targetId: -1,
    flying: false,
    thrusting: false,
    trail: [], // exhaust particles, newest first
    fuel: 100,
    hull: 100,
  };
}

/** Park the ship on a system (used at boot and on arrival). */
export function dockShip(ship, system) {
  ship.x = system.x;
  ship.y = system.y;
  ship.vx = 0;
  ship.vy = 0;
  ship.systemId = system.id;
  ship.targetId = -1;
  ship.flying = false;
  ship.thrusting = false;
}

/** Effective maxima after upgrades are applied. */
export function shipStats(ship, upgrades) {
  const stats = { ...SHIP_BASE };
  for (const up of upgrades) {
    if (up.apply.fuelMax) stats.fuelMax += up.apply.fuelMax;
    if (up.apply.cargoMax) stats.cargoMax += up.apply.cargoMax;
  }
  return stats;
}

/** Fuel a jump would cost with the ship's engines fitted. */
export function flightCost(from, to, upgrades) {
  let cost = jumpFuelCost(from, to);
  let save = 0;
  for (const up of upgrades) if (up.apply.fuelSave) save = Math.max(save, up.apply.fuelSave);
  return Math.max(2, Math.round(cost * (1 - save)));
}

/** Can the ship afford the jump right now? */
export function canFly(ship, from, to, upgrades) {
  return !ship.flying && from.id !== to.id && ship.fuel >= flightCost(from, to, upgrades);
}

/** Begin a jump: pay the fuel, point the nose, burn. Returns the days it takes. */
export function startFlight(ship, from, to, upgrades) {
  const cost = flightCost(from, to, upgrades);
  ship.fuel -= cost;
  ship.targetId = to.id;
  ship.flying = true;
  ship.thrusting = true;
  ship.angle = Math.atan2(to.y - ship.y, to.x - ship.x);
  return { cost, days: jumpDays(from, to) };
}

/**
 * One physics step. While flying the ship accelerates toward its target with
 * visible thrust, then coasts and drifts; on arrival it docks and stops.
 * Returns 'arrived' on the step the ship docks, else null.
 */
export function stepShip(ship, systems, dt) {
  if (!ship.flying) {
    // Parked ships still drift a hair, so the map never looks dead.
    ship.x += Math.sin(performance.now() / 2400) * 0.02;
    return null;
  }
  const target = systems[ship.targetId];
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  const want = Math.atan2(dy, dx);
  let turn = want - ship.angle;
  while (turn > Math.PI) turn -= Math.PI * 2;
  while (turn < -Math.PI) turn += Math.PI * 2;
  ship.angle += Math.max(-3.2 * dt, Math.min(3.2 * dt, turn));
  const thrust = 900;
  ship.vx += Math.cos(ship.angle) * thrust * dt;
  ship.vy += Math.sin(ship.angle) * thrust * dt;
  // Drag keeps the drift readable instead of endless.
  ship.vx *= Math.pow(0.4, dt);
  ship.vy *= Math.pow(0.4, dt);
  const speed = Math.hypot(ship.vx, ship.vy);
  const cap = SHIP_BASE.speed * (dist < 120 ? 0.55 : 1);
  if (speed > cap) {
    ship.vx = (ship.vx / speed) * cap;
    ship.vy = (ship.vy / speed) * cap;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.thrusting = dist > 26;
  if (ship.thrusting) {
    ship.trail.unshift({ x: ship.x - Math.cos(ship.angle) * 14, y: ship.y - Math.sin(ship.angle) * 14, life: 0.5 });
    if (ship.trail.length > 40) ship.trail.pop();
  }
  for (const p of ship.trail) p.life -= dt;
  ship.trail = ship.trail.filter((p) => p.life > 0);
  if (dist < 22) {
    dockShip(ship, target);
    return 'arrived';
  }
  return null;
}

/** Refuel at a Freeport Station: full tank for a flat fee, or free with a scoop. */
export function refuelCost(ship, stats) {
  return Math.round((stats.fuelMax - ship.fuel) * 0.6);
}
