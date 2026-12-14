// Lantern Tide — game state and rules: cast, wait, read the bite,
// fight the fish on tension, land it, sell it, upgrade, beat the dusk.
import { SPECIES, BAITS, RODS, LINES, SPOTS, DAY_GOAL, DAY_START, DAY_END, DAY_SECONDS } from './species.js';
import { makeRng, range } from './random.js';
import { sfx } from './audio.js';

export const W = 1280, H = 720, WATER_Y = 452;
export const ANGLER = { x: 238, y: 446 };          // feet on the dock
export const ROD_TIP = { x: 372, y: 268 };         // resting rod tip

export function newGame(seed) {
  const rng = makeRng(seed);
  return {
    rng, seed, time: 0, screen: 'title',        // title | play | shop | dayend
    phase: 'aim',                                // aim | charging | flying | waiting | reeling | caught
    spot: 0, clock: DAY_START, coins: 25, earned: 0,
    bait: 0, baitCount: [Infinity, 0, 0, 0], rod: 0, line: 0,
    creel: [], log: [], seen: new Set(), casts: 0, hooked: 0, landed: 0,
    aim: { x: 820, y: WATER_Y }, power: 0, chargeDir: 1,
    bobber: null, fish: null, shadows: [], ripples: [], splashes: [], floaters: [],
    waitT: 0, biteAt: 0, nibblesLeft: 0, biteWindow: 0, message: '', messageT: 0,
    fight: null, lastCatch: null, newSpecies: false, dayOver: false,
    buttons: [], muted: false, help: false,
  };
}

export const clockText = (g) => {
  const h = Math.floor(g.clock), m = Math.floor((g.clock - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};
export const creelValue = (g) => g.creel.reduce((s, c) => s + c.value, 0);

function say(g, text, secs = 2.6) { g.message = text; g.messageT = secs; }
export function ripple(g, x, y, big = false) {
  g.ripples.push({ x, y, r: big ? 10 : 4, max: big ? 90 : 42, a: 0.75 });
}
export function splash(g, x, y, n = 16, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (g.rng() - 0.5) * 1.5, v = range(g.rng, 90, 260) * power;
    g.splashes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: range(g.rng, 0.35, 0.7) });
  }
  ripple(g, x, y, power > 1);
}

// Which fish is out there? Spot, hour and bait all bend the odds.
export function rollSpecies(g) {
  const bait = BAITS[g.bait];
  const pool = SPECIES.filter(s => s.spots.includes(g.spot)).map(s => {
    const inHours = g.clock >= s.hours[0] && g.clock <= s.hours[1];
    let w = [100, 42, 16, 5, 1.1][s.rarity];
    w *= inHours ? 1.7 : 0.35;
    w *= 1 + bait.luck * s.rarity * 0.55;              // fancy bait, fancy fish
    if (s.id === 'golden' && g.bait < 2) w *= 0.25;    // it wants a light to follow
    return { s, w };
  });
  let total = pool.reduce((a, p) => a + p.w, 0), roll = g.rng() * total;
  for (const p of pool) { roll -= p.w; if (roll <= 0) return p.s; }
  return pool[0].s;
}

export function startCharge(g) {
  if (g.phase !== 'aim') return;
  g.phase = 'charging'; g.power = 0; g.chargeDir = 1;
}

export function releaseCast(g) {
  if (g.phase !== 'charging') return;
  const rodBonus = 1 + g.rod * 0.12;
  const dist = (0.25 + g.power * 0.75) * rodBonus;              // 0..~1.2 of the lake
  const tx = 470 + dist * 700;
  g.phase = 'flying'; g.casts++;
  g.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx, ty: WATER_Y + 6, t: 0,
               dur: 0.55 + g.power * 0.45, peak: 130 + g.power * 150, dip: 0 };
  sfx.cast();
  say(g, g.power > 0.92 ? 'A mighty cast — deep water!' : g.power < 0.3 ? 'A short cast, close to the dock.' : '');
}

