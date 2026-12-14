// Lantern Tide — painting the lake: sky, hills, water, dock, angler,
// and every fish drawn from its species' shape and markings.
import { SPOTS } from './species.js';
import { W, H, WATER_Y, ANGLER, ROD_TIP } from './state.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const lerp = (a, b, t) => a + (b - a) * t;

// A fish, nose pointing +x, centred on (x,y). size = body length in px.
export function drawFish(ctx, sp, x, y, size, flip = 1, wiggle = 0, alpha = 1) {
  const L = size, deep = { slim: 0.30, deep: 0.46, round: 0.58, broad: 0.38, long: 0.24, eel: 0.20 }[sp.shape];
  const B = L * deep, bend = Math.sin(wiggle) * L * 0.06;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  if (sp.mark === 'glow') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, L * 0.62);
    glow.addColorStop(0, sp.markColor + '55'); glow.addColorStop(1, sp.markColor + '00');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, L * 0.62, 0, 7); ctx.fill();
  }
  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.38, bend * 0.4);
  ctx.quadraticCurveTo(-L * 0.62, -B * 0.75 + bend, -L * 0.58, bend);
  ctx.quadraticCurveTo(-L * 0.62, B * 0.75 + bend, -L * 0.38, bend * 0.4);
  ctx.fill();
  // body
  const body = new Path2D();
  body.moveTo(L * 0.5, 0);
  body.quadraticCurveTo(L * 0.18, -B * 0.62, -L * 0.2, -B * 0.42 + bend * 0.5);
  body.quadraticCurveTo(-L * 0.42, -B * 0.2 + bend, -L * 0.42, bend);
  body.quadraticCurveTo(-L * 0.42, B * 0.2 + bend, -L * 0.2, B * 0.42 + bend * 0.5);
  body.quadraticCurveTo(L * 0.18, B * 0.62, L * 0.5, 0);
  const grad = ctx.createLinearGradient(0, -B / 2, 0, B / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = sp.markColor;
  if (sp.mark === 'stripe') ctx.fillRect(-L * 0.45, -B * 0.09, L * 0.95, B * 0.18);
  if (sp.mark === 'bars') for (let i = 0; i < 5; i++)
    ctx.fillRect(L * (0.28 - i * 0.16), -B * 0.6, L * 0.055, B * 1.2);
  if (sp.mark === 'speckle' || sp.mark === 'spots')
    for (let i = 0; i < 26; i++) {
      const px = -L * 0.4 + ((i * 37) % 80) / 80 * L * 0.85;
      const py = -B * 0.42 + ((i * 53) % 70) / 70 * B * 0.8;
      ctx.beginPath(); ctx.arc(px, py, L * 0.022 + (i % 3) * 1.2, 0, 7); ctx.fill();
    }
  if (sp.mark === 'patches') for (const [px, py, pr] of [[0.24, -0.2, 0.16], [-0.05, 0.14, 0.2], [-0.3, -0.16, 0.13], [0.05, -0.34, 0.1]]) {
    ctx.beginPath(); ctx.ellipse(L * px, B * py, L * pr, B * pr * 1.5, 0.5, 0, 7); ctx.fill();
  }
  if (sp.mark === 'cheek') { ctx.beginPath(); ctx.arc(L * 0.3, -B * 0.05, B * 0.3, 0, 7); ctx.fill(); }
  if (sp.mark === 'plates') for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(L * (0.3 - i * 0.13), -B * 0.3, L * 0.035, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(L * (0.24 - i * 0.13), B * 0.05, L * 0.03, 0, 7); ctx.fill();
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.12, -B * 0.48);
  ctx.quadraticCurveTo(-L * 0.05, -B * 0.85, -L * 0.28, -B * 0.4 + bend * 0.5);
  ctx.quadraticCurveTo(-L * 0.05, -B * 0.52, L * 0.12, -B * 0.48); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(L * 0.14, B * 0.3, L * 0.13, B * 0.22, 0.7 + Math.sin(wiggle * 1.7) * 0.25, 0, 7); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = Math.max(1.5, L * 0.014);
  ctx.beginPath(); ctx.arc(L * 0.3, 0, B * 0.42, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.36, -B * 0.16, L * 0.045, 0, 7); ctx.fill();
  ctx.fillStyle = '#14202a'; ctx.beginPath(); ctx.arc(L * 0.375, -B * 0.16, L * 0.026, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.arc(L * 0.47, B * 0.1, L * 0.045, 0.4, 2.2); ctx.stroke();
  if (sp.mark === 'whiskers') {
    ctx.strokeStyle = sp.markColor; ctx.lineWidth = Math.max(1.5, L * 0.012);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.moveTo(L * 0.46, B * 0.08 * s);
      ctx.quadraticCurveTo(L * 0.62, B * (0.3 + i * 0.22) * s, L * 0.5, B * (0.62 + i * 0.3) * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSky(ctx, g, spot) {
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, spot.sky[0]); sky.addColorStop(0.55, spot.sky[1]); sky.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y + 2);
  const [sx, sy] = [spot.sunPos[0] * W, spot.sunPos[1] * WATER_Y];
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 190);
  halo.addColorStop(0, spot.sun + 'dd'); halo.addColorStop(0.25, spot.sun + '55'); halo.addColorStop(1, spot.sun + '00');
  ctx.fillStyle = halo; ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = spot.sun; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
  if (g.spot === 2) { // stars come out at the pier
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % W, y = (i * 97) % 240;
      ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(g.time * 0.7 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + g.time * (4 + i * 2)) % (W + 320)) - 160, cy = 56 + i * 38;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(20,30,45,0.65)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 290 + g.time * 22) % (W + 120)) - 60, by = 92 + i * 30 + Math.sin(g.time + i * 2) * 6;
    const flap = Math.sin(g.time * 6 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
  // hills, two ridges
  const ridge = (base, amp, color, seed) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32)
      ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3);
    ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  };
  ridge(WATER_Y - 66, 92, spot.farHills, 1.7);
  ridge(WATER_Y - 26, 58, spot.hills, 4.2);
  // pine silhouettes on the near ridge
  ctx.fillStyle = spot.hills;
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + (i % 3) * 9, base = WATER_Y - 18 - Math.abs(Math.sin(x * 0.004 + 4.2)) * 46;
    const hgt = 34 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(x, base - hgt); ctx.lineTo(x - 11, base); ctx.lineTo(x + 11, base); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 2, base - 4, 4, 8);
  }
}

