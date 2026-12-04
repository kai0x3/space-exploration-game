// main.js — boot and the one loop: read input, advance the rules, paint.
// One job: wire the modules together into a playable game.

import { ENDINGS, NOVA_DAY } from './config.js';
import { createGameState, refreshDerived, upgradeEffects } from './gameState.js';
import { createAudio } from './audio.js';
import { createInput, ACTION_CONFIRM, ACTION_FLY, ACTION_HELP, ACTION_MINE, ACTION_RESTART, ACTION_SCAN, ACTION_SELL, ACTION_SURVEY, ACTION_UPGRADES } from './input.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { flightCost, startFlight, stepShip } from './ship.js';
import { addCargo, mineSite, sellAllCargo, surveyYield } from './resources.js';
import { acceptMission, checkMissions } from './missions.js';
import { claimDiscovery, discoveryBanner, logLine } from './discoveries.js';
import { buyUpgrade, ownedUpgrades } from './upgrades.js';
import { applyHazard, rollFlightHazard, rollSurveyHazard, shipWrecked } from './hazards.js';
import { jumpDays, nearestSystems } from './starMap.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');

/** A screenshot scene: paint it twice, then tell the harness it is ready. */
function runShot(name) {
  const state = stageShot(name, seed);
  const renderer = createRenderer(canvas);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** The live game. */
function runGame() {
  const audio = createAudio();
  const input = createInput(canvas);
  const renderer = createRenderer(canvas);
  let state = createGameState(seed);
  let screenBeforeOverlay = SCREEN_PLAY;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  /** The owned upgrade records, for every cost and effect calculation. */
  function currentUpgrades() {
    return ownedUpgrades(state.upgradesOwned);
  }

  /** Pick the ending from what the run achieved, then show it. */
  function endRun(endingKey) {
    const ending = ENDINGS[endingKey];
    state.ending = ending;
    state.stats = {
      systems: state.visited.size,
      sites: state.surveyedCount,
      discoveries: state.discoveries.length,
      missions: state.missions.filter((m) => m.status === 'done').length,
      credits: state.credits,
      days: Math.min(NOVA_DAY, Math.floor(state.day)),
    };
    state.screen = SCREEN_END;
    logLine(state.log, Math.floor(state.day), `Day ${Math.floor(state.day)} — ${ending.title}.`);
    announce(`${ending.title}. ${ending.text}`);
  }

  /** Advance the nova clock; the nova ends the run at day 30. */
  function advanceDays(days) {
    state.day += days;
    const effects = upgradeEffects(state);
    if (effects.repair > 0) state.ship.hull = Math.min(100, state.ship.hull + effects.repair * days);
    if (state.day >= NOVA_DAY && state.screen === SCREEN_PLAY) {
      if (state.visited.size >= 24) endRun('cartographer');
      else if (state.credits >= 3000) endRun('trader');
      else if (state.visited.size >= 12) endRun('survivor');
      else endRun('lost');
    }
  }

  /** Recompute the route to the selected system, if it is not where we are. */
  function replotRoute() {
    const from = state.systems[state.ship.systemId];
    const to = state.systems[state.selectedSystemId];
    if (from.id === to.id || state.ship.flying) { state.route = null; return; }
    state.route = {
      fromId: from.id,
      toId: to.id,
      cost: flightCost(from, to, currentUpgrades()),
      days: jumpDays(from, to),
    };
  }

  function selectSystem(system) {
    state.selectedSystemId = system.id;
    const firstOpen = system.sites.findIndex((s) => !s.surveyed);
    state.selectedSiteId = firstOpen >= 0 ? firstOpen : 0;
    replotRoute();
    audio.click();
  }

  function flySelected() {
    if (!state.route || state.ship.flying) return;
    const from = state.systems[state.route.fromId];
    const to = state.systems[state.route.toId];
    if (state.ship.fuel < state.route.cost) {
      state.message = 'Not enough fuel — refuel first.';
      return;
    }
    const result = startFlight(state.ship, from, to, currentUpgrades());
    state.flightDays = result.days;
    state.message = `En route to ${to.name} — ${result.days} days, ${result.cost} fuel.`;
    audio.thrust();
    announce(`Flying to ${to.name}.`);
  }

  function onArrived() {
    const system = state.systems[state.ship.systemId];
    const wasNew = !state.visited.has(system.id);
    state.visited.add(system.id);
    state.revealed.add(system.id);
    for (const near of nearestSystems(state.systems, system.x, system.y, 2)) state.revealed.add(near.id);
    advanceDays(state.flightDays || 1);
    if (state.screen !== SCREEN_PLAY) return;
    const effects = upgradeEffects(state);
    if (effects.scoop > 0) state.ship.fuel = Math.min(state.fuelMax, state.ship.fuel + effects.scoop);
    if (wasNew) logLine(state.log, Math.floor(state.day), `Arrived at ${system.name} — new system charted (${state.visited.size}/24).`);
    else logLine(state.log, Math.floor(state.day), `Arrived at ${system.name}.`);
    const hazard = rollFlightHazard(state.random);
    if (hazard) {
      const line = applyHazard(state, hazard, effects.shield);
      logLine(state.log, Math.floor(state.day), line);
      state.message = `${hazard.name}! Hull ${Math.round(state.ship.hull)}.`;
      audio.hazard();
      if (shipWrecked(state)) { endRun('lost'); return; }
    }
    const finished = checkMissions(state.missions, { type: 'arrive', systemId: system.id, cargo: state.cargo }, state);
    for (const mission of finished) {
      logLine(state.log, Math.floor(state.day), `Mission paid: ${mission.text} (+${mission.reward}cr).`);
      audio.payout();
    }
    selectSystem(system);
    refreshDerived(state);
  }

  function selectedSite() {
    const system = state.systems[state.selectedSystemId];
    return system.sites[state.selectedSiteId] || system.sites[0];
  }

  function surveySelected() {
    const site = selectedSite();
    if (!site || site.surveyed || state.ship.flying) return;
    if (state.selectedSystemId !== state.ship.systemId) {
      state.message = 'Fly to that system first.';
      return;
    }
    site.surveyed = true;
    state.surveyedCount += 1;
    advanceDays(0.5);
    if (state.screen !== SCREEN_PLAY) return;
    const effects = upgradeEffects(state);
    const gained = surveyYield(state.random, site, effects.surveyBonus);
    const resId = site.resources[0];
    const taken = addCargo(state.cargo, state.cargoMax, resId, gained);
    logLine(state.log, Math.floor(state.day), `Surveyed ${site.name} (${site.kind}) — found ${taken} ${resId}.`);
    const found = claimDiscovery(state.log, Math.floor(state.day), site);
    if (found) {
      state.discoveries.push(found);
      state.banner = discoveryBanner(found, state.discoveries.length);
      state.bannerUntil = performance.now() + 4500;
      state.message = `Discovery ${state.discoveries.length}/40: ${found.name}`;
      audio.discovery();
    } else {
      audio.scan();
    }
    const hazard = rollSurveyHazard(state.random, state.ghostSeen);
    if (hazard) {
      if (hazard.id === 'ghost') state.ghostSeen = true;
      logLine(state.log, Math.floor(state.day), applyHazard(state, hazard, effects.shield));
      audio.hazard();
      if (shipWrecked(state)) { endRun('lost'); return; }
    }
    const finished = checkMissions(state.missions, { type: 'survey', systemId: site.systemId, site }, state);
    for (const mission of finished) {
      logLine(state.log, Math.floor(state.day), `Mission paid: ${mission.text} (+${mission.reward}cr).`);
      audio.payout();
    }
    const firstOpen = state.systems[state.selectedSystemId].sites.findIndex((s) => !s.surveyed);
    if (firstOpen >= 0) state.selectedSiteId = firstOpen;
    refreshDerived(state);
  }

  function mineSelected() {
    const site = selectedSite();
    if (!site || state.ship.flying) return;
    if (state.selectedSystemId !== state.ship.systemId) {
      state.message = 'Fly to that system first.';
      return;
    }
    advanceDays(0.5);
    if (state.screen !== SCREEN_PLAY) return;
    const effects = upgradeEffects(state);
    const hauls = mineSite(state.random, site, effects.surveyBonus);
    let total = 0;
    for (const haul of hauls) {
      total += addCargo(state.cargo, state.cargoMax, haul.id, haul.amount);
    }
    logLine(state.log, Math.floor(state.day), total > 0 ? `Mined ${site.name}: +${total} units.` : `Mined ${site.name}: hold is full.`);
    checkMissions(state.missions, { type: 'mine', amount: total }, state);
    audio.click();
    refreshDerived(state);
  }

  function deepScan() {
    if (state.ship.flying) return;
    const effects = upgradeEffects(state);
    const count = 3 + effects.scanRange;
    const hidden = state.systems.filter((s) => !state.revealed.has(s.id));
    const found = nearestSystems(hidden, state.ship.x, state.ship.y, count);
    for (const system of found) state.revealed.add(system.id);
    state.scanPulse = { x: state.ship.x, y: state.ship.y, r: 30, life: 1 };
    advanceDays(0.25);
    if (state.screen !== SCREEN_PLAY) return;
    if (found.length > 0) {
      logLine(state.log, Math.floor(state.day), `Deep scan answered: ${found.map((s) => s.name).join(', ')} revealed.`);
      state.message = `Scan revealed ${found.length} system${found.length > 1 ? 's' : ''}.`;
    } else {
      logLine(state.log, Math.floor(state.day), 'Deep scan: nothing new. The Reach is mapped.');
      state.message = 'Scan: nothing new out there.';
    }
    audio.scan();
  }

  function handleButton(id) {
    if (id === 'start') {
      state.screen = SCREEN_PLAY;
      audio.unlock();
      announce('Playing. Chart the Reach before the nova.');
      return;
    }
    if (id === 'restart') {
      state = createGameState(Math.floor(Math.random() * 4294967296));
      state.screen = SCREEN_PLAY;
      return;
    }
    if (id === 'fly') { flySelected(); return; }
    if (id === 'survey') { surveySelected(); return; }
    if (id === 'mine') { mineSelected(); return; }
    if (id === 'scan') { deepScan(); return; }
    if (id === 'sell') {
      const value = sellAllCargo(state.cargo);
      if (value > 0) {
        state.credits += value;
        logLine(state.log, Math.floor(state.day), `Sold cargo for ${value}cr.`);
        state.message = `Sold cargo: +${value}cr.`;
        audio.payout();
      }
      refreshDerived(state);
      return;
    }
    if (id === 'refuel') {
      if (state.credits >= state.refuelCost && state.ship.fuel < state.fuelMax) {
        state.credits -= state.refuelCost;
        state.ship.fuel = state.fuelMax;
        logLine(state.log, Math.floor(state.day), `Refuelled to ${state.fuelMax}.`);
        audio.click();
      }
      refreshDerived(state);
      return;
    }
    if (id === 'shop') { screenBeforeOverlay = state.screen; state.screen = 'shop'; audio.click(); return; }
    if (id === 'shop-close') { state.screen = screenBeforeOverlay; return; }
    if (id === 'help-close') { state.screen = screenBeforeOverlay; return; }
    if (id.startsWith('accept-')) {
      const missionId = Number(id.slice('accept-'.length));
      if (acceptMission(state.missions, missionId)) {
        state.message = 'Mission accepted.';
        audio.click();
      } else {
        state.message = 'Only 3 missions at once.';
      }
      return;
    }
    if (id.startsWith('upgrade-')) {
      const upgradeId = id.slice('upgrade-'.length);
      const bought = buyUpgrade(state.upgradesOwned, state, upgradeId);
      if (bought) {
        logLine(state.log, Math.floor(state.day), `Fitted ${bought.name} (${bought.cost}cr).`);
        state.message = `Fitted ${bought.name}.`;
        audio.payout();
        refreshDerived(state);
      }
      return;
    }
  }

  function handleClick(point) {
    if (!point) return;
    const region = renderer.regionAt(point.x, point.y);
    if (region) {
      // On the title and end screens only their own button works.
      if (state.screen === SCREEN_TITLE && region !== 'start') return;
      if (state.screen === SCREEN_END && region !== 'restart') return;
      if ((state.screen === 'help' || state.screen === 'shop') && region !== 'help-close' && region !== 'shop-close' && !region.startsWith('upgrade-')) return;
      handleButton(region);
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    // A click on the map selects the nearest system within reach.
    let best = null;
    let bestDist = 26;
    for (const system of state.systems) {
      const d = Math.hypot(system.x - point.x, system.y - point.y);
      if (d < bestDist) { bestDist = d; best = system; }
    }
    if (best) selectSystem(best);
  }

  function handleActions() {
    const actions = input.takeActions();
    const click = input.takeClick();
    if (click) handleClick(click);
    if (actions & ACTION_CONFIRM && state.screen === SCREEN_TITLE) { handleButton('start'); return; }
    if (actions & ACTION_RESTART && (state.screen === SCREEN_END || state.screen === SCREEN_PLAY)) { handleButton('restart'); return; }
    if (actions & ACTION_HELP) {
      if (state.screen === 'help') state.screen = screenBeforeOverlay;
      else if (state.screen === SCREEN_PLAY) { screenBeforeOverlay = state.screen; state.screen = 'help'; }
      return;
    }
    if (actions & ACTION_UPGRADES) {
      if (state.screen === 'shop') state.screen = screenBeforeOverlay;
      else if (state.screen === SCREEN_PLAY) { screenBeforeOverlay = state.screen; state.screen = 'shop'; }
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (actions & ACTION_FLY) flySelected();
    if (actions & ACTION_SURVEY) surveySelected();
    if (actions & ACTION_MINE) mineSelected();
    if (actions & ACTION_SCAN) deepScan();
    if (actions & ACTION_SELL) handleButton('sell');
  }

  function step(dt) {
    if (state.screen === SCREEN_PLAY || state.screen === SCREEN_TITLE) {
      const arrived = stepShip(state.ship, state.systems, dt);
      if (arrived === 'arrived') onArrived();
    }
    if (state.scanPulse) {
      state.scanPulse.r += 260 * dt;
      state.scanPulse.life -= dt * 0.9;
      if (state.scanPulse.life <= 0) state.scanPulse = null;
    }
    if (state.banner && state.bannerUntil && performance.now() > state.bannerUntil) state.banner = null;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(state);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('Vespers of the Reach. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