function landBobber(g) {
  const b = g.bobber; b.x = b.tx; b.y = b.ty;
  splash(g, b.x, b.y, 14, 0.8); sfx.splash();
  g.phase = 'waiting'; g.waitT = 0;
  const bait = BAITS[g.bait];
  if (g.bait > 0) { g.baitCount[g.bait]--; if (g.baitCount[g.bait] <= 0) g.bait = 0; }
  const deepBonus = (b.tx - 470) / 700;                          // farther = rarer, slower
  g.biteAt = range(g.rng, 2.2, 5.5) / bait.bite;
  g.nibblesLeft = 1 + Math.floor(g.rng() * 3);
  g.fish = { species: rollSpecies(g), state: 'approach', x: b.x + range(g.rng, 160, 320),
             y: WATER_Y + range(g.rng, 46, 120), dir: -1, wobble: g.rng() * 9 };
  if (deepBonus > 0.8 && g.rng() < 0.35) g.fish.species = rollSpecies(g); // deep reroll
  g.shadows = Array.from({ length: 3 }, (_, i) => ({
    x: range(g.rng, 520, 1180), y: WATER_Y + range(g.rng, 40, 190),
    dir: g.rng() < 0.5 ? -1 : 1, sp: range(g.rng, 14, 34), s: range(g.rng, 0.5, 1.1), ph: i * 2.1 }));
  say(g, 'Watch the bobber… nibbles are lies, the plunge is truth.');
}

export function pressAction(g) {
  // One button (click / Space) drives the whole loop, phase by phase.
  if (g.screen === 'title') { g.screen = 'play'; say(g, 'Hold to charge your cast, release to throw.'); return; }
  if (g.screen !== 'play') return;
  if (g.phase === 'aim') startCharge(g);
  else if (g.phase === 'waiting') tryHook(g);
  else if (g.phase === 'caught') keepCatch(g);
}

export function tryHook(g) {
  const f = g.fish; if (!f) return;
  if (f.state === 'bite') {
    g.hooked++; sfx.hook();
    const sp = f.species;
    splash(g, g.bobber.x, WATER_Y + 4, 30, 1.5);
    g.phase = 'reeling';
    g.fight = { species: sp, dist: 0.55 + (g.bobber.tx - 470) / 1400, tension: 42,
      stamina: 0.55 + sp.rarity * 0.45 + g.rng() * 0.3, runT: range(g.rng, 1.2, 2.6),
      running: 0, snapT: 0, x: g.bobber.x, y: WATER_Y + 26, thrash: 0, reelClick: 0 };
    say(g, `Hooked! A ${sp.name} — hold to reel, ease off when it runs!`, 3.2);
  } else if (f.state === 'nibble' || f.state === 'approach') {
    splash(g, g.bobber.x, WATER_Y + 4, 10, 0.7); sfx.splash();
    say(g, 'Too soon — you scared it off. Wait for the plunge!');
    endCast(g);
  }
}

function endCast(g) {
  g.phase = 'aim'; g.bobber = null; g.fish = null; g.fight = null; g.power = 0;
}

export function landFish(g) {
  const sp = g.fight.species;
  const kg = range(g.rng, sp.kg[0], sp.kg[1]);
  const sizeFrac = (kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]);
  const value = Math.max(1, Math.round(sp.value * (0.55 + sizeFrac * 1.1)));
  g.lastCatch = { species: sp, kg, value, spot: g.spot, clock: clockText(g) };
  g.newSpecies = !g.seen.has(sp.id); g.seen.add(sp.id);
  g.landed++; g.phase = 'caught'; g.fight = null;
  splash(g, 430, WATER_Y + 2, 36, 1.7); sfx.catch(sp.rarity);
  g.floaters.push({ x: 430, y: WATER_Y - 90, text: `+${value}c`, t: 0, color: '#ffd94d' });
}

export function keepCatch(g) {
  if (!g.lastCatch) return;
  g.creel.push(g.lastCatch); g.log.push(g.lastCatch); g.lastCatch = null;
  endCast(g);
  say(g, `In the creel: ${g.creel.length} fish worth ${creelValue(g)}c. Tab opens the log & shop.`);
}

