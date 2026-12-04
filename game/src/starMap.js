// starMap.js — builds the Reach itself: 24 star systems and 68 named sites.
// One job: turn a seed into the fixed sector every game (and every screenshot) shares.

import { DISCOVERIES, MAP_H, MAP_W, MAP_X, MAP_Y, SITE_KINDS, SYSTEMS } from './config.js';
import { randomInt, randomPick, randomShuffle } from './random.js';

const SITE_NAME_BITS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'Prime', 'Minor', 'Major', 'Alpha', 'Beta', 'Gamma',
];

function siteName(systemName, index, kind) {
  const bit = SITE_NAME_BITS[index % SITE_NAME_BITS.length];
  if (kind === 'Freeport Station') return `${systemName} Freeport`;
  if (kind === 'Anomaly') return `${systemName} Anomaly ${bit}`;
  if (kind === 'Asteroid Field') return `${systemName} Belt`;
  if (kind === 'Derelict') return `Derelict ${systemName}`;
  if (kind === 'Old Ruin') return `Ruins of ${systemName}`;
  if (kind === 'Comet') return `Comet ${systemName}-${bit}`;
  return `${systemName} ${bit}`;
}

/**
 * Lay out the sector. Vesper Prime sits at the centre; the other 23 systems ring
 * it in three seeded bands, far enough apart that routes stay readable.
 * Exactly 68 sites are dealt across the systems, 2 to 4 per system.
 */
export function createStarMap(random) {
  const systems = [];
  const cx = MAP_X + MAP_W / 2;
  const cy = MAP_Y + MAP_H / 2;
  const rings = [
    { count: 7, radius: 150 },
    { count: 9, radius: 260 },
    { count: 7, radius: 360 },
  ];
  let placed = 0;
  systems.push({
    id: 0,
    name: SYSTEMS[0].name,
    kind: SYSTEMS[0].kind,
    color: SYSTEMS[0].color,
    x: cx,
    y: cy,
    sites: [],
  });
  for (const ring of rings) {
    for (let i = 0; i < ring.count; i += 1) {
      placed += 1;
      const angle = (i / ring.count) * Math.PI * 2 + random() * 0.5 + ring.radius;
      const radius = ring.radius + (random() - 0.5) * 44;
      const def = SYSTEMS[placed];
      systems.push({
        id: placed,
        name: def.name,
        kind: def.kind,
        color: def.color,
        x: Math.round(cx + Math.cos(angle) * radius * 1.05),
        y: Math.round(cy + Math.sin(angle) * radius * 0.92),
        sites: [],
      });
    }
  }

  // Deal 68 sites: every system gets 2, then 20 more are sprinkled one per system.
  const siteCounts = systems.map(() => 2);
  const extra = randomShuffle(random, systems.map((s) => s.id));
  for (let i = 0; i < 20; i += 1) siteCounts[extra[i]] += 1;

  const discoveryPool = randomShuffle(random, DISCOVERIES.map((d, i) => i));
  let siteId = 0;
  let discoveryCursor = 0;
  for (const system of systems) {
    const kinds = randomShuffle(random, SITE_KINDS);
    for (let i = 0; i < siteCounts[system.id]; i += 1) {
      const kindDef = kinds[i % kinds.length];
      const site = {
        id: siteId,
        systemId: system.id,
        name: siteName(system.name, i, kindDef.kind),
        kind: kindDef.kind,
        color: kindDef.color,
        resources: kindDef.resources.slice(),
        surveyed: false,
        discovery: -1,
      };
      // Special kinds always hide a discovery; a few ordinary sites do too.
      const special = kindDef.kind === 'Old Ruin' || kindDef.kind === 'Anomaly' || kindDef.kind === 'Derelict';
      if ((special || random() < 0.22) && discoveryCursor < DISCOVERIES.length) {
        site.discovery = discoveryPool[discoveryCursor];
        discoveryCursor += 1;
      }
      system.sites.push(site);
      siteId += 1;
    }
  }
  return { systems, siteTotal: siteId };
}

/** The straight-line distance between two systems, in map units. */
export function systemDistance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Fuel a jump costs: distance scaled, with a floor so short hops still matter. */
export function jumpFuelCost(a, b) {
  return Math.max(4, Math.round(systemDistance(a, b) / 26));
}

/** Days a jump takes: far routes eat the nova clock, near ones are cheap. */
export function jumpDays(a, b) {
  return Math.max(0.5, Math.round((systemDistance(a, b) / 160) * 2) / 2);
}

/** The nearest systems to a point, for the deep scan's reveal. */
export function nearestSystems(systems, x, y, count) {
  return systems
    .map((s) => ({ system: s, d: Math.hypot(s.x - x, s.y - y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, count)
    .map((entry) => entry.system);
}

/** How many sites of a system have been surveyed. */
export function surveyedCount(system) {
  return system.sites.filter((s) => s.surveyed).length;
}

/** Pick a random unsurveyed site anywhere in the sector. */
export function randomUnsurveyedSite(random, systems) {
  const open = [];
  for (const system of systems) for (const site of system.sites) if (!site.surveyed) open.push(site);
  if (open.length === 0) return null;
  return randomPick(random, open);
}

export { randomInt };