function drawWater(ctx, g, spot) {
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, spot.water[0]); water.addColorStop(1, spot.water[1]);
  ctx.fillStyle = water; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  const sx = spot.sunPos[0] * W;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 5.6, spread = 26 + i * 4.6;
    const x = sx + Math.sin(i * 12.9 + Math.floor(g.time * 2.4) * 1.7) * spread;
    ctx.fillStyle = spot.sun + (i % 3 ? '44' : '77');
    rr(ctx, x - 16 - i, y, 32 + i * 2, 3, 2); ctx.fill();
  }
  // surface shimmer lines
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const y = WATER_Y + 14 + i * 11.5, x = ((i * 211 + g.time * (10 + i)) % (W + 160)) - 80;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 44 + (i % 4) * 16, y); ctx.stroke();
  }
  // lily pads with one flower
  for (const [lx, ly, lr] of [[560, 560, 30], [640, 596, 22], [1090, 580, 34], [1170, 622, 24], [880, 640, 26]]) {
    ctx.fillStyle = 'rgba(46,110,72,0.85)';
    ctx.beginPath(); ctx.ellipse(lx, ly + Math.sin(g.time * 1.3 + lx) * 2, lr, lr * 0.34, 0, 0.5, 5.9); ctx.fill();
  }
  ctx.fillStyle = '#f2a7c3';
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    ctx.beginPath(); ctx.ellipse(1090 + Math.cos(a) * 8, 572 + Math.sin(a) * 4, 8, 4.5, a, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(1090, 572, 4.5, 0, 7); ctx.fill();
}

function drawReeds(ctx, g, spot, x0, n, tall) {
  ctx.strokeStyle = spot.reed; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 17 + (i % 3) * 5, hgt = tall * (0.75 + (i % 4) * 0.14);
    const sway = Math.sin(g.time * 1.1 + i * 0.9) * 7;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 26);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y - hgt * 0.55, x + sway, WATER_Y - hgt); ctx.stroke();
    if (i % 3 === 0) { // cattail head
      ctx.strokeStyle = '#6b4a2d'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(x + sway * 0.92, WATER_Y - hgt + 26);
      ctx.lineTo(x + sway, WATER_Y - hgt + 2); ctx.stroke();
      ctx.strokeStyle = spot.reed;
    }
  }
}

