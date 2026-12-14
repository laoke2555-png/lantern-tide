// Lantern Tide — HUD, prompts, tension meter, catch card, log & shop.
// Buttons are registered into g.buttons each frame for input.js.
import { SPECIES, BAITS, RODS, LINES, SPOTS, RARITY, DAY_GOAL } from './species.js';
import { W, H, WATER_Y, clockText, creelValue } from './state.js';
import { drawScene, drawFish, rr } from './scene.js';

const INK = '#f7f0dd', DIM = 'rgba(247,240,221,0.72)', PANEL = 'rgba(16,28,40,0.88)';
function text(ctx, s, x, y, size = 20, color = INK, align = 'left', weight = 700, font = 'Georgia,serif') {
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(s, x + 1.5, y + 1.5);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = PANEL; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.35)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, r); ctx.stroke();
}
function button(g, ctx, x, y, w, h, label, action, opts = {}) {
  const hot = g.mouse && g.mouse.x >= x && g.mouse.x <= x + w && g.mouse.y >= y && g.mouse.y <= y + h;
  ctx.fillStyle = opts.primary ? (hot ? '#f2a93b' : '#e8942d') : hot ? 'rgba(255,217,138,0.30)' : 'rgba(255,240,210,0.13)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffd98a' : 'rgba(255,217,138,0.45)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.primary ? '#2c1c08' : INK, 'center');
  g.buttons.push({ x, y, w, h, action });
}
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

function drawHud(g, ctx) {
  ctx.fillStyle = 'rgba(10,20,32,0.62)'; ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = 'rgba(255,217,138,0.4)'; ctx.fillRect(0, 58, W, 2);
  text(ctx, '🏮 Lantern Tide', 22, 30, 25, '#ffd98a');
  // spot tabs
  SPOTS.forEach((s, i) => {
    const x = 300 + i * 196;
    const active = g.spot === i;
    ctx.fillStyle = active ? '#e8942d' : 'rgba(255,240,210,0.12)';
    rr(ctx, x, 10, 186, 38, 10); ctx.fill();
    text(ctx, `${i + 1} · ${s.name}`, x + 93, 30, 18, active ? '#2c1c08' : INK, 'center');
    g.buttons.push({ x, y: 10, w: 186, h: 38, action: () => g.onSpot(i) });
  });
  text(ctx, `🕐 ${clockText(g)}`, 916, 30, 21, INK, 'left');
  text(ctx, `🪙 ${g.coins}c`, 1014, 30, 21, '#ffd94d', 'left');
  text(ctx, `🧺 ${g.creel.length} fish · ${creelValue(g)}c`, 1112, 30, 19, INK, 'left');
  // goal progress
  const frac = Math.min(1, g.earned / DAY_GOAL);
  ctx.fillStyle = 'rgba(255,240,210,0.16)'; rr(ctx, 916, 66, 342, 17, 8); ctx.fill();
  ctx.fillStyle = frac >= 1 ? '#7fd08a' : '#f2a93b'; rr(ctx, 916, 66, Math.max(17, 342 * frac), 17, 8); ctx.fill();
  text(ctx, `Goal: earn ${DAY_GOAL}c by dusk — ${g.earned}c`, 1087, 75, 15, '#ffe9b8', 'center');
  // bait + gear line, bottom-left
  const bait = BAITS[g.bait];
  const baitN = g.bait === 0 ? '∞' : g.baitCount[g.bait];
  panel(ctx, 18, H - 64, 470, 48, 12);
  text(ctx, `🪱 ${bait.name} ×${baitN}   🎣 ${RODS[g.rod].name}   🧵 ${LINES[g.line].name}`,
       36, H - 39, 18, INK);
  button(g, ctx, W - 252, H - 64, 234, 48, '📖 Log & Shop  [Tab]', () => g.onShop(), { size: 19 });
  if (g.messageT > 0 && g.message) {
    ctx.font = '700 21px Georgia,serif';
    const w = ctx.measureText(g.message).width + 44;
    panel(ctx, W / 2 - w / 2, 96, w, 42, 21);
    text(ctx, g.message, W / 2, 118, 21, '#ffe9b8', 'center');
  }
  for (const f of g.floaters)
    text(ctx, f.text, f.x, f.y, 34, f.color, 'center', 900);
}

