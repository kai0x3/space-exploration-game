// missions.js — the 30 missions: deal them, track them, pay them.
// One job: give the player a reason to fly somewhere specific, every day.

import { MISSION_COUNT, MISSION_KINDS, RESOURCES } from './config.js';
import { randomInt, randomPick } from './random.js';

let missionSeq = 0;

/** Fill in a mission template with a real place, resource and reward. */
function buildMission(random, systems, index) {
  const template = MISSION_KINDS[index % MISSION_KINDS.length];
  const place = randomPick(random, systems);
  const res = randomPick(random, RESOURCES);
  const n = randomInt(random, 2, 6);
  const text = template.text
    .replace('{n}', String(n))
    .replace('{res}', res.name)
    .replace('{place}', place.name);
  missionSeq += 1;
  return {
    id: missionSeq,
    kind: template.kind,
    verb: template.verb,
    text,
    placeId: place.id,
    placeName: place.name,
    resourceId: res.id,
    need: n,
    reward: 60 + n * 22 + randomInt(random, 0, 60),
    status: 'open', // open | active | done
    progress: 0,
  };
}

/** Deal the full board of 30 missions at the start of a run. */
export function dealMissions(random, systems) {
  missionSeq = 0;
  const missions = [];
  for (let i = 0; i < MISSION_COUNT; i += 1) missions.push(buildMission(random, systems, i));
  return missions;
}

/** Accept a mission: at most 3 active at once. Returns true if it took. */
export function acceptMission(missions, id) {
  const active = missions.filter((m) => m.status === 'active').length;
  if (active >= 3) return false;
  const mission = missions.find((m) => m.id === id);
  if (!mission || mission.status !== 'open') return false;
  mission.status = 'active';
  return true;
}

/**
 * Check an active mission against the game state after an event.
 * `event` is {type:'arrive'|'survey'|'mine'|'cargo', systemId, site, cargo}.
 * Returns the missions that just completed.
 */
export function checkMissions(missions, event, state) {
  const finished = [];
  for (const mission of missions) {
    if (mission.status !== 'active') continue;
    let done = false;
    if (mission.kind === 'chart' && event.type === 'arrive' && event.systemId === mission.placeId) done = true;
    if (mission.kind === 'survey' && event.type === 'survey' && event.systemId === mission.placeId) {
      mission.progress += 1;
      if (mission.progress >= mission.need) done = true;
    }
    if (mission.kind === 'scan' && event.type === 'survey' && event.site && event.site.kind === 'Anomaly' && event.systemId === mission.placeId) done = true;
    if (mission.kind === 'rescue' && event.type === 'survey' && event.site && event.site.kind === 'Derelict' && event.systemId === mission.placeId) done = true;
    if (mission.kind === 'deliver' && event.type === 'arrive' && event.systemId === mission.placeId) {
      const have = (event.cargo && event.cargo[mission.resourceId]) || 0;
      if (have >= mission.need) done = true;
    }
    if (mission.kind === 'mine' && event.type === 'mine') {
      mission.progress += event.amount || 0;
      if (mission.progress >= mission.need) done = true;
    }
    if (done) {
      mission.status = 'done';
      state.credits += mission.reward;
      finished.push(mission);
    }
  }
  return finished;
}

/** Missions the player can still take, in board order. */
export function openMissions(missions) {
  return missions.filter((m) => m.status === 'open');
}

export function activeMissions(missions) {
  return missions.filter((m) => m.status === 'active');
}

export function doneMissions(missions) {
  return missions.filter((m) => m.status === 'done');
}
