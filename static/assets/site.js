(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const menu = $('#menu');
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.onclick = () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu(); menu.focus();
    }
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) closeMenu(); });
  $('#theme').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('vecchio-theme', root.dataset.theme); } catch {}
    draw();
  };
  $('#print')?.addEventListener('click', () => window.print());

  document.querySelectorAll('.paper-film').forEach(film => {
    const pauseIfHidden = () => {
      if (!film.getClientRects().length) film.querySelector('video').pause();
    };
    window.addEventListener('hashchange', pauseIfHidden);
    matchMedia('(max-width:959px)').addEventListener('change', pauseIfHidden);
  });

  const search = $('#search');
  if (search) {
    const select = $('#category');
    const posts = [...document.querySelectorAll('.post')];
    const params = new URLSearchParams(location.search);
    search.value = params.get('q') || '';
    select.value = params.get('category') || '';
    if (select.selectedIndex < 0) select.value = '';
    function filter() {
      let count = 0;
      const query = search.value.trim().toLowerCase();
      for (const row of posts) {
        const text = `${row.textContent} ${row.dataset.tags}`.toLowerCase();
        row.hidden = !text.includes(query) || !!select.value && !JSON.parse(row.dataset.categories).includes(select.value);
        if (!row.hidden) count++;
      }
      $('#count').textContent = count ? `${count} 篇` : '没有匹配的文章';
      $('#reset').hidden = !query && !select.value;
      const next = new URLSearchParams();
      if (query) next.set('q', search.value);
      if (select.value) next.set('category', select.value);
      history.replaceState(null, '', location.pathname + (next.size ? '?' + next : ''));
    }
    search.oninput = select.onchange = filter;
    $('#reset').onclick = () => { search.value = select.value = ''; filter(); search.focus(); };
    $('.filters').hidden = false;
    filter();
  }

  function copyOnClick(btn, label, getText) {
    const original = label.textContent;
    let timer;
    btn.onclick = async () => {
      const text = getText();
      try { await navigator.clipboard.writeText(text); label.textContent = '已复制'; }
      catch { window.prompt('请手动复制', text); }
      clearTimeout(timer);
      timer = setTimeout(() => label.textContent = original, 1600);
    };
  }
  document.querySelectorAll('[data-copy]').forEach(btn => copyOnClick(btn, btn.querySelector('span'), () => btn.dataset.copy));
  const article = $('.article-body');
  if (article) {
    const toc = $('#toc');
    const headings = article.querySelectorAll('h1,h2,h3');
    if (toc && headings.length) {
      headings.forEach((h, i) => {
        h.id ||= `section-${i}`;
        const link = document.createElement('a');
        link.href = '#' + encodeURIComponent(h.id);
        link.textContent = h.textContent;
        if (h.tagName === 'H3') link.style.paddingLeft = '1em';
        toc.append(link);
      });
      toc.hidden = false;
    }
    article.querySelectorAll('pre').forEach(pre => {
      const block = document.createElement('div');
      block.className = 'snippet';
      const btn = document.createElement('button');
      btn.textContent = '复制代码';
      pre.before(block);
      block.append(pre, btn);
      copyOnClick(btn, btn, () => pre.textContent);
    });
    function progress() {
      const height = root.scrollHeight - innerHeight;
      $('#progress').style.transform = `scaleX(${height > 0 ? Math.min(1, scrollY / height) : 1})`;
    }
    addEventListener('scroll', progress, {passive:true});
    new ResizeObserver(progress).observe(article);
  }

  // Project a rippling lattice onto the hero. Repaint only on resize or theme change.
  const canvas = $('#field');
  function draw() {
    if (!canvas) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(2, devicePixelRatio);
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const dark = root.dataset.theme === 'dark';
    for (let j = 0; j < 64; j++) {
      const z = j / 63;
      for (let i = 0; i <= 114; i++) {
        const x = i / 114;
        const y = .58 + .38*(z-.5) + .19*Math.sin(7*x + 3*z) + .12*Math.cos(11*x - 4*z) - .16*x;
        ctx.fillStyle = `hsla(${224-24*z},92%,${dark ? 72 : 51}%,${.22+.66*z})`;
        ctx.beginPath();
        ctx.arc(x*w, y*h, (.73+1.1*z)*Math.min(1,w/620), 0, 2*Math.PI);
        ctx.fill();
      }
    }
  }
  if (canvas) new ResizeObserver(draw).observe(canvas);
})();
