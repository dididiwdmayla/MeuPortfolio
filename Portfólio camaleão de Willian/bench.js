/* Medidor de fps do portfólio — só roda com ?bench na URL.
   Faz duas provas e mostra o resultado no canto da tela:
   1) rolagem do topo ao fim em 12 s;
   2) troca de pele pelos 6 botões do topo, 1 s cada.
   Com ?bench=peles, faz só a prova 2. */
(() => {
  'use strict';
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9999;margin:0;padding:10px 12px;background:rgba(0,0,0,.85);color:#C6F135;font:12px/1.5 ui-monospace,monospace;border-radius:8px;pointer-events:none;white-space:pre';
  box.textContent = 'bench: aguardando…';
  document.body.appendChild(box);
  const lines = [];
  const show = t => { box.textContent = lines.concat(t ? [t] : []).join('\n'); };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function measure(name, dur, step) {
    return new Promise(res => {
      const ft = []; let t0 = null, last = null;
      const f = t => {
        if (t0 === null) { t0 = t; last = t; }
        else { ft.push(t - last); last = t; }
        const p = Math.min(1, (t - t0) / dur);
        step(p, t - t0);
        if (p < 1) requestAnimationFrame(f); else res(stats(name, ft));
      };
      requestAnimationFrame(f);
    });
  }
  function stats(name, ft) {
    const s = ft.slice().sort((a, b) => a - b);
    const mean = ft.reduce((a, b) => a + b, 0) / ft.length;
    const p95 = s[Math.floor(s.length * 0.95)];
    const jank = ft.filter(x => x > 25).length;
    return `${name.padEnd(9)} ${(1000 / mean).toFixed(1).padStart(5)} fps · p95 ${p95.toFixed(1)} ms · travadas ${((jank / ft.length) * 100).toFixed(1)}% · pior ${s[s.length - 1].toFixed(0)} ms`;
  }

  (async () => {
    await wait(3200);
    // ?bench=peles mede só a troca de pele
    const only = new URLSearchParams(location.search).get('bench');
    window.scrollTo({ top: 0, behavior: 'instant' });
    await wait(400);
    if (only !== 'peles') {
      show('rolando…');
      const max = document.documentElement.scrollHeight - innerHeight;
      lines.push(await measure('rolagem', 12000, p => window.scrollTo({ top: p * max, behavior: 'instant' })));
      window.scrollTo({ top: 0, behavior: 'instant' });
      await wait(1500);
    }
    show('trocando peles…');
    const sw = Array.from(document.querySelectorAll('.sw'));
    let lastI = -1;
    lines.push(await measure('peles', 6000, (p) => {
      const i = Math.min(sw.length - 1, Math.floor(p * sw.length));
      if (i !== lastI) {
        if (lastI >= 0) sw[lastI].dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));
        sw[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
        lastI = i;
      }
    }));
    const list = document.querySelector('.skins-list');
    list && list.dispatchEvent(new MouseEvent('mouseleave'));
    lines.push(`tela ${innerWidth}x${innerHeight} · ${navigator.hardwareConcurrency || '?'} núcleos`);
    show();
    document.title = 'BENCH ' + lines.join(' | ');
  })();
})();