export function releaseCatch(g) {
  if (!g.lastCatch) return;
  g.log.push({ ...g.lastCatch, released: true }); g.lastCatch = null;
  g.coins += 5; g.earned += 5; endCast(g);
  say(g, 'Released with thanks. The lake tips you 5c in luck.');
}

export function sellCreel(g) {
  const v = creelValue(g);
  if (!v) { sfx.deny(); say(g, 'The creel is empty.'); return; }
  g.coins += v; g.earned += v; g.creel = []; sfx.coin();
  say(g, `Sold the day's catch for ${v}c. Earned ${g.earned}c of ${DAY_GOAL}c.`);
}

export function buyBait(g, i) {
  const b = BAITS[i];
  if (i === 0) { g.bait = 0; return; }
  if (g.coins < b.price) { sfx.deny(); say(g, `Not enough coins for ${b.name}.`); return; }
  g.coins -= b.price; g.baitCount[i] += 5; g.bait = i; sfx.coin();
  say(g, `Bought 5 × ${b.name}.`);
}
export function buyGear(g, kind) {
  const list = kind === 'rod' ? RODS : LINES, cur = kind === 'rod' ? g.rod : g.line;
  const next = list[cur + 1];
  if (!next) { sfx.deny(); say(g, 'Already the finest gear on the lake.'); return; }
  if (g.coins < next.price) { sfx.deny(); say(g, `${next.name} costs ${next.price}c.`); return; }
  g.coins -= next.price; if (kind === 'rod') g.rod++; else g.line++; sfx.coin();
  say(g, `Bought the ${next.name}!`);
}

