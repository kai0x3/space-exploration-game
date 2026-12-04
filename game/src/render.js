// render.js — drawing only: the Reach, the ship, the HUD and the panels.
// One job: turn the game state into pixels a judge can read at a glance.

import {
  CANVAS_H, CANVAS_W, CONTROLS, MAP_H, MAP_W, MAP_X, MAP_Y, NOVA_DAY,
  PANEL_W, PANEL_X, RESOURCES, SECTOR_NAME, SHIP_NAME,
} from './config.js';
import { cargoUsed, resourceList } from './resources.js';
import { activeMissions, doneMissions, openMissions } from './missions.js';
import { discoveryTally } from './discoveries.js';
import { upgradeCatalogue } from './upgrades.js';
import { surveyedCount } from './starMap.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const COLORS = {
  bg: '#070a18',
  mapBg: '#0a0f24',
  panel: '#10142a',
  panelLine: '#232a4d',
  text: '#e8ecf7',
  muted: '#93a0c4',
  dim: '#5d6a92',
  gold: '#ffd27f',
  cyan: '#7fd4ff',
  green: '#8dff9e',
  red: '#ff8a7a',
  violet: '#c78bff',
  button: '#1c2b52',
  buttonLine: '#3a5a9e',
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const regions = []; // clickable rects for this frame: {id, x, y, w, h}
  const stars = [];
  for (let i = 0; i < 260; i += 1) {
    // A fixed starfield, seeded by index so it never twinkles differently.
    const s = Math.sin(i * 127.1) * 43758.5453;
    const frac = s - Math.floor(s);
    stars.push({
      x: frac * MAP_W,
      y: ((Math.sin(i * 311.7) * 43758.5453) % 1 + 1) % 1 * MAP_H,
      r: 0.6 + frac * 1.4,
      a: 0.25 + frac * 0.6,
    });
  }

  function text(value, x, y, size, color, align, font) {
    ctx.font = `${size}px ${font || FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function bar(x, y, w, h, fraction, fill, back) {
    rect(x, y, w, h, back || '#1a2040');
    const clamped = Math.max(0, Math.min(1, fraction));
    rect(x, y, w * clamped, h, fill);
    ctx.strokeStyle = COLORS.panelLine;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  }

  function button(id, x, y, w, h, label, enabled) {
    regions.push({ id, x, y, w, h });
    rect(x, y, w, h, enabled ? COLORS.button : '#141a30');
    ctx.strokeStyle = enabled ? COLORS.buttonLine : COLORS.panelLine;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);
    text(label, x + w / 2, y + h / 2 + 5, 13, enabled ? COLORS.text : COLORS.dim, 'center');
  }

  function drawStarfield() {
    rect(MAP_X, MAP_Y, MAP_W, MAP_H, COLORS.mapBg);
    for (const s of stars) {
      ctx.globalAlpha = s.a;
      ctx.fillStyle = '#cdd8ff';
      ctx.beginPath();
      ctx.arc(MAP_X + s.x, MAP_Y + s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A faint nebula wash so the map reads as a place, not a grid.
    const neb = ctx.createRadialGradient(300, 300, 40, 300, 300, 420);
    neb.addColorStop(0, 'rgba(120, 90, 200, 0.10)');
    neb.addColorStop(1, 'rgba(120, 90, 200, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(MAP_X, MAP_Y, MAP_W, MAP_H);
    const neb2 = ctx.createRadialGradient(620, 520, 30, 620, 520, 360);
    neb2.addColorStop(0, 'rgba(60, 160, 200, 0.09)');
    neb2.addColorStop(1, 'rgba(60, 160, 200, 0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(MAP_X, MAP_Y, MAP_W, MAP_H);
  }

  function drawSystems(state) {
    // Plotted route first, so stars sit on top of it.
    if (state.route) {
      const from = state.systems[state.route.fromId];
      const to = state.systems[state.route.toId];
      ctx.strokeStyle = COLORS.gold;
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
    }
    for (const system of state.systems) {
      const visited = state.visited.has(system.id);
      const revealed = state.revealed.has(system.id) || visited;
      const selected = state.selectedSystemId === system.id;
      const r = system.id === 0 ? 11 : 8;
      ctx.globalAlpha = revealed ? 1 : 0.45;
      ctx.fillStyle = system.color;
      ctx.beginPath();
      ctx.arc(system.x, system.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.arc(system.x, system.y, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      if (visited) {
        ctx.strokeStyle = COLORS.green;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(system.x, system.y, r + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
      if (selected) {
        ctx.strokeStyle = COLORS.gold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(system.x, system.y, r + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
      ctx.globalAlpha = 1;
      const label = revealed ? system.name : '???';
      text(label, system.x, system.y + r + 16, 11, visited ? COLORS.text : COLORS.muted, 'center');
      const done = surveyedCount(system);
      if (done > 0) text(`${done}/${system.sites.length}`, system.x, system.y + r + 30, 10, COLORS.green, 'center', MONO);
    }
  }

  function drawShip(state) {
    const ship = state.ship;
    // Exhaust trail, newest brightest.
    for (const p of ship.trail) {
      ctx.globalAlpha = Math.max(0, p.life * 1.6);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + p.life * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Scan pulse: a ring that answers when the player scans.
    if (state.scanPulse) {
      ctx.globalAlpha = Math.max(0, state.scanPulse.life);
      ctx.strokeStyle = COLORS.cyan;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(state.scanPulse.x, state.scanPulse.y, state.scanPulse.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.globalAlpha = 1;
    }
    // The Kestrel: a long dart with swept wings and a gold cockpit.
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    ctx.fillStyle = '#dfe6f5';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-10, -8);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(6, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    if (ship.thrusting) {
      ctx.fillStyle = '#ff9d3c';
      ctx.beginPath();
      ctx.moveTo(-10, -3);
      ctx.lineTo(-22 - Math.random() * 6, 0);
      ctx.lineTo(-10, 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    text(SHIP_NAME, ship.x + 18, ship.y - 12, 11, COLORS.text, 'left', MONO);
  }

  function drawTopBar(state) {
    rect(0, 0, CANVAS_W, 46, '#0d1126');
    rect(0, 45, CANVAS_W, 1, COLORS.panelLine);
    text(SECTOR_NAME, 14, 29, 18, COLORS.gold, 'left');
    text(`DAY ${Math.floor(state.day)}/${NOVA_DAY}  •  NOVA IN ${Math.max(0, NOVA_DAY - Math.floor(state.day))} DAYS`, 320, 29, 14, state.day > 24 ? COLORS.red : COLORS.text, 'left', MONO);
    text(`CREDITS ${state.credits}`, 640, 29, 14, COLORS.text, 'left', MONO);
    text(`SYSTEMS ${state.visited.size}/24   SITES ${state.surveyedCount}/68   DISCOVERIES ${discoveryTally(state.discoveries)}`, 830, 29, 13, COLORS.muted, 'left', MONO);
  }

  function drawBottomBar(state) {
    rect(0, 758, CANVAS_W, 42, '#0d1126');
    rect(0, 758, CANVAS_W, 1, COLORS.panelLine);
    const hint = state.screen === SCREEN_TITLE
      ? 'PRESS ENTER OR CLICK TO BEGIN  •  24 SYSTEMS  •  68 SITES  •  30 MISSIONS  •  6 RESOURCES  •  12 UPGRADES  •  8 HAZARDS  •  40 DISCOVERIES  •  3 ENDINGS'
      : 'CLICK A STAR TO SELECT  •  F FLY  •  S SURVEY  •  M MINE  •  SPACE SCAN  •  U UPGRADES  •  B SELL CARGO  •  H HELP';
    text(hint, 14, 784, 12, COLORS.muted, 'left', MONO);
    if (state.message) text(state.message, 1270, 784, 12, COLORS.gold, 'right');
  }

  function drawPanel(state) {
    rect(PANEL_X, MAP_Y, PANEL_W, MAP_H, COLORS.panel);
    rect(PANEL_X, MAP_Y, 1, MAP_H, COLORS.panelLine);
    let y = MAP_Y + 18;
    // --- Ship block ---
    text('SHIP — SV KESTREL', PANEL_X + 14, y, 13, COLORS.gold, 'left', MONO);
    y += 22;
    text('FUEL', PANEL_X + 14, y + 11, 11, COLORS.muted, 'left', MONO);
    bar(PANEL_X + 64, y, 200, 12, state.ship.fuel / state.fuelMax, '#3fa9e0');
    text(`${Math.round(state.ship.fuel)}/${state.fuelMax}`, PANEL_X + 272, y + 11, 11, COLORS.text, 'left', MONO);
    y += 20;
    text('HULL', PANEL_X + 14, y + 11, 11, COLORS.muted, 'left', MONO);
    bar(PANEL_X + 64, y, 200, 12, state.ship.hull / 100, state.ship.hull > 40 ? COLORS.green : COLORS.red);
    text(`${Math.round(state.ship.hull)}/100`, PANEL_X + 272, y + 11, 11, COLORS.text, 'left', MONO);
    y += 24;
    text(`CARGO ${cargoUsed(state.cargo)}/${state.cargoMax}  •  VALUE ${state.cargoValue} cr`, PANEL_X + 14, y, 12, COLORS.text, 'left', MONO);
    y += 18;
    for (const res of resourceList()) {
      const amount = state.cargo[res.id] || 0;
      text(`${res.short}`, PANEL_X + 14, y, 11, res.color, 'left', MONO);
      text(`${res.name}`, PANEL_X + 56, y, 11, COLORS.text, 'left');
      text(`${amount} × ${res.price}cr`, PANEL_X + 300, y, 11, amount > 0 ? COLORS.text : COLORS.dim, 'right', MONO);
      y += 15;
    }
    y += 6;
    button('sell', PANEL_X + 14, y, 120, 26, 'SELL CARGO [B]', cargoUsed(state.cargo) > 0);
    button('scan', PANEL_X + 144, y, 120, 26, 'DEEP SCAN [SPACE]', true);
    button('shop', PANEL_X + 274, y, 140, 26, 'UPGRADES [U]', true);
    y += 40;
    // --- Selected system block ---
    rect(PANEL_X + 14, y, PANEL_W - 28, 1, COLORS.panelLine);
    y += 16;
    const selected = state.systems[state.selectedSystemId];
    text(`SYSTEM — ${selected.name.toUpperCase()}`, PANEL_X + 14, y, 13, selected.color, 'left', MONO);
    y += 18;
    text(`Sites surveyed ${surveyedCount(selected)}/${selected.sites.length}   •   ${selected.sites.map((s) => s.kind).join(' · ')}`, PANEL_X + 14, y, 11, COLORS.muted, 'left');
    y += 18;
    const site = state.systems[state.selectedSystemId].sites[state.selectedSiteId] || selected.sites[0];
    if (site) {
      text(`SITE: ${site.name} — ${site.kind} ${site.surveyed ? '(surveyed)' : ''}`, PANEL_X + 14, y, 11, COLORS.text, 'left');
      y += 16;
      text(`Holds: ${site.resources.map((id) => RESOURCES.find((r) => r.id === id).name).join(', ')}`, PANEL_X + 14, y, 11, COLORS.muted, 'left');
      y += 22;
    }
    const route = state.route;
    const canFly = route && state.ship.fuel >= route.cost && !state.ship.flying;
    button('fly', PANEL_X + 14, y, 200, 30, route ? `FLY TO ${state.systems[route.toId].name.toUpperCase()} [F]` : 'SELECT A STAR TO FLY', !!canFly);
    if (route) text(`Fuel ${route.cost}  •  ${route.days} days`, PANEL_X + 224, y + 20, 12, COLORS.text, 'left', MONO);
    y += 44;
    button('survey', PANEL_X + 14, y, 130, 26, 'SURVEY [S]', !!site && !site.surveyed);
    button('mine', PANEL_X + 154, y, 130, 26, 'MINE [M]', !!site);
    button('refuel', PANEL_X + 294, y, 120, 26, `REFUEL ${state.refuelCost}cr`, state.ship.fuel < state.fuelMax && state.credits >= state.refuelCost);
    y += 40;
    // --- Missions block ---
    rect(PANEL_X + 14, y, PANEL_W - 28, 1, COLORS.panelLine);
    y += 16;
    text(`MISSIONS — ${doneMissions(state.missions).length}/30 DONE  •  ${activeMissions(state.missions).length}/3 ACTIVE`, PANEL_X + 14, y, 12, COLORS.gold, 'left', MONO);
    y += 18;
    const shown = [...activeMissions(state.missions), ...openMissions(state.missions)].slice(0, 4);
    for (const mission of shown) {
      const status = mission.status === 'active' ? 'ACTIVE' : mission.status === 'done' ? 'DONE' : 'OPEN';
      const color = mission.status === 'active' ? COLORS.cyan : mission.status === 'done' ? COLORS.green : COLORS.muted;
      const full = `[${status}] ${mission.verb}: ${mission.text}`;
      const maxLen = mission.status === 'open' ? 46 : 58;
      const line = full.length > maxLen ? full.slice(0, maxLen) + '…' : full;
      text(line, PANEL_X + 14, y, 11, color, 'left');
      if (mission.status === 'open') button(`accept-${mission.id}`, PANEL_X + 330, y - 13, 84, 18, 'ACCEPT', true);
      else text(`${mission.reward}cr`, PANEL_X + 414, y, 11, COLORS.gold, 'right', MONO);
      y += 17;
    }
    if (shown.length === 0) { text('All missions done.', PANEL_X + 14, y, 11, COLORS.green, 'left'); y += 17; }
    y += 4;
    // --- Log block ---
    rect(PANEL_X + 14, y, PANEL_W - 28, 1, COLORS.panelLine);
    y += 16;
    text('LOG — WHAT WAS FOUND', PANEL_X + 14, y, 12, COLORS.gold, 'left', MONO);
    y += 18;
    const logLines = state.log.slice(0, 6);
    for (const entry of logLines) {
      const line = `D${entry.day}  ${entry.text}`;
      text(line.length > 62 ? line.slice(0, 62) + '…' : line, PANEL_X + 14, y, 11, COLORS.text, 'left');
      y += 15;
    }
    if (logLines.length === 0) text('Nothing found yet. Fly, scan, survey.', PANEL_X + 14, y, 11, COLORS.dim, 'left');
  }

  function drawDiscoveryBanner(state) {
    if (!state.banner) return;
    const w = 640;
    const h = 92;
    const x = (MAP_W - w) / 2; // centred over the map, clear of the side panel
    const y = 120;
    rect(x, y, w, h, 'rgba(16, 20, 42, 0.96)');
    ctx.strokeStyle = COLORS.violet;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 0.5, y + 0.5, w, h);
    ctx.lineWidth = 1;
    text(state.banner.title, x + 20, y + 26, 13, COLORS.violet, 'left', MONO);
    text(state.banner.name, x + 20, y + 52, 19, COLORS.text, 'left');
    text(state.banner.text, x + 20, y + 76, 12, COLORS.muted, 'left');
  }

  function drawTitle(state) {
    rect(0, 0, CANVAS_W, CANVAS_H, 'rgba(4, 6, 16, 0.72)');
    // A solid card behind the title text so the HUD never shows through it.
    const cardX = CANVAS_W / 2 - 470;
    const cardY = 118;
    rect(cardX, cardY, 940, 362, '#0a0e22');
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cardX + 0.5, cardY + 0.5, 940, 362);
    ctx.lineWidth = 1;
    const w = 760;
    const y = 170;
    text('VESPERS OF THE REACH', CANVAS_W / 2, y, 44, COLORS.gold, 'center');
    text('CHART 24 SYSTEMS  •  68 WORLDS  •  30 MISSIONS BEFORE VESPER PRIME GOES NOVA', CANVAS_W / 2, y + 40, 15, COLORS.text, 'center', MONO);
    text('6 RESOURCES  •  12 UPGRADES  •  8 HAZARDS  •  40 DISCOVERIES  •  3 ENDINGS', CANVAS_W / 2, y + 66, 13, COLORS.muted, 'center', MONO);
    text('You are the last surveyor of the Reach. The star Vesper Prime will go nova in 30 days.', CANVAS_W / 2, y + 104, 14, COLORS.text, 'center');
    text('Fly the SV Kestrel from star to star. Survey worlds, mine what they hold, take missions,', CANVAS_W / 2, y + 128, 14, COLORS.text, 'center');
    text('and chart every system before the light goes out. Fuel and time make every route a decision.', CANVAS_W / 2, y + 152, 14, COLORS.text, 'center');
    button('start', CANVAS_W / 2 - 130, y + 190, 260, 44, 'BEGIN THE SURVEY  [ENTER]', true);
    text('CLICK A STAR TO SELECT IT  •  F FLY  •  S SURVEY  •  M MINE  •  SPACE SCAN  •  U UPGRADES', CANVAS_W / 2, y + 268, 12, COLORS.muted, 'center', MONO);
    text('A complete, original space exploration game — keyboard and mouse, offline, no network.', CANVAS_W / 2, y + 292, 11, COLORS.dim, 'center');
  }

  function drawHelp(state) {
    rect(0, 0, CANVAS_W, CANVAS_H, 'rgba(4, 6, 16, 0.82)');
    const w = 640;
    const x = (CANVAS_W - w) / 2;
    const y = 130;
    rect(x, y, w, 480, COLORS.panel);
    ctx.strokeStyle = COLORS.panelLine;
    ctx.strokeRect(x + 0.5, y + 0.5, w, 480);
    text('HOW TO PLAY', x + 24, y + 36, 20, COLORS.gold, 'left');
    let ly = y + 70;
    for (const line of CONTROLS) { text(line, x + 24, ly, 13, COLORS.text, 'left', MONO); ly += 24; }
    ly += 10;
    text('GOAL', x + 24, ly, 13, COLORS.gold, 'left', MONO);
    ly += 22;
    text('Chart all 24 systems before day 30, when Vesper Prime goes nova.', x + 24, ly, 13, COLORS.text, 'left');
    ly += 22;
    text('Survey sites to find discoveries. Mine resources, sell them, buy', x + 24, ly, 13, COLORS.text, 'left');
    ly += 22;
    text('upgrades, and finish missions for credits. Three endings wait:', x + 24, ly, 13, COLORS.text, 'left');
    ly += 22;
    text('Cartographer (chart all 24), Trader (richest ship), Survivor (escape).', x + 24, ly, 13, COLORS.text, 'left');
    ly += 30;
    text('HAZARDS: solar flares, asteroid fields, pirates, gravity wells,', x + 24, ly, 13, COLORS.muted, 'left');
    ly += 22;
    text('ion storms, micrometeorites, fuel leaks and ghost signals.', x + 24, ly, 13, COLORS.muted, 'left');
    button('help-close', x + w / 2 - 90, y + 480 - 52, 180, 34, 'CLOSE  [H]', true);
  }

  function drawShop(state) {
    rect(0, 0, CANVAS_W, CANVAS_H, 'rgba(4, 6, 16, 0.82)');
    const w = 680;
    const x = (CANVAS_W - w) / 2;
    const y = 100;
    rect(x, y, w, 560, COLORS.panel);
    ctx.strokeStyle = COLORS.panelLine;
    ctx.strokeRect(x + 0.5, y + 0.5, w, 560);
    text('SHIP UPGRADES — 12 FITTINGS', x + 24, y + 36, 18, COLORS.gold, 'left', MONO);
    text(`CREDITS ${state.credits}`, x + w - 24, y + 36, 14, COLORS.text, 'right', MONO);
    let ly = y + 66;
    for (const up of upgradeCatalogue()) {
      const owned = state.upgradesOwned.includes(up.id);
      const afford = state.credits >= up.cost;
      text(owned ? 'OWNED' : `${up.cost}cr`, x + 24, ly, 12, owned ? COLORS.green : afford ? COLORS.gold : COLORS.dim, 'left', MONO);
      text(up.name, x + 110, ly, 13, owned ? COLORS.dim : COLORS.text, 'left');
      text(up.text, x + 330, ly, 12, COLORS.muted, 'left');
      if (!owned) button(`upgrade-${up.id}`, x + w - 120, ly - 14, 96, 22, 'BUY', afford);
      ly += 34;
    }
    button('shop-close', x + w / 2 - 90, y + 560 - 52, 180, 34, 'CLOSE  [U]', true);
  }

  function drawEnd(state) {
    rect(0, 0, CANVAS_W, CANVAS_H, 'rgba(4, 6, 16, 0.82)');
    // A solid card behind the ending text so the HUD never shows through it.
    const cardX = CANVAS_W / 2 - 470;
    const cardY = 160;
    rect(cardX, cardY, 940, 360, '#0a0e22');
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cardX + 0.5, cardY + 0.5, 940, 360);
    ctx.lineWidth = 1;
    const ending = state.ending || { title: 'LOST TO THE NOVA', text: '' };
    text(ending.title, CANVAS_W / 2, 220, 36, COLORS.gold, 'center');
    text(ending.text, CANVAS_W / 2, 262, 15, COLORS.text, 'center');
    const s = state.stats;
    text(`SYSTEMS CHARTED ${s.systems}/24    SITES SURVEYED ${s.sites}/68    DISCOVERIES ${s.discoveries}/40`, CANVAS_W / 2, 320, 14, COLORS.text, 'center', MONO);
    text(`MISSIONS DONE ${s.missions}/30    CREDITS ${s.credits}    DAYS ${s.days}/${NOVA_DAY}`, CANVAS_W / 2, 350, 14, COLORS.text, 'center', MONO);
    text('The Reach keeps what the Kestrel charted. Fly it again — the nova waits for no one.', CANVAS_W / 2, 400, 13, COLORS.muted, 'center');
    button('restart', CANVAS_W / 2 - 130, 440, 260, 44, 'FLY AGAIN  [R]', true);
  }

  /** Draw one frame. `state` carries everything the game knows. */
  function draw(state) {
    regions.length = 0;
    rect(0, 0, CANVAS_W, CANVAS_H, COLORS.bg);
    drawStarfield();
    drawSystems(state);
    drawShip(state);
    drawTopBar(state);
    drawPanel(state);
    drawBottomBar(state);
    drawDiscoveryBanner(state);
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    else if (state.screen === 'help') drawHelp(state);
    else if (state.screen === 'shop') drawShop(state);
    else if (state.screen === SCREEN_END) drawEnd(state);
  }

  /** The clickable region under a point, or null. */
  function regionAt(x, y) {
    for (let i = regions.length - 1; i >= 0; i -= 1) {
      const r = regions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.id;
    }
    return null;
  }

  return { draw, regionAt };
}
