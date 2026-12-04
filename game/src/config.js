// config.js — every constant, name and content table for Vespers of the Reach.
// One job: hold the game's fiction and numbers so the other files stay logic-only.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const MAP_X = 0;
export const MAP_Y = 46;
export const MAP_W = 836;
export const MAP_H = 712;
export const PANEL_X = 836;
export const PANEL_W = 444;

export const NOVA_DAY = 30; // Vesper Prime goes nova at the end of day 30.
export const SYSTEM_COUNT = 24;
export const SITE_COUNT = 68;
export const MISSION_COUNT = 30;
export const DISCOVERY_COUNT = 40;
export const UPGRADE_COUNT = 12;
export const HAZARD_COUNT = 8;

export const SECTOR_NAME = 'THE VESPER REACH';
export const SHIP_NAME = 'SV KESTREL';
export const SHIP_CALLSIGN = 'Wayfarer-class survey skiff';
export const NOVA_NAME = 'the Nova of Vesper Prime';
export const HOME_SYSTEM = 'Vesper Prime';

// Six resources the Reach trades in. price is the base credit value per unit.
export const RESOURCES = [
  { id: 'he3', name: 'Helium-3', short: 'He-3', price: 12, color: '#7fd4ff' },
  { id: 'titanium', name: 'Titanium Ore', short: 'Ti', price: 18, color: '#c9d4de' },
  { id: 'ice', name: 'Water Ice', short: 'H2O', price: 9, color: '#9fe8ff' },
  { id: 'xeno', name: 'Xenocrystal', short: 'Xe', price: 40, color: '#c78bff' },
  { id: 'bio', name: 'Bio Spores', short: 'Bio', price: 26, color: '#8dff9e' },
  { id: 'relic', name: 'Dark Relic', short: 'Rel', price: 75, color: '#ffb347' },
];

// The 24 star systems of the Reach. Vesper Prime is the home star at the centre;
// the rest are placed by starMap.js around it. kind drives the system's colour.
export const SYSTEMS = [
  { name: 'Vesper Prime', kind: 'home', color: '#ffd27f' },
  { name: "Kestrel's Rest", kind: 'yellow', color: '#ffe9a8' },
  { name: 'Mirell', kind: 'choir', color: '#c78bff' },
  { name: 'Tarnow Deep', kind: 'red', color: '#ff8a7a' },
  { name: 'Halcyon Drift', kind: 'blue', color: '#7fb8ff' },
  { name: 'The Pale Choir', kind: 'choir', color: '#e8d5ff' },
  { name: 'Ashen Veil', kind: 'red', color: '#ff9d6e' },
  { name: 'Copper Reach', kind: 'yellow', color: '#ffb347' },
  { name: 'Lumen Fall', kind: 'blue', color: '#9fe8ff' },
  { name: 'The Gloaming', kind: 'dark', color: '#8a7fd4' },
  { name: 'Sable March', kind: 'dark', color: '#a89ec9' },
  { name: 'Icarus Shelf', kind: 'yellow', color: '#ffe08a' },
  { name: 'The Hollow', kind: 'dark', color: '#7d8aa8' },
  { name: 'Brine Star', kind: 'blue', color: '#6fd3e7' },
  { name: "Ostran's Gate", kind: 'red', color: '#ff7a5c' },
  { name: 'The Long Dark', kind: 'dark', color: '#5f6b8a' },
  { name: 'Meridian Cross', kind: 'yellow', color: '#fff3b0' },
  { name: 'Voss Anchorage', kind: 'blue', color: '#8ec9ff' },
  { name: 'The Shattered Crown', kind: 'red', color: '#ff6e8a' },
  { name: 'Emberlight', kind: 'yellow', color: '#ffc46b' },
  { name: 'The Quiet', kind: 'dark', color: '#9aa3b8' },
  { name: 'Nadir Point', kind: 'blue', color: '#7aa8ff' },
  { name: 'The Waking Sea', kind: 'blue', color: '#6fe0c3' },
  { name: 'The Far Lantern', kind: 'yellow', color: '#ffe9c4' },
];

// Site kinds and the resources they can hold.
export const SITE_KINDS = [
  { kind: 'Terran World', resources: ['bio', 'ice'], color: '#7fd48a' },
  { kind: 'Ocean World', resources: ['ice', 'bio'], color: '#5fb8e8' },
  { kind: 'Desert World', resources: ['titanium', 'he3'], color: '#e8b96a' },
  { kind: 'Ice World', resources: ['ice', 'titanium'], color: '#cfe8ff' },
  { kind: 'Gas Giant', resources: ['he3', 'he3'], color: '#e8a86a' },
  { kind: 'Moon', resources: ['titanium', 'ice'], color: '#c9c9c9' },
  { kind: 'Freeport Station', resources: ['titanium', 'xeno'], color: '#ffd27f' },
  { kind: 'Old Ruin', resources: ['relic', 'xeno'], color: '#c78bff' },
  { kind: 'Anomaly', resources: ['relic', 'he3'], color: '#ff7ad9' },
  { kind: 'Asteroid Field', resources: ['titanium', 'xeno'], color: '#a89ec9' },
  { kind: 'Derelict', resources: ['relic', 'titanium'], color: '#8a94a8' },
  { kind: 'Comet', resources: ['ice', 'he3'], color: '#9fe8ff' },
];