export function changeSpot(g, i) {
  if (g.spot === i || g.phase !== 'aim') return;
  g.spot = i; g.shadows = [];
  say(g, `${SPOTS[i].name} — ${SPOTS[i].tag}.`);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function update(g, dt, input) {
  g.time += dt;
  if (g.messageT > 0) g.messageT -= dt;
  for (const r of g.ripples) { r.r += dt * 46; r.a -= dt * 0.55; }
  g.ripples = g.ripples.filter(r => r.a > 0 && r.r < r.max + 30);
  for (const s of g.splashes) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 620 * dt; s.life -= dt; }
  g.splashes = g.splashes.filter(s => s.life > 0);
  for (const f of g.floaters) { f.y -= dt * 34; f.t += dt; }
  g.floaters = g.floaters.filter(f => f.t < 1.8);
  for (const sh of g.shadows) {
    sh.x += sh.dir * sh.sp * dt;
    if (sh.x < 480) sh.dir = 1; if (sh.x > 1220) sh.dir = -1;
  }
  if (g.screen !== 'play') return;

  if (!g.dayOver) {
    g.clock += dt * (DAY_END - DAY_START) / DAY_SECONDS;
    if (g.clock >= DAY_END) {
      g.clock = DAY_END; g.dayOver = true; g.screen = 'dayend'; endCast(g);
      if (creelValue(g)) sellCreel(g);
    }
  }

  if (g.phase === 'charging') {
    g.power += g.chargeDir * dt * 0.85;
    if (g.power >= 1) { g.power = 1; g.chargeDir = -1; }
    if (g.power <= 0) { g.power = 0; g.chargeDir = 1; }
  }
  if (g.phase === 'flying' && g.bobber) {
    const b = g.bobber; b.t += dt / b.dur;
    if (b.t >= 1) landBobber(g);
    else {
      b.x = ROD_TIP.x + (b.tx - ROD_TIP.x) * b.t;
      b.y = ROD_TIP.y + (b.ty - ROD_TIP.y) * b.t - Math.sin(b.t * Math.PI) * b.peak;
    }
  }
  if (g.phase === 'waiting' && g.fish && g.bobber) {
    const f = g.fish, b = g.bobber;
    g.waitT += dt;
    f.wobble += dt * 3;
    const targetX = b.x + 26, targetY = WATER_Y + 34;
    f.x += clamp(targetX - f.x, -dt * 90, dt * 90);
    f.y += clamp(targetY - f.y, -dt * 60, dt * 60);
    b.dip = Math.max(0, b.dip - dt * 26);
    if (f.state === 'approach' && g.waitT > g.biteAt * 0.45) f.state = 'circle';
    if (f.state === 'circle' && g.waitT > g.biteAt) {
      if (g.nibblesLeft > 0) {
        g.nibblesLeft--; f.state = 'nibble'; g.waitT = 0;
        g.biteAt = range(g.rng, 0.9, 2.0); b.dip = 7; sfx.nibble();
        ripple(g, b.x, WATER_Y + 8);
      } else {
        f.state = 'bite'; b.dip = 26;
        g.biteWindow = Math.max(0.55, 1.15 - f.species.rarity * 0.13);
        splash(g, b.x, WATER_Y + 4, 18, 1.1); sfx.bite();
        say(g, 'NOW! Click or Space!', 1.2);
      }
    } else if (f.state === 'nibble' && g.waitT > 0.55) { f.state = 'circle'; g.waitT = 0; }
    else if (f.state === 'bite') {
      g.biteWindow -= dt; b.dip = 26;
      if (g.biteWindow <= 0) { say(g, 'It spat the hook. Gone…'); endCast(g); }
    }
  }
  if (g.phase === 'reeling' && g.fight) {
    const f = g.fight, sp = f.species;
    const reelRate = 0.16 * RODS[g.rod].reel;
    f.thrash += dt * (6 + sp.rarity * 2);
    f.runT -= dt;
    if (f.runT <= 0 && f.running <= 0) {
      f.running = range(g.rng, 0.7, 1.4) * (0.7 + sp.rarity * 0.22);
      f.runT = range(g.rng, 1.6, 3.2) / (0.7 + sp.rarity * 0.3);
      splash(g, f.x, WATER_Y + 4, 20, 1.3);
      say(g, 'It runs! Ease off the reel!', 1.4);
    }
    if (f.running > 0) {
      f.running -= dt;
      f.dist += dt * 0.14 * (0.6 + sp.rarity * 0.35) * (1 - (1 - f.stamina) * 0.4);
      f.tension += dt * (input.held ? 46 : 10) / LINES[g.line].strength;
    } else if (input.held) {
      f.dist -= dt * reelRate * (f.tension > 88 ? 0.35 : 1);
      f.tension += dt * 30 / LINES[g.line].strength;
      f.reelClick -= dt;
      if (f.reelClick <= 0) { sfx.reel(); f.reelClick = 0.09; }
    } else {
      f.tension -= dt * 42;
      f.dist += dt * 0.012;                       // it sulks away slowly
    }
    if (f.tension >= 35 && f.tension <= 85) f.stamina -= dt * 0.14 * (input.held ? 1.5 : 0.7);
    f.tension = clamp(f.tension, 0, 108);
    f.dist = clamp(f.dist, 0, 1.25);
    f.x = 430 + f.dist * 720;
    f.y = WATER_Y + 30 + Math.sin(f.thrash) * 8;
    if (g.rng() < dt * 6) splash(g, f.x, WATER_Y + 6, 6, 0.9);
    if (f.tension > 96) {
      f.snapT += dt;
      if (f.snapT > 0.55 / LINES[g.line].strength) {
        sfx.snap(); splash(g, f.x, WATER_Y + 4, 24, 1.4);
        say(g, 'The line snapped! A stronger line would forgive that.');
        endCast(g); return;
      }
    } else f.snapT = Math.max(0, f.snapT - dt * 2);
    if (f.stamina <= 0) f.dist -= dt * 0.25;       // spent fish comes easy
    if (f.dist <= 0.02) landFish(g);
    else if (f.dist >= 1.18) { say(g, 'It reached the deep and shook free…'); endCast(g); }
  }
}
