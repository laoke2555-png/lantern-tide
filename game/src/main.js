// Lantern Tide — entry point: wire state, input and rendering together.
import { newGame, update, changeSpot, keepCatch, releaseCatch, sellCreel, buyBait, buyGear } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'lantern-' + Math.floor(Math.random() * 1e9);
let g = newGame(seed);

function wire(game) {
  game.mouse = { x: -99, y: -99 };
  game.onStart = () => { game.screen = 'play'; };
  game.onSpot = (i) => changeSpot(game, i);
  game.onShop = () => { if (game.screen === 'play') game.screen = 'shop'; };
  game.onCloseShop = () => { game.screen = 'play'; };
  game.onKeep = () => keepCatch(game);
  game.onRelease = () => releaseCatch(game);
  game.onSell = () => sellCreel(game);
  game.onBuyBait = (i) => buyBait(game, i);
  game.onBuyGear = (kind) => buyGear(game, kind);
  game.onRestart = () => { Object.assign(g, newGame(seed + '-' + Date.now())); wire(g); g.screen = 'play'; };
}
wire(g);
const input = attachInput(g, canvas, {
  toggleShop: () => {
    if (g.screen === 'play') g.screen = 'shop';
    else if (g.screen === 'shop') g.screen = 'play';
  },
});
// input holds a reference to the first game; keep it pointed at the live one
const liveInput = { get held() { return input.held; } };

const shot = params.get('shot');
if (shot) applyShot(g, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(g, dt, liveInput);
  else g.time += dt * 0.35;            // screenshot states breathe, never advance
  draw(g, ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