function drawAim(g, ctx) {
  if (g.phase === 'aim') {
    text(ctx, 'Hold mouse / Space to charge the cast — release to throw', W / 2 + 120, WATER_Y - 96, 22, '#ffe9b8', 'center');
    text(ctx, 'Farther casts reach rarer fish. Keys 1–3 change spot · B bait · H help', W / 2 + 120, WATER_Y - 66, 17, DIM, 'center');
  }
  if (g.phase === 'charging') {
    const x = 560, y = WATER_Y - 150, w = 520;
    panel(ctx, x - 18, y - 40, w + 36, 92, 14);
    text(ctx, 'CAST POWER', x + w / 2, y - 16, 17, DIM, 'center');
    ctx.fillStyle = 'rgba(255,240,210,0.15)'; rr(ctx, x, y, w, 26, 13); ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.65, '#ffd94d'); grad.addColorStop(1, '#e85a3c');
    ctx.fillStyle = grad; rr(ctx, x, y, Math.max(26, w * g.power), 26, 13); ctx.fill();
    text(ctx, g.power > 0.85 ? 'DEEP WATER!' : g.power > 0.5 ? 'mid-lake' : 'near the dock',
         x + w / 2, y + 13, 17, '#2c1c08', 'center');
  }
  if (g.phase === 'waiting' && g.fish) {
    const b = g.bobber;
    if (g.fish.state === 'bite') {
      const pulse = 1 + Math.sin(g.time * 22) * 0.16;
      ctx.save(); ctx.translate(b.x, WATER_Y - 74); ctx.scale(pulse, pulse);
      ctx.fillStyle = '#e84a3c'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, '!', 0, 2, 42, '#fff', 'center', 900);
      ctx.restore();
      text(ctx, 'STRIKE!', b.x, WATER_Y - 128, 30, '#ffd94d', 'center', 900);
    } else if (g.fish.state === 'nibble') {
      text(ctx, '… nibble …', b.x, WATER_Y - 62, 21, '#cfe8ff', 'center');
    } else {
      text(ctx, 'waiting…', b.x, WATER_Y - 58, 18, DIM, 'center');
    }
  }
}

function drawFight(g, ctx) {
  const f = g.fight; if (!f) return;
  const x = W - 118, y = 150, h = 330, w = 44;
  panel(ctx, x - 58, y - 64, 158, h + 150, 16);
  text(ctx, 'TENSION', x + w / 2, y - 40, 17, DIM, 'center');
  // meter: red top, green sweet zone, slack bottom
  ctx.fillStyle = '#3a2c2c'; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = 'rgba(232,74,60,0.85)'; rr(ctx, x, y, w, h * 0.15, 10); ctx.fill();
  ctx.fillStyle = 'rgba(127,208,138,0.9)';
  ctx.fillRect(x, y + h * (1 - 0.85), w, h * (0.85 - 0.35));
  ctx.fillStyle = 'rgba(95,182,232,0.55)';
  ctx.fillRect(x, y + h * (1 - 0.35), w, h * 0.35);
  const ty = y + h * (1 - Math.min(1, f.tension / 100));
  ctx.fillStyle = '#fff'; rr(ctx, x - 8, ty - 5, w + 16, 10, 5); ctx.fill();
  text(ctx, `${Math.round(f.tension)}`, x + w / 2, y + h + 24, 24,
       f.tension > 88 ? '#ff7a5a' : '#ffe9b8', 'center', 900);
  text(ctx, f.running > 0 ? 'IT RUNS!' : f.tension > 88 ? 'EASE OFF!' : 'hold = reel',
       x + w / 2, y + h + 54, 16, f.running > 0 || f.tension > 88 ? '#ff7a5a' : DIM, 'center');
  // distance + stamina bars, top centre
  const bx = 430, bw = 420;
  panel(ctx, bx - 16, 140, bw + 32, 96, 14);
  text(ctx, `🎣 ${f.species.name}`, bx + bw / 2, 162, 21, RARITY[f.species.rarity].color, 'center');
  text(ctx, 'distance', bx, 190, 14, DIM); text(ctx, 'fish stamina', bx, 218, 14, DIM);
  ctx.fillStyle = 'rgba(255,240,210,0.15)'; rr(ctx, bx + 96, 182, bw - 96, 15, 7); ctx.fill();
  ctx.fillStyle = '#5fb6e8'; rr(ctx, bx + 96, 182, Math.max(15, (bw - 96) * Math.min(1, f.dist)), 15, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.15)'; rr(ctx, bx + 96, 210, bw - 96, 15, 7); ctx.fill();
  ctx.fillStyle = '#e87a9a'; rr(ctx, bx + 96, 210, Math.max(15, (bw - 96) * Math.min(1, f.stamina)), 15, 7); ctx.fill();
}

