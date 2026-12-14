// Deterministic screenshot states (?shot=hook|bite|catch|shop&seed=lantern).
// Each is a real game state built through the same fields the rules use,
// so the screenshots show exactly what a player sees.
import { SPECIES } from './species.js';
import { WATER_Y, ripple, splash } from './state.js';

const byId = (id) => SPECIES.find(s => s.id === id);
function aCatch(id, kg, value, clock) {
  return { species: byId(id), kg, value, spot: 0, clock };
}
function aDaySoFar(g) {
  g.screen = 'play'; g.coins = 148; g.earned = 186; g.casts = 14; g.hooked = 11; g.landed = 9;
  g.bait = 2; g.baitCount = [Infinity, 3, 4, 0]; g.rod = 1; g.line = 1;
  g.log = [
    aCatch('perch', 0.84, 9, '07:12'), aCatch('trout', 1.62, 24, '07:48'),
    aCatch('minnow', 0.21, 3, '08:05'), aCatch('koi', 2.31, 68, '08:31'),
    aCatch('bluegill', 0.55, 8, '11:20'), aCatch('pike', 3.84, 57, '12:44'),
    aCatch('catfish', 3.12, 31, '16:02'), aCatch('trout', 2.05, 29, '16:40'),
    aCatch('eel', 1.94, 104, '18:12'),
  ];
  g.creel = g.log.slice(5);
  g.seen = new Set(g.log.map(c => c.species.id));
  g.shadows = [
    { x: 700, y: WATER_Y + 96, dir: 1, sp: 20, s: 0.9, ph: 0 },
    { x: 980, y: WATER_Y + 150, dir: -1, sp: 26, s: 1.05, ph: 2 },
    { x: 560, y: WATER_Y + 180, dir: 1, sp: 16, s: 0.65, ph: 4 },
  ];
  ripple(g, 760, WATER_Y + 10); ripple(g, 1040, WATER_Y + 16);
}

export function applyShot(g, shot) {
  g.time = 3.7;
  aDaySoFar(g);
  if (shot === 'title') { g.screen = 'title'; g.spot = 2; g.clock = 18.6; return; }
  if (shot === 'bite') {
    g.spot = 0; g.clock = 7.4; g.phase = 'waiting';
    g.bobber = { x: 856, y: WATER_Y + 6, tx: 856, ty: WATER_Y + 6, dip: 26 };
    g.fish = { species: byId('koi'), state: 'bite', x: 890, y: WATER_Y + 36, dir: -1, wobble: 2.2 };
    splash(g, 856, WATER_Y + 4, 22, 1.15);
    g.message = 'NOW! Click or Space!'; g.messageT = 9;
    return;
  }
  if (shot === 'catch') {
    g.spot = 2; g.clock = 19.1; g.phase = 'caught';
    g.lastCatch = aCatch('golden', 1.18, 342, '19:06');
    g.newSpecies = true; g.seen.add('golden');
    g.floaters.push({ x: 430, y: WATER_Y - 96, text: '+342c', t: 0.2, color: '#ffd94d' });
    splash(g, 430, WATER_Y + 2, 30, 1.6);
    return;
  }
  if (shot === 'shop') {
    g.spot = 2; g.clock = 18.4; g.phase = 'aim'; g.screen = 'shop';
    g.message = ''; g.messageT = 0;
    return;
  }
  // hook (cover): dusk at the pier, an Ember Koi thrashing on the line
  g.spot = 2; g.clock = 18.7; g.phase = 'reeling';
  g.bobber = { x: 820, y: WATER_Y + 6, tx: 820, ty: WATER_Y + 6, dip: 0 };
  g.fight = { species: byId('koi'), dist: 0.54, tension: 67, stamina: 0.58,
    runT: 2, running: 0, snapT: 0, x: 820, y: WATER_Y + 26, thrash: 4.4, reelClick: 0 };
  splash(g, 820, WATER_Y + 4, 26, 1.4);
  g.message = 'Hooked! An Ember Koi — hold to reel, ease off when it runs!';
  g.messageT = 9;
}
