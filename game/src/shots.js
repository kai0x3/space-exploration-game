// shots.js — the four screenshot scenes behind ?shot=start|play|discovery|end.
// One job: stage a real, content-dense game state so the screenshot is what
// a good run really looks like, the same every time for one seed.

import { DISCOVERIES } from './config.js';
import { createGameState, refreshDerived } from './gameState.js';
import { acceptMission } from './missions.js';
import { claimDiscovery, discoveryBanner, logLine } from './discoveries.js';
import { addCargo } from './resources.js';
import { nearestSystems } from './starMap.js';

/** Mark a system visited and survey a few of its sites, as a real run would. */
function visitSystem(state, system, surveyHowMany) {
  state.visited.add(system.id);
  state.revealed.add(system.id);
  for (const near of nearestSystems(state.systems, system.x, system.y, 3)) state.revealed.add(near.id);
  let surveyed = 0;
  for (const site of system.sites) {
    if (surveyed >= surveyHowMany) break;
    site.surveyed = true;
    surveyed += 1;
    state.surveyedCount += 1;
    if (site.discovery >= 0) {
      const found = claimDiscovery(state.log, Math.floor(state.day), site);
      if (found) state.discoveries.push(found);
    }
  }
  if (surveyed > 0) logLine(state.log, Math.floor(state.day), `Surveyed ${surveyed} site${surveyed > 1 ? 's' : ''} at ${system.name}.`);
}

/** The shared mid-run: day 12, nine systems charted, cargo in the hold. */
function midRunState(seed) {
  const state = createGameState(seed);
  state.screen = 'play';
  state.day = 12.5;
  state.credits = 1840;
  state.ship.fuel = 62;
  state.ship.hull = 88;
  const path = [1, 4, 7, 2, 10, 15, 5, 19, 8];
  for (const id of path) visitSystem(state, state.systems[id], 2);
  state.selectedSystemId = 8;
  state.selectedSiteId = 0;
  addCargo(state.cargo, state.cargoMax, 'titanium', 14);
  addCargo(state.cargo, state.cargoMax, 'he3', 9);
  addCargo(state.cargo, state.cargoMax, 'xeno', 5);
  addCargo(state.cargo, state.cargoMax, 'ice', 11);
  addCargo(state.cargo, state.cargoMax, 'bio', 6);
  addCargo(state.cargo, state.cargoMax, 'relic', 2);
  // Two missions active, one already paid out.
  const open = state.missions.filter((m) => m.status === 'open');
  acceptMission(state.missions, open[0].id);
  acceptMission(state.missions, open[1].id);
  const done = open[2];
  done.status = 'done';
  state.credits += done.reward;
  logLine(state.log, 11, `Mission paid: ${done.verb} — ${done.text} (+${done.reward}cr).`);
  logLine(state.log, 12, 'Deep scan answered: three new systems on the edge of the Reach.');
  refreshDerived(state);
  return state;
}

/**
 * Stage the named scene and return the state to draw.
 * start: title over a live map. play: mid-flight, mid-run. discovery: a
 * discovery banner landing. end: the Cartographer ending. Anything else: start.
 */
export function stageShot(name, seed) {
  if (name === 'play' || name === 'discovery') {
    const state = midRunState(seed);
    if (name === 'discovery') {
      state.day = 15.5;
      // Find an unsurveyed site that hides a discovery and land it.
      let target = null;
      for (const system of state.systems) {
        for (const site of system.sites) {
          if (!site.surveyed && site.discovery >= 0) { target = { system, site }; break; }
        }
        if (target) break;
      }
      if (target) {
        target.site.surveyed = true;
        state.surveyedCount += 1;
        state.visited.add(target.system.id);
        state.revealed.add(target.system.id);
        state.selectedSystemId = target.system.id;
        const found = claimDiscovery(state.log, 15, target.site);
        if (found) {
          state.discoveries.push(found);
          state.banner = discoveryBanner(found, state.discoveries.length);
        }
        state.scanPulse = { x: target.system.x, y: target.system.y, r: 90, life: 0.9 };
      }
      state.ship.fuel = 54;
      refreshDerived(state);
      return state;
    }
    // play: the Kestrel mid-flight between two charted systems, engines burning.
    const from = state.systems[8];
    const to = state.systems[13];
    state.ship.flying = true;
    state.ship.targetId = to.id;
    state.ship.x = from.x + (to.x - from.x) * 0.4;
    state.ship.y = from.y + (to.y - from.y) * 0.4;
    state.ship.angle = Math.atan2(to.y - from.y, to.x - from.x);
    state.ship.thrusting = true;
    for (let i = 0; i < 18; i += 1) {
      state.ship.trail.push({
        x: state.ship.x - Math.cos(state.ship.angle) * (14 + i * 3),
        y: state.ship.y - Math.sin(state.ship.angle) * (14 + i * 3),
        life: 0.5 - i * 0.02,
      });
    }
    state.route = { fromId: from.id, toId: to.id, cost: 11, days: 1 };
    state.scanPulse = { x: state.ship.x, y: state.ship.y, r: 70, life: 0.7 };
    state.message = 'En route to Brine Star — 1 day, 11 fuel.';
    return state;
  }

  if (name === 'end') {
    const state = createGameState(seed);
    state.screen = 'end';
    state.day = 30;
    state.credits = 4820;
    for (const system of state.systems) {
      state.visited.add(system.id);
      state.revealed.add(system.id);
      for (const site of system.sites) {
        if (!site.surveyed) {
          site.surveyed = true;
          state.surveyedCount += 1;
          if (site.discovery >= 0) state.discoveries.push(DISCOVERIES[site.discovery]);
        }
      }
    }
    state.discoveries = state.discoveries.slice(0, 40);
    state.missions.forEach((m, i) => { if (i < 18) m.status = 'done'; });
    state.ship.fuel = 41;
    state.ship.hull = 76;
    addCargo(state.cargo, state.cargoMax, 'xeno', 8);
    addCargo(state.cargo, state.cargoMax, 'relic', 3);
    state.ending = {
      title: 'CARTOGRAPHER OF THE REACH',
      text: 'Every system charted before the nova. The Reach will remember the Kestrel.',
    };
    state.stats = {
      systems: 24, sites: 68, discoveries: state.discoveries.length, missions: 18, credits: 4820, days: 30,
    };
    logLine(state.log, 30, 'Day 30 — Vesper Prime goes nova. The charts are safe. The Reach is mapped.');
    refreshDerived(state);
    return state;
  }

  // start (default): title screen over a live map with the home system revealed.
  const state = createGameState(seed);
  state.screen = 'title';
  for (const near of nearestSystems(state.systems, state.systems[0].x, state.systems[0].y, 6)) {
    state.revealed.add(near.id);
  }
  return state;
}