function drawCatchCard(g, ctx) {
  const c = g.lastCatch; if (!c) return;
  const sp = c.species, r = RARITY[sp.rarity];
  ctx.fillStyle = 'rgba(6,14,24,0.45)'; ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 330, y = 118, w = 660, h = 440;
  panel(ctx, x, y, w, h, 22);
  ctx.strokeStyle = r.color; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 22); ctx.stroke();
  text(ctx, g.newSpecies ? '✨ NEW SPECIES! ✨' : 'CAUGHT!', W / 2, y + 44, 30, '#ffd94d', 'center', 900);
  // tank backdrop
  const tank = ctx.createLinearGradient(0, y + 76, 0, y + 272);
  tank.addColorStop(0, '#2e6b7a'); tank.addColorStop(1, '#173f4d');
  ctx.fillStyle = tank; rr(ctx, x + 36, y + 76, w - 72, 196, 16); ctx.fill();
  const fit = { slim: 400, deep: 340, round: 265, broad: 360, long: 430, eel: 440 }[sp.shape];
  drawFish(ctx, sp, W / 2, y + 174 + Math.sin(g.time * 2.4) * 6, fit, 1, g.time * 5);
  text(ctx, sp.name, W / 2, y + 306, 36, INK, 'center', 900);
  text(ctx, `${stars(r.stars)}  ${r.name}`, W / 2, y + 342, 21, r.color, 'center');
  text(ctx, `${c.kg.toFixed(2)} kg   ·   worth ${c.value}c`, W / 2, y + 374, 23, '#ffd94d', 'center');
  text(ctx, `“${sp.blurb}”`, W / 2, y + 406, 17, DIM, 'center', 400, 'Georgia,serif');
  button(g, ctx, W / 2 - 250, y + h + 18, 240, 54, '🧺 Keep  [Enter]', () => g.onKeep(), { primary: true, size: 21 });
  button(g, ctx, W / 2 + 10, y + h + 18, 240, 54, '🌊 Release +5c  [R]', () => g.onRelease(), { size: 20 });
}

