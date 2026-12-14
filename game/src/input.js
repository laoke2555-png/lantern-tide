// Lantern Tide — mouse and keyboard, routed into the rules in state.js.
import { pressAction, releaseCast, changeSpot, keepCatch, releaseCatch } from './state.js';
import { BAITS } from './species.js';
import { setMuted } from './audio.js';

export function attachInput(g, canvas, hooks) {
  const input = { held: false };
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * canvas.width,
             y: (e.clientY - r.top) / r.height * canvas.height };
  };
  const hitButton = (p) => {
    for (let i = g.buttons.length - 1; i >= 0; i--) {
      const b = g.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return true; }
    }
    return false;
  };
  canvas.addEventListener('pointermove', (e) => { g.mouse = toGame(e); });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e); g.mouse = p;
    if (hitButton(p)) return;
    input.held = true;
    pressAction(g);
  });
  window.addEventListener('pointerup', () => {
    if (input.held && g.phase === 'charging') releaseCast(g);
    input.held = false;
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
    switch (e.code) {
      case 'Space':
        e.preventDefault();
        if (!input.held) { input.held = true; pressAction(g); }
        break;
      case 'Enter': if (g.phase === 'caught') keepCatch(g); else pressAction(g); break;
      case 'KeyR': if (g.phase === 'caught') releaseCatch(g); break;
      case 'Digit1': case 'Digit2': case 'Digit3':
        changeSpot(g, Number(e.code.slice(-1)) - 1); break;
      case 'KeyB': {
        for (let i = 1; i <= BAITS.length; i++) {
          const n = (g.bait + i) % BAITS.length;
          if (n === 0 || g.baitCount[n] > 0) { g.bait = n; break; }
        }
        break;
      }
      case 'Tab': e.preventDefault(); hooks.toggleShop(); break;
      case 'KeyL': hooks.toggleShop(); break;
      case 'Escape': if (g.screen === 'shop') hooks.toggleShop(); g.help = false; break;
      case 'KeyH': g.help = !g.help; break;
      case 'KeyM': g.muted = !g.muted; setMuted(g.muted); break;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      if (g.phase === 'charging') releaseCast(g);
      input.held = false;
    }
  });
  return input;
}