function drawDockAndAngler(ctx, g) {
  // dock planks
  ctx.fillStyle = '#5d4230';
  ctx.fillRect(0, WATER_Y + 6, 400, 16);
  ctx.fillStyle = '#6e4f38';
  for (let x = 4; x < 396; x += 42) ctx.fillRect(x, WATER_Y + 8, 36, 5);
  ctx.fillStyle = '#4a3425';
  for (const px of [36, 168, 300, 376]) ctx.fillRect(px, WATER_Y + 20, 16, 92);
  // lantern post (lit at dusk, always pretty)
  ctx.fillStyle = '#3d2c20'; ctx.fillRect(66, WATER_Y - 128, 9, 136);
  ctx.fillRect(66, WATER_Y - 128, 44, 8);
  const lit = g.spot === 2 || g.clock > 17.5;
  if (lit) {
    const glow = ctx.createRadialGradient(104, WATER_Y - 100, 3, 104, WATER_Y - 100, 86);
    glow.addColorStop(0, 'rgba(255,190,90,0.85)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow; ctx.fillRect(10, WATER_Y - 195, 190, 190);
  }
  ctx.fillStyle = lit ? '#ffca7a' : '#d8c9a8';
  rr(ctx, 92, WATER_Y - 120, 24, 32, 6); ctx.fill();
  ctx.strokeStyle = '#3d2c20'; ctx.lineWidth = 3; rr(ctx, 92, WATER_Y - 120, 24, 32, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(104, WATER_Y - 120); ctx.lineTo(104, WATER_Y - 128); ctx.stroke();
  // tackle box + creel basket
  ctx.fillStyle = '#a8433a'; rr(ctx, 128, WATER_Y - 26, 54, 28, 5); ctx.fill();
  ctx.fillStyle = '#8c352e'; ctx.fillRect(128, WATER_Y - 26, 54, 8);
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath(); ctx.moveTo(316, WATER_Y + 6); ctx.lineTo(326, WATER_Y - 30);
  ctx.lineTo(368, WATER_Y - 30); ctx.lineTo(376, WATER_Y + 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a37f42'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(320 + i * 3, WATER_Y - 8 - i * 9); ctx.lineTo(373 - i * 2, WATER_Y - 8 - i * 9); ctx.stroke(); }
  if (g.creel.length) { // a tail flops out of the basket
    const top = g.creel[g.creel.length - 1].species;
    drawFish(ctx, top, 346, WATER_Y - 36, 62, -1, g.time * 7);
  }

  // angler: seated silhouette with a straw hat, rod bends with tension
  const ax = ANGLER.x, ay = ANGLER.y, bob = Math.sin(g.time * 1.6) * 1.6;
  const tension = g.fight ? g.fight.tension : g.phase === 'waiting' && g.fish?.state === 'bite' ? 55 : 8;
  const bend = tension / 100;
  ctx.strokeStyle = '#22303e'; ctx.lineCap = 'round';
  ctx.lineWidth = 15; // legs along the dock edge
  ctx.beginPath(); ctx.moveTo(ax - 6, ay - 34 + bob); ctx.lineTo(ax + 34, ay - 30 + bob); ctx.lineTo(ax + 38, ay + 16); ctx.stroke();
  ctx.lineWidth = 21; // torso, leaning into the fight
  ctx.beginPath(); ctx.moveTo(ax - 8, ay - 30 + bob);
  ctx.lineTo(ax + 2 + bend * 14, ay - 92 + bob); ctx.stroke();
  // head + hat
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(ax + 6 + bend * 15, ay - 108 + bob, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#e3c878';
  ctx.beginPath(); ctx.ellipse(ax + 6 + bend * 15, ay - 116 + bob, 30, 8, -0.12, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 4 + bend * 15, ay - 124 + bob, 17, 11, -0.12, Math.PI, 7); ctx.fill();
  ctx.fillStyle = '#b8433a'; ctx.fillRect(ax - 12 + bend * 15, ay - 120 + bob, 34, 5);
  // arms to the rod grip
  const grip = { x: ax + 52 + bend * 10, y: ay - 74 + bob };
  ctx.strokeStyle = '#2e4356'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(ax + 4 + bend * 14, ay - 86 + bob); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 2 + bend * 14, ay - 78 + bob); ctx.lineTo(grip.x - 14, grip.y + 16); ctx.stroke();
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(grip.x, grip.y, 7, 0, 7); ctx.fill();
  // rod: a bending quadratic to the tip
  const tip = { x: ROD_TIP.x + bend * 46, y: ROD_TIP.y + bend * 74 + (g.phase === 'charging' ? g.power * 26 : 0) };
  const ctrl = { x: lerp(grip.x, tip.x, 0.45), y: lerp(grip.y, tip.y, 0.45) - 26 + bend * 40 };
  ctx.strokeStyle = '#4a3425'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 22);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 20);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y - 2, tip.x, tip.y - 1); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9ccd2'; ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 15, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a6472'; ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 15, 4, 0, 7); ctx.fill();
  return tip;
}