function drawShop(g, ctx) {
  ctx.fillStyle = 'rgba(6,14,24,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 70, y = 76, w = W - 140, h = H - 140;
  panel(ctx, x, y, w, h, 22);
  text(ctx, '📖 Today\'s Catch Log', x + 36, y + 42, 30, '#ffd98a');
  text(ctx, `🪙 ${g.coins}c · earned ${g.earned}c / ${DAY_GOAL}c · ${clockText(g)}`, x + w - 36, y + 42, 21, '#ffd94d', 'right');
  // log list
  const rows = g.log.slice(-8).reverse();
  if (!rows.length) text(ctx, 'Nothing yet — the lake is patient, and so are you.', x + 36, y + 104, 19, DIM);
  rows.forEach((c, i) => {
    const ry = y + 92 + i * 44;
    ctx.fillStyle = i % 2 ? 'rgba(255,240,210,0.05)' : 'rgba(255,240,210,0.10)';
    rr(ctx, x + 28, ry - 21, 520, 42, 9); ctx.fill();
    drawFish(ctx, c.species, x + 92, ry, 78, 1, i * 1.7);
    text(ctx, c.species.name, x + 152, ry, 19, RARITY[c.species.rarity].color);
    text(ctx, `${c.kg.toFixed(2)}kg`, x + 392, ry, 17, DIM, 'right');
    text(ctx, c.released ? 'released' : `${c.value}c`, x + 530, ry, 18, c.released ? DIM : '#ffd94d', 'right');
  });
  const ly = y + 92 + Math.max(rows.length, 1) * 44 + 14;
  text(ctx, `Creel: ${g.creel.length} fish worth ${creelValue(g)}c`, x + 36, ly, 20, INK);
  button(g, ctx, x + 330, ly - 24, 218, 48, `💰 Sell all (+${creelValue(g)}c)`, () => g.onSell(), { primary: creelValue(g) > 0, size: 19 });
  // species checklist
  text(ctx, `Species found: ${g.seen.size} / ${SPECIES.length}`, x + 36, ly + 44, 17, DIM);
  SPECIES.forEach((sp, i) => {
    const sx = x + 30 + i * 54, sy = ly + 76;
    if (g.seen.has(sp.id)) drawFish(ctx, sp, sx + 26, sy, 50, 1, i);
    else text(ctx, '?', sx + 26, sy, 20, 'rgba(247,240,221,0.35)', 'center');
  });
  // shop column
  const sx = x + 600;
  ctx.fillStyle = 'rgba(255,217,138,0.25)'; ctx.fillRect(sx - 24, y + 76, 2, h - 110);
  text(ctx, '🛒 Tackle Shop', sx, y + 96, 26, '#ffd98a');
  BAITS.forEach((b, i) => {
    const by = y + 128 + i * 62;
    const owned = i === 0 ? '∞' : g.baitCount[i];
    text(ctx, `${b.name} ×${owned}`, sx, by, 19, g.bait === i ? '#ffd94d' : INK);
    text(ctx, b.desc, sx, by + 22, 14.5, DIM, 'left', 400);
    if (i > 0) button(g, ctx, sx + 330, by - 20, 150, 42, `Buy 5 · ${b.price}c`, () => g.onBuyBait(i), { size: 17 });
    else button(g, ctx, sx + 330, by - 20, 150, 42, g.bait === 0 ? 'equipped' : 'equip', () => g.onBuyBait(0), { size: 17 });
  });
  const gy = y + 128 + 4 * 62 + 26;
  const rodNext = RODS[g.rod + 1], lineNext = LINES[g.line + 1];
  text(ctx, `🎣 Rod: ${RODS[g.rod].name}`, sx, gy, 19, INK);
  if (rodNext) button(g, ctx, sx + 330, gy - 21, 150, 42, `↑ ${rodNext.price}c`, () => g.onBuyGear('rod'), { size: 17 });
  text(ctx, rodNext ? `${rodNext.name} — ${rodNext.desc}` : 'Finest rod on the lake.', sx, gy + 24, 14.5, DIM, 'left', 400);
  text(ctx, `🧵 Line: ${LINES[g.line].name}`, sx, gy + 66, 19, INK);
  if (lineNext) button(g, ctx, sx + 330, gy + 45, 150, 42, `↑ ${lineNext.price}c`, () => g.onBuyGear('line'), { size: 17 });
  text(ctx, lineNext ? `${lineNext.name} — ${lineNext.desc}` : 'Nearly unbreakable. Nearly.', sx, gy + 90, 14.5, DIM, 'left', 400);
  button(g, ctx, x + w - 250, y + h - 70, 214, 50, '🎣 Back to fishing', () => g.onCloseShop(), { primary: true, size: 19 });
}

