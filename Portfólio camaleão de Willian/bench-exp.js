/* TEMP: perfil da troca de pele com várias chaves ligadas/desligadas. */
(() => {
  const H = document.documentElement;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9999;margin:0;padding:8px;background:rgba(0,0,0,.85);color:#C6F135;font:11px/1.4 monospace;pointer-events:none;white-space:pre';
  document.body.appendChild(box);
  const out = [];
  function run(dur) {
    return new Promise(res => {
      const sw = Array.from(document.querySelectorAll('.sw'));
      const ft = []; let t0 = null, last = null, lastI = -1;
      const f = t => {
        if (t0 === null) { t0 = t; last = t; } else { ft.push(t - last); last = t; }
        const p = Math.min(1, (t - t0) / dur);
        const i = Math.min(sw.length - 1, Math.floor(p * sw.length));
        if (i !== lastI) { if (lastI >= 0) sw[lastI].dispatchEvent(new MouseEvent('mouseleave')); sw[i].dispatchEvent(new MouseEvent('mouseenter')); lastI = i; }
        if (p < 1) requestAnimationFrame(f); else { sw[lastI].dispatchEvent(new MouseEvent('mouseleave')); const l = document.querySelector('.skins-list'); l && l.dispatchEvent(new MouseEvent('mouseleave')); res(ft); }
      };
      requestAnimationFrame(f);
    });
  }
  const V = (new URLSearchParams(location.search).get('v') || 'base|nodeck|noshadow|notx|nofx|noswap|nowipe|nolayers|nodeck,notx,nofx|base').split('|');
  (async () => {
    await wait(3600);
    for (const v of V) {
      const cls = v === 'base' ? [] : v.split(',').map(x => 'exp-' + x);
      cls.forEach(c => H.classList.add(c));
      await wait(900);
      const ft = await run(6000);
      cls.forEach(c => H.classList.remove(c));
      const mean = ft.reduce((a, b) => a + b, 0) / ft.length;
      const jank = ft.filter(x => x > 25).length / ft.length * 100;
      out.push(`${v}:${(1000 / mean).toFixed(0)}fps/${jank.toFixed(0)}%`);
      box.textContent = out.join('\n');
      await wait(1200);
    }
    document.title = 'EXP ' + out.join(' ') + ' FIM';
  })();
})();