// 40 named discoveries. The first time a surveyor reaches the matching site,
// the discovery lands in the log and changes what the next move should be.
export const DISCOVERIES = [
  { name: 'The Choir Stones of Mirell', text: 'Singing monoliths that answer a scan in harmony.' },
  { name: 'Vesper Prime Flare Archive', text: 'A century of flare data, etched in glass by monks.' },
  { name: 'The Hollow Choir', text: 'A dead station still broadcasting a lullaby.' },
  { name: 'Brine Star Salt Cathedrals', text: 'Cathedrals grown from salt, older than the Reach.' },
  { name: 'Ostran Gate Keystone', text: 'A keystone that hums when the Gate is near.' },
  { name: 'The Long Dark Beacon', text: 'A beacon lit by no one, for no one, still burning.' },
  { name: 'Meridian Cross Charts', text: 'Star charts drawn by a cartographer who never returned.' },
  { name: 'Voss Anchorage Drydock', text: 'A drydock that builds ships from wreckage alone.' },
  { name: 'The Shattered Crown Jewels', text: 'Xenocrystals the size of fists, still warm.' },
  { name: 'Emberlight Ember Moths', text: 'Moths that eat starlight and glow like lanterns.' },
  { name: 'The Quiet Garden', text: 'A garden growing in vacuum, tended by machines.' },
  { name: 'Nadir Point Null Well', text: 'A well where gravity forgets which way is down.' },
  { name: 'The Waking Sea Tide', text: 'A sea that wakes once a century and remembers ships.' },
  { name: 'The Far Lantern Keeper', text: 'A keeper who has kept the light for four hundred years.' },
  { name: 'Tarnow Deep Black Reef', text: 'A reef of black coral drinking the red sun.' },
  { name: 'Halcyon Drift Driftwood Fleet', text: 'A fleet of wooden ships, sailing the void.' },
  { name: 'Ashen Veil Ash Scribes', text: 'Scribes writing the nova down before it happens.' },
  { name: 'Copper Reach Copper Choir', text: 'Copper bells that ring when the wind is right.' },
  { name: 'Lumen Fall Light Falls', text: 'Waterfalls of light, falling up into the dark.' },
  { name: 'The Gloaming Gloam Moths', text: 'Moths that carry the last light of dying suns.' },
  { name: 'Sable March Marching Stones', text: 'Stones that walk, one step a year, toward home.' },
  { name: 'Icarus Shelf Wax Wings', text: 'Wings of wax, folded, waiting for a second sun.' },
  { name: "Kestrel's Rest Roost", text: 'The first nest the Kestrel ever came home to.' },
  { name: 'Solace Bell', text: 'A bell that rings once for every lost ship.' },
  { name: 'The Pale Choir Pale Hymn', text: 'A hymn in a language no living throat can sing.' },
  { name: 'The Waking Sea Sleeper', text: 'Something asleep under the sea, dreaming of stars.' },
  { name: 'Vesper Prime Nova Seed', text: 'A seed of the coming nova, cold and patient.' },
  { name: 'Mirell Deep', text: 'A deep that answers every question with a song.' },
  { name: 'Tarnow Heart', text: 'A heart of iron, still beating under the deep.' },
  { name: 'Halcyon Bell', text: 'A bell that only rings in calm weather.' },
  { name: 'Veil Weaver', text: 'A weaver stitching the veil back together.' },
  { name: 'Copper Heart', text: 'A heart of copper, warm as a forge.' },
  { name: 'Lumen Well', text: 'A well of light, deep enough to fall into.' },
  { name: 'Gloam Star', text: 'A star that shines only for those who are lost.' },
  { name: 'Sable Standard', text: 'A standard planted by a march that never ended.' },
  { name: 'Icarus Feather', text: 'A feather that never fell, still falling.' },
  { name: 'Hollow King', text: 'A king with no kingdom, ruling the hollow.' },
  { name: 'Brine Pearl', text: 'A pearl the size of a moon, still growing.' },
  { name: 'Gatekeeper', text: 'A gatekeeper who asks only one question.' },
  { name: 'Dark Lantern', text: 'A lantern that burns dark, lighting nothing.' },
];