function drawLineAndBobber(ctx, g, tip) {
  const b = g.bobber;
  if (!b && !g.fight) { // idle line dangles from the tip
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 8, tip.y + 60, tip.x + 4 + Math.sin(g.time * 2) * 5, tip.y + 104); ctx.stroke();
    drawBobber(ctx, tip.x + 4 + Math.sin(g.time * 2) * 5, tip.y + 110);
    return;
  }
  const target = g.fight ? { x: g.fight.x, y: WATER_Y + 8 } : { x: b.x, y: b.y + (b.dip || 0) };
  const taut = g.fight ? g.fight.tension / 100 : 0.15;
  const sag = lerp(90, 6, taut);
  ctx.strokeStyle = g.fight && g.fight.tension > 88 ? '#ff7a5a' : 'rgba(255,255,255,0.8)';
  ctx.lineWidth = g.fight ? 2.2 : 1.6;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag * 0.4, target.x, target.y);
  ctx.stroke();
  if (!g.fight) drawBobber(ctx, target.x, target.y);
}
function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e84a3c'; ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, 7); ctx.fill();
  ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#e84a3c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y - 20); ctx.stroke();
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y - 22, 4, 0, 7); ctx.fill();
}

export function drawScene(ctx, g) {
  const spot = SPOTS[g.spot];
  drawSky(ctx, g, spot);
  drawWater(ctx, g, spot);
  // underwater shadows drifting
  for (const sh of g.shadows) {
    ctx.save(); ctx.translate(sh.x, sh.y + Math.sin(g.time * 1.4 + sh.ph) * 5); ctx.scale(sh.dir, 1);
    ctx.fillStyle = 'rgba(8,30,42,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 0, 44 * sh.s, 13 * sh.s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-40 * sh.s, 0); ctx.lineTo(-62 * sh.s, -14 * sh.s);
    ctx.lineTo(-62 * sh.s, 14 * sh.s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // the fish that is deciding about your bait
  if (g.fish && g.phase === 'waiting') {
    const f = g.fish;
    const size = 74 + f.species.rarity * 16;
    drawFish(ctx, f.species, f.x, f.y + Math.sin(f.wobble) * 4, size, -1, f.wobble * 2.2, 0.92);
  }
  // the fish on the line, thrashing at the surface
  if (g.fight) {
    const f = g.fight, size = 96 + f.species.rarity * 26;
    const leap = Math.max(0, Math.sin(f.thrash * 0.55)) * (f.running > 0 ? 34 : 14);
    drawFish(ctx, f.species, f.x, f.y - leap, size, -1, f.thrash * 2.6);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(f.x, WATER_Y + 12, size * 0.62, 13, 0, 0, 7); ctx.stroke();
  }
  // ripples + splash droplets
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,250,255,0.92)';
  for (const s of g.splashes) { ctx.beginPath(); ctx.arc(s.x, s.y, 3.1, 0, 7); ctx.fill(); }
  drawReeds(ctx, g, spot, 1150, 7, 128);
  drawReeds(ctx, g, spot, 452, 4, 84);
  const tip = drawDockAndAngler(ctx, g);
  drawLineAndBobber(ctx, g, tip);
  // fireflies at dusk
  if (g.spot === 2) for (let i = 0; i < 16; i++) {
    const x = 420 + ((i * 173 + Math.sin(g.time * 0.6 + i * 2.4) * 40 + W) % 820);
    const y = WATER_Y - 30 - ((i * 61) % 130) + Math.cos(g.time * 0.8 + i) * 12;
    ctx.fillStyle = `rgba(255,230,140,${0.35 + 0.55 * Math.abs(Math.sin(g.time * 1.7 + i * 1.3))})`;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
  }
}
