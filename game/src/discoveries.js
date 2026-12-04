// discoveries.js — the 40 discoveries and the log of what was found.
// One job: make every first look at a place land, and remember it.

import { DISCOVERIES } from './config.js';

/** A fresh, empty log. Entries are newest first. */
export function createLog() {
  return [];
}

/** Add a line to the log, stamped with the current day. */
export function logLine(log, day, text) {
  log.unshift({ day, text });
  if (log.length > 40) log.pop();
  return log[0];
}

/**
 * Claim a discovery when a site holding one is surveyed.
 * Returns the discovery (or null) and writes the log line.
 */
export function claimDiscovery(log, day, site) {
  if (site.discovery < 0) return null;
  const discovery = DISCOVERIES[site.discovery];
  logLine(log, day, `DISCOVERY — ${discovery.name}: ${discovery.text}`);
  return discovery;
}

/** How many discoveries the player has claimed so far. */
export function discoveryCount(found) {
  return found.length;
}

/** The next unclaimed discovery's number, for the "17/40" tally. */
export function discoveryTally(found) {
  return `${found.length}/${DISCOVERIES.length}`;
}

/** A short, human line for the discovery banner. */
export function discoveryBanner(discovery, foundCount) {
  return {
    title: `DISCOVERY ${foundCount}/${DISCOVERIES.length}`,
    name: discovery.name,
    text: discovery.text,
  };
}