// 12 ship upgrades, bought at any Freeport Station with credits.
export const UPGRADES = [
  { id: 'tank2', name: 'Fuel Tank Mk II', cost: 220, text: '+60 max fuel', apply: { fuelMax: 60 } },
  { id: 'tank3', name: 'Fuel Tank Mk III', cost: 520, text: '+90 max fuel', apply: { fuelMax: 90 } },
  { id: 'engine2', name: 'Ion Engine Mk II', cost: 300, text: 'Flights cost 25% less fuel', apply: { fuelSave: 0.25 } },
  { id: 'engine3', name: 'Ion Engine Mk III', cost: 640, text: 'Flights cost 40% less fuel', apply: { fuelSave: 0.4 } },
  { id: 'scanner2', name: 'Deep Scanner', cost: 260, text: 'Surveys find +1 resource', apply: { surveyBonus: 1 } },
  { id: 'scanner3', name: 'Long-Range Scanner', cost: 580, text: 'Scan reveals 2 extra systems', apply: { scanRange: 2 } },
  { id: 'shield2', name: 'Shield Plating', cost: 280, text: 'Hazards hurt 50% less', apply: { shield: 0.5 } },
  { id: 'cargo2', name: 'Cargo Racks', cost: 240, text: '+40 cargo space', apply: { cargoMax: 40 } },
  { id: 'cargo3', name: 'Cargo Hold Mk II', cost: 500, text: '+60 cargo space', apply: { cargoMax: 60 } },
  { id: 'scoop', name: 'Bussard Scoop', cost: 340, text: 'Refuel 8 per system visited', apply: { scoop: 8 } },
  { id: 'nav', name: 'Nav Computer', cost: 420, text: 'Routes show exact fuel cost', apply: { nav: true } },
  { id: 'medbay', name: 'Medbay & Repair', cost: 380, text: 'Hull repairs 10 per day', apply: { repair: 10 } },
];

// 8 hazards that can strike on a flight or a survey.
export const HAZARDS = [
  { id: 'flare', name: 'Solar Flare', text: 'A flare from the local star scorches the hull.', fuel: 0, hull: 14 },
  { id: 'asteroids', name: 'Asteroid Field', text: 'Rocks the size of houses, coming fast.', fuel: 6, hull: 10 },
  { id: 'pirates', name: 'Pirate Ambush', text: 'Raiders demand cargo or take it by force.', fuel: 0, hull: 8, cargo: true },
  { id: 'gravity', name: 'Gravity Well', text: 'A dead star pulls the Kestrel off course.', fuel: 12, hull: 4 },
  { id: 'ion', name: 'Ion Storm', text: 'The storm blinds the sensors and fries the coils.', fuel: 8, hull: 6 },
  { id: 'micro', name: 'Micrometeorites', text: 'A rain of grit, too small to dodge, too fast to ignore.', fuel: 0, hull: 9 },
  { id: 'leak', name: 'Fuel Leak', text: 'A cracked line vents fuel into the dark.', fuel: 16, hull: 0 },
  { id: 'ghost', name: 'Ghost Signal', text: 'A signal from a ship that died a century ago.', fuel: 4, hull: 0, discovery: true },
];

// Mission templates: 30 missions are dealt from these kinds.
export const MISSION_KINDS = [
  { kind: 'deliver', verb: 'Deliver', text: 'Carry {n} {res} to {place}' },
  { kind: 'survey', verb: 'Survey', text: 'Survey {n} sites in {place}' },
  { kind: 'chart', verb: 'Chart', text: 'Chart the system {place} before the nova' },
  { kind: 'scan', verb: 'Scan', text: 'Scan the anomaly at {place}' },
  { kind: 'rescue', verb: 'Rescue', text: 'Reach the derelict at {place} and bring its crew home' },
  { kind: 'mine', verb: 'Mine', text: 'Mine {n} {res} anywhere in the Reach' },
];

export const ENDINGS = {
  cartographer: { title: 'CARTOGRAPHER OF THE REACH', text: 'Every system charted before the nova. The Reach will remember the Kestrel.' },
  trader: { title: 'THE RICHEST SHIP IN THE REACH', text: 'The nova took the stars, but the Kestrel took the fortune.' },
  survivor: { title: 'THE LAST LIGHT OUT', text: 'The Kestrel slipped the nova by a day and a prayer.' },
  lost: { title: 'LOST TO THE NOVA', text: 'Vesper Prime went nova with the Kestrel still among the stars.' },
};

export const CONTROLS = [
  'Click a star: select system',
  'F: fly the plotted course',
  'S: survey a site   M: mine it',
  'Space: deep scan   U: upgrades',
  'R: restart   H: help',
];
