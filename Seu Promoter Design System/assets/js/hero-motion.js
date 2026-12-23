// Motion da hero: sequência de cenas curtas em loop, com cortes secos.
// Os flyers são os próximos eventos da agenda — startHeroMotion() é chamado por
// loadEvents() em dynamic-data.js, de onde também vêm esc(), safeUrl() e formatDate().
function startHeroMotion(events) {
  const root = document.getElementById('hero-motion');
  if (!root) return;

  // Um flyer por local, para o motion não repetir a mesma casa.
  const seen = new Set();
  const picks = (events || []).filter(ev => ev.image_url && !seen.has(ev.location) && seen.add(ev.location)).slice(0, 6);

  const LOGO = '/assets/images/logo-seu-promoter.png';
  const img = (ev) => `<img src="${esc(safeUrl(ev.image_url))}" alt="">`;
  const when = (ev) => `${formatDate(ev.date)}${ev.time ? ' · ' + esc(ev.time) : ''}`;
  const name = (ev) => esc(ev.title.split('|')[0].trim());
  const ticket = (bg, fg) => `
    <svg viewBox="0 0 120 70" fill="${bg}"><path d="M6 0h108a6 6 0 0 1 6 6v18a11 11 0 0 0 0 22v18a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V46a11 11 0 0 0 0-22V6a6 6 0 0 1 6-6z"/>
      <path d="M86 8v54" stroke="${fg}" stroke-width="3" stroke-dasharray="5 5"/>
      <path d="M43 13l6.5 14 15.5 2-11.3 10.7 2.9 15.3L43 47.5 29.4 55l2.9-15.3L21 29l15.5-2z" fill="${fg}"/></svg>`;

  // Ponte Hercílio Luz: cabo parabólico entre as torres + pendurais até o tabuleiro.
  const cable = (x) => 60 + 78 * (1 - ((x - 200) / 100) ** 2);
  let hangers = '';
  for (let x = 116; x <= 284; x += 14) hangers += `M${x} ${cable(x).toFixed(1)}V150`;
  for (let i = 1; i < 6; i++) hangers += `M${100 - i * 16} ${60 + i * 14}V150M${300 + i * 16} ${60 + i * 14}V150`;
  const tower = (x) => `M${x - 9} 200L${x - 6} 52H${x + 6}L${x + 9} 200M${x - 6} 60L${x + 7} 90L${x - 7} 120L${x + 8} 150M${x + 6} 60L${x - 7} 90L${x + 7} 120L${x - 8} 150`;
  const bridge = `
    <svg class="hm-bridge" viewBox="0 0 400 215">
      <path pathLength="1" d="M0 150H400M0 157H400" stroke-width="4"/>
      <path pathLength="1" class="d2" d="${tower(100)}"/><path pathLength="1" class="d2" d="${tower(300)}"/>
      <path pathLength="1" class="d2" d="M0 148L100 58Q200 218 300 58L400 148"/>
      <path pathLength="1" class="d3" d="${hangers}" stroke-width="1.5"/>
    </svg>`;

  const word = (text, theme) => [400, theme + ' hm-center', `<div class="hm-word" style="--fs:${(176 / text.length).toFixed(1)}cqw">${text}</div>`];
  const poster = (ev) => [550, 'hm-black', `<div class="hm-zoom" style="height:100%">${img(ev)}</div>`];

  const scenes = [
    [1500, 'hm-white hm-center', `<div class="hm-spin">${ticket('#111', '#FBD60F')}</div>`],
    [1900, 'hm-black', `${bridge}<div class="hm-floripa">${[...'Floripa'].map((c, i) => `<b style="--i:${i}">${c}</b>`).join('')}</div>`],
    [900, 'hm-yellow', `<div class="hm-pattern">${ticket('#111', '#FBD60F').repeat(60)}</div>`],
  ];

  if (picks.length >= 3) {
    const star = picks[1];
    scenes.push(
      [2700, 'hm-gray hm-center', `
        <div class="hm-phone">
          <div class="hm-bar"><img src="${LOGO}" alt=""></div>
          <div class="hm-list">${picks.map(ev => `<div class="hm-row">${img(ev)}<div>${name(ev)}<small>${when(ev)}</small></div></div>`).join('')}</div>
          <div class="hm-detail">${img(star)}<p>${name(star)}<small>${when(star)}</small></p><div class="hm-buy">Garantir ingresso</div></div>
        </div>`],
      [1700, 'hm-yellow', `<div class="hm-bora-wrap"><div class="hm-bora">Bora!</div></div><div class="hm-stub">${name(star)}<small>${when(star)}</small></div>`],
      poster(picks[0]),
      poster(picks[2]),
    );
  }

  scenes.push(word('Festa', 'hm-yellow'), word('Show', 'hm-black'), word('Praia', 'hm-yellow'));

  if (picks.length >= 3) {
    const col = (n) => `<div class="hm-col">${[0, 1, 2, 3].map(i => img(picks[(i + n) % picks.length])).join('')}</div>`;
    scenes.push([1700, 'hm-black', `<div class="hm-wall">${col(0)}${col(2)}${col(4)}</div>`]);
  }

  scenes.push([1700, 'hm-black hm-center', `<img class="hm-sign" src="${LOGO}" alt="">`]);

  root.insertAdjacentHTML('afterbegin', scenes.map(([, cls, html]) => `<div class="hm-scene ${cls}" aria-hidden="true">${html}</div>`).join(''));
  const els = [...root.querySelectorAll('.hm-scene')];
  const btn = document.getElementById('hero-motion-pause');

  // Movimento reduzido: só a assinatura, parada.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els[els.length - 1].classList.add('on');
    btn.hidden = true;
    return;
  }

  let current = 0, elapsed = 0, last = 0, frame = 0, visible = false, paused = false;
  els[0].classList.add('on');

  const tick = (now) => {
    // Teto por quadro: ao voltar de uma aba em segundo plano, não pula cenas.
    elapsed += Math.min(now - last, 1000);
    last = now;
    if (elapsed >= scenes[current][0]) {
      els[current].classList.remove('on');
      current = (current + 1) % els.length;
      els[current].classList.add('on');
      elapsed = 0;
    }
    frame = requestAnimationFrame(tick);
  };

  const sync = () => {
    const run = visible && !paused;
    root.classList.toggle('is-paused', !run);
    cancelAnimationFrame(frame);
    if (run) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };

  btn.addEventListener('click', () => {
    paused = !paused;
    btn.setAttribute('aria-label', paused ? 'Reproduzir animação' : 'Pausar animação');
    btn.querySelector('path').setAttribute('d', paused ? 'M4 2l10 6-10 6z' : 'M3 2h4v12H3zM9 2h4v12H9z');
    sync();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(root);
}