function drawTitle(g, ctx) {
  ctx.fillStyle = 'rgba(6,14,24,0.34)'; ctx.fillRect(0, 0, W, H);
  text(ctx, '🏮 LANTERN TIDE 🏮', W / 2, 128, 76, '#ffd98a', 'center', 900);
  text(ctx, 'one lake · three spots · ten species · earn 300c before dusk', W / 2, 188, 24, '#ffe9b8', 'center');
  panel(ctx, W / 2 - 430, 232, 860, 238, 20);
  const lines = [
    '🎣  Hold mouse / Space to charge, release to cast — farther is rarer.',
    '👀  Nibbles are lies. Strike only when the bobber plunges and “!” flashes.',
    '💪  Hold to reel, ease off when it runs — keep tension in the green.',
    '🧺  Sell the creel, buy bait and gear, chase the Golden Lanternfish at dusk.',
    '⌨️  1–3 spots · B bait · Tab log & shop · M mute · H help',
  ];
  lines.forEach((s, i) => text(ctx, s, W / 2 - 392, 272 + i * 42, 21, INK));
  button(g, ctx, W / 2 - 170, 508, 340, 68, '🎣  Start fishing', () => g.onStart(), { primary: true, size: 27 });
}

function drawDayEnd(g, ctx) {
  ctx.fillStyle = 'rgba(6,14,24,0.55)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 400, 110, 800, 470, 22);
  const won = g.earned >= DAY_GOAL;
  text(ctx, won ? '🌅 A golden day on the lake!' : '🌙 Dusk settles on the water', W / 2, 176, 40, '#ffd98a', 'center', 900);
  text(ctx, `Earned ${g.earned}c of ${DAY_GOAL}c · ${g.landed} fish landed of ${g.hooked} hooked · ${g.casts} casts`,
       W / 2, 232, 22, INK, 'center');
  text(ctx, `Species found ${g.seen.size} / ${SPECIES.length} · coins in pocket ${g.coins}c`, W / 2, 270, 20, DIM, 'center');
  const best = [...g.log].sort((a, b) => b.value - a.value)[0];
  if (best) {
    drawFish(ctx, best.species, W / 2, 368, 300, 1, g.time * 4);
    text(ctx, `Catch of the day: ${best.species.name}, ${best.kg.toFixed(2)}kg, ${best.value}c`,
         W / 2, 452, 22, RARITY[best.species.rarity].color, 'center');
  }
  button(g, ctx, W / 2 - 170, 498, 340, 60, '🌅 Fish another day', () => g.onRestart(), { primary: true, size: 23 });
}

export function draw(g, ctx) {
  g.buttons = [];
  drawScene(ctx, g);
  if (g.screen === 'title') { drawTitle(g, ctx); return; }
  drawHud(g, ctx);
  if (g.screen === 'play') {
    drawAim(g, ctx);
    drawFight(g, ctx);
    if (g.phase === 'caught') drawCatchCard(g, ctx);
  }
  if (g.screen === 'shop') drawShop(g, ctx);
  if (g.screen === 'dayend') drawDayEnd(g, ctx);
  if (g.help) {
    panel(ctx, W / 2 - 380, 150, 760, 330, 20);
    text(ctx, 'How to fish', W / 2, 196, 32, '#ffd98a', 'center', 900);
    [
      'Hold & release: cast. Farther water, rarer fish, longer fight.',
      'Wait: shadows circle, nibbles tease — strike on the plunge + “!”.',
      'Reel: hold to gain line; when it runs, let go or the line snaps.',
      'Keep tension in the green to tire the fish out.',
      'Spots & hours matter: trout at dawn, pike midday, eel at dusk.',
      'Sell in the log (Tab), upgrade bait, rod and line, earn 300c by 20:00.',
    ].forEach((s, i) => text(ctx, s, W / 2 - 340, 248 + i * 40, 20, INK));
  }
}
