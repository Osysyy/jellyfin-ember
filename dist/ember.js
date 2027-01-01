/* Ember 1.0.1 | MIT licence | https://github.com/Osysyy/jellyfin-ember */
// Ember, a theme for Jellyfin 12: the parts that CSS alone cannot do. https://github.com/Osysyy/jellyfin-ember
// 1. A banner on the home page with the newest unwatched movies and shows.
// 2. A row of film collections ("Universes") and a wall of the whole library with filters.
// 3. "Surprise me": a wheel of posters that lands on something unwatched.
// 4. Lengths and ratings under posters.  5. The top bar on computers and the TV, and a tab bar on phones.
// 6. The same wall and filters on library pages and in folders, instead of Jellyfin's line of small buttons.
// 7. Tiles under the banner: Surprise me, Tonight (films that finish by a chosen time), Universes, In 4K.
// If anything here fails, Jellyfin carries on as normal without the banner.
(() => {
  'use strict';
  if (window.hmTheme) return;   // never run twice on one page
  window.hmTheme = true;
  const SLIDES = 6, HOLD_MS = 9000;
  const root = document.documentElement;
  root.classList.add('hm-on');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const api = () => window.ApiClient;
  const signedIn = () => { try { return api() && api().getCurrentUserId(); } catch { return null; } };
  const el = (tag, cls, props) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, props || {});

  const ICONS = {
    play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v5.5M12 7.4v.2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
    heart: '<path class="hm-fill" d="M12 20.2C5.6 15.6 3 12.4 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.8 0 3.4 1 4.4 2.7 1-1.7 2.6-2.7 4.4-2.7C18.9 4.2 21 6.2 21 8.9c0 3.5-2.6 6.7-9 11.3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    shuffle: '<path d="M3 7h3.2c1.6 0 3 .8 3.9 2.1l3.8 5.8c.9 1.3 2.3 2.1 3.9 2.1H21M3 17h3.2c1.6 0 3-.8 3.9-2.1M13.9 9.1C14.8 7.8 16.2 7 17.8 7H21M18.3 4.3 21 7l-2.7 2.7M18.3 14.3 21 17l-2.7 2.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    folder: '<path d="M3.5 7.2c0-1.1.9-2 2-2h3.7l2.3 2.5h7c1.1 0 2 .9 2 2v7.1c0 1.1-.9 2-2 2h-13c-1.1 0-2-.9-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    more: '<path d="M12 5.5v.1M12 12v.1M12 18.5v.1" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    down: '<path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    left: '<path d="m14.5 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    right: '<path d="m9.5 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    check: '<path d="m5.5 12.5 4.2 4.2 8.8-9.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    search: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    home: '<path d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-3.7v-5.3H9.2v5.3H5.5A1.5 1.5 0 0 1 4 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    movies: '<rect x="4" y="4.5" width="16" height="15" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.3 4.5v15M15.7 4.5v15M4 12h16M4 8.2h4.3M4 15.8h4.3M15.7 8.2H20M15.7 15.8H20" stroke="currentColor" stroke-width="1.6"/>',
    anime: '<path d="M3.5 5.5c5.6 1.4 11.4 1.4 17 0M5.5 10.8h13M8 6.6V20M16 6.6V20M12 6.6v4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    tvshows: '<rect x="3.5" y="7" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 3.2 4 3.8 4-3.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

  // The styles come from the file next to this one, so the two are always the same version. Custom CSS may hold a copy
  // as well (the Samsung TV app needs it there). If that copy is a different version it is switched off.
  // Pasted into a page instead of loaded from a file, this script uses whatever styles Custom CSS has.
  const STYLES = '1';   // must match --hm-v in ember.css; build.mjs checks it
  const HERE = (document.currentScript && document.currentScript.src) || '';
  const look = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  const styled = () => look('--hm-v') === STYLES;
  const sheet = /\/ember(\.min)?\.js(\?|$)/.test(HERE) && el('link', '', { rel: 'stylesheet', href: HERE.replace(/\.js(?=\?|$)/, '.css') });
  const loaded = new Promise((done) => {
    if (!sheet) return done();
    sheet.onload = done;
    sheet.onerror = () => { console.warn('Ember: could not load', sheet.href); done(); };
    document.head.append(sheet);
  });
  async function freshStyles() {
    await loaded;
    if (sheet && !styled()) for (const other of document.styleSheets) {
      if (other.ownerNode === sheet) continue;
      let rules;
      try { rules = [...other.cssRules]; } catch { continue; }   // another site's file, which can't be read
      for (let n = rules.length - 1; n >= 0; n--) if (rules[n].styleSheet !== undefined && /\/ember(\.min)?\.css/.test(rules[n].href)) other.deleteRule(n);
      if (rules.some((r) => r.selectorText === ':root' && r.style.getPropertyValue('--hm-ground'))) other.disabled = true;
    }
    return styled();
  }

  let slides = null, lastKey = 0;
  window.addEventListener('keydown', () => { lastKey = Date.now(); }, true);

  async function loadSlides() {
    if (slides && slides.user === signedIn() && Date.now() - slides.at < 600000) return slides.items;
    const c = api(), user = signedIn();
    const r = await c.getItems(user, {
      IncludeItemTypes: 'Movie,Series', Recursive: true, IsPlayed: false, SortBy: 'DateCreated', SortOrder: 'Descending',
      Limit: 40, Fields: 'Overview,Genres,Width', ImageTypeLimit: 1, EnableTotalRecordCount: false
    });
    const best = new Map();
    for (const i of r.Items) {
      if (!(i.BackdropImageTags || []).length) continue;
      const key = `${i.Name}|${i.ProductionYear}`, had = best.get(key);
      if (!had) best.set(key, i);
      else if ((i.Width || 0) > (had.Width || 0)) best.set(key, i);   // two copies of a film: show the sharper one
    }
    slides = { user, at: Date.now(), items: [...best.values()].slice(0, SLIDES) };
    return slides.items;
  }

  const image = (i, type, maxWidth) => api().getScaledImageUrl(i.Id, {
    type, maxWidth, quality: 88, tag: type === 'Backdrop' ? i.BackdropImageTags[0] : i.ImageTags[type]
  });
  const minutes = (i) => Math.round((i.RunTimeTicks || 0) / 6e8);
  const runtime = (i) => {
    if (i.Type === 'Series') return i.ChildCount ? `${i.ChildCount} season${i.ChildCount > 1 ? 's' : ''}` : 'Series';
    const m = minutes(i);
    return m ? (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`) : i.RunTimeTicks ? `${Math.round(i.RunTimeTicks / 1e7)}s` : '';
  };
  const detailsUrl = (i) => `#/details?id=${i.Id}&serverId=${i.ServerId}`;
  const isTv = () => root.classList.contains('layout-tv');
  const BACK_KEYS = [27, 461, 10009];   // Escape, and Back on LG and Samsung remotes
  const isBack = (e) => e.key === 'Escape' || BACK_KEYS.includes(e.keyCode);
  const arrow = (e) => ({ ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key] || { 37: 'left', 39: 'right', 38: 'up', 40: 'down' }[e.keyCode]);

  // A Play button that works through Jellyfin's own play action, so the phone apps use their own players.
  // It must sit inside the element made by playable(). Jellyfin's component library takes the name as plain text.
  function playable(cls) {
    const box = document.createElement('div', 'emby-itemscontainer');
    box.setAttribute('is', 'emby-itemscontainer');
    box.classList.add(cls);
    return box;
  }
  function playButton(i) {
    const at = (i.UserData && i.UserData.PlaybackPositionTicks) || 0;
    const b = el('button', 'hm-btn hm-btn-main itemAction', { type: 'button', innerHTML: `${icon('play')}${at > 0 ? 'Resume' : 'Play'}` });
    const data = { action: 'resume', id: i.Id, serverid: i.ServerId, type: i.Type, mediatype: i.MediaType || '', isfolder: String(!!i.IsFolder), positionticks: at };
    Object.entries(data).forEach(([k, v]) => b.setAttribute(`data-${k}`, v));
    return b;
  }
  function facts(i, cls) {
    const list = el('ul', cls);
    if (i.CommunityRating) list.append(el('li', 'hm-rating', { textContent: i.CommunityRating.toFixed(1) }));
    [i.ProductionYear, runtime(i), ...(i.Genres || []).slice(0, 2)].filter(Boolean).forEach((f) => list.append(el('li', '', { textContent: f })));
    return list;
  }

  // Every movie and show, read once and shared by the wall, the wheel and the lines under posters.
  let shelf = null, libraries = null;
  function userViews() {
    const user = signedIn();
    if (libraries && libraries.user === user) return libraries.ready;
    const ready = api().getUserViews({}, user).then((r) => r.Items);
    libraries = { user, ready };
    ready.catch(() => { libraries = null; });
    return ready;
  }
  function library() {
    const user = signedIn();
    if (shelf && shelf.user === user && Date.now() - shelf.at < 180000) return shelf.ready;
    const ready = (async () => {
      const c = api();
      const views = await userViews();
      const ofType = (t) => views.filter((v) => v.CollectionType === t);
      const shown = [...ofType('movies'), ...ofType('tvshows').reverse()];   // Movies, Shows, Anime
      const [sets, ...lists] = await Promise.all([
        c.getItems(user, { IncludeItemTypes: 'BoxSet', Recursive: true, Fields: 'ChildCount,ProviderIds', ImageTypeLimit: 1, EnableTotalRecordCount: false }),
        ...shown.map((v) => c.getItems(user, {
          ParentId: v.Id, IncludeItemTypes: 'Movie,Series', Recursive: true, SortBy: 'DateCreated', SortOrder: 'Descending',
          Fields: 'Genres,Width,DateCreated,ChildCount,ProviderIds,SortName', ImageTypeLimit: 1, EnableTotalRecordCount: false
        }))
      ]);
      const byId = new Map(), best = new Map();
      lists.forEach((r, n) => r.Items.forEach((i) => {
        i.hmLibrary = shown[n].Name;
        byId.set(i.Id, i);
        const key = `${i.Type}|${i.Name}|${i.ProductionYear}`, had = best.get(key);
        if (!had || (i.Width || 0) > (had.Width || 0)) best.set(key, i);   // two copies of a film count once
      }));
      return { views: shown, kinds: shown.map((v) => v.Name), byId, titles: [...best.values()], sets: sets.Items };
    })();
    shelf = { user, at: Date.now(), ready };
    ready.catch(() => { shelf = null; });
    return ready;
  }

  function heartButton(i) {
    const b = el('button', 'hm-btn hm-btn-icon hm-heart', { type: 'button', innerHTML: icon('heart') });
    const paint = () => {
      const on = !!(i.UserData && i.UserData.IsFavorite);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Remove from favourites' : 'Add to favourites');
      b.title = b.getAttribute('aria-label');
    };
    b.addEventListener('click', async () => {
      const want = !(i.UserData && i.UserData.IsFavorite);
      i.UserData = { ...i.UserData, IsFavorite: want }; paint();
      try { await api().updateFavoriteStatus(signedIn(), i.Id, want); }
      catch { i.UserData.IsFavorite = !want; paint(); }   // the server said no, so show what is true
    });
    paint();
    return b;
  }

  function buildBanner(items) {
    const hero = el('section', 'hm-hero');
    hero.setAttribute('aria-label', 'New in your library');
    const art = el('div', 'hm-hero-art');
    const copy = playable('hm-hero-copy');
    const nav = el('div', 'hm-hero-nav');
    const pause = el('button', 'hm-btn hm-hero-pause', { type: 'button' });
    nav.append(pause);
    hero.append(art, copy);
    if (items.length > 1) hero.append(nav);

    const tv = root.classList.contains('layout-tv');
    let at = -1, timer = 0, held = calm.matches;
    const pics = items.map(() => null);
    const thumbs = items.map((i, n) => {
      const b = el('button', 'hm-thumb', { type: 'button' });
      b.setAttribute('aria-label', i.Name);
      b.append(el('img', '', { src: image(i, 'Backdrop', 240), alt: '', loading: 'lazy' }));
      b.addEventListener('click', () => { hold(true); show(n); if (tv) copy.querySelector('.hm-btn-main').focus(); });
      if (tv) b.addEventListener('focus', () => { hold(true); show(n); });   // with a remote, landing on a picture shows it
      nav.append(b);
      return b;
    });

    function show(n) {
      n = (n + items.length) % items.length;
      if (n === at) return;
      at = n;
      const i = items[n];
      if (!pics[n]) { pics[n] = el('img', '', { alt: '', src: image(i, 'Backdrop', window.innerWidth > 800 ? 1920 : 1080) }); art.append(pics[n]); void pics[n].offsetWidth; }
      const on = () => pics.forEach((p, k) => p && p.classList.toggle('is-on', k === at));
      if (pics[n].complete) on(); else pics[n].addEventListener('load', on, { once: true });
      thumbs.forEach((t, k) => t.setAttribute('aria-current', String(k === n)));

      const title = el('h1', 'hm-hero-title');
      if (i.ImageTags && i.ImageTags.Logo) title.append(el('img', '', { src: image(i, 'Logo', 840), alt: i.Name }));
      else title.append(el('span', '', { textContent: i.Name }));
      const text = el('p', 'hm-hero-text', { textContent: i.Overview || '' });
      const actions = el('div', 'hm-hero-actions');
      const play = playButton(i);
      const more = el('a', 'hm-btn', { href: detailsUrl(i), innerHTML: `${icon('info')}Details` });
      const heart = heartButton(i);
      actions.append(play, more, heart);
      const f = document.activeElement, had = copy.contains(f) && (f.classList.contains('hm-btn-main') ? play : f.classList.contains('hm-heart') ? heart : more);
      copy.replaceChildren(title, facts(i, 'hm-hero-meta'), text, actions);
      if (had) had.focus({ preventScroll: true });
    }
    function tick() {
      clearTimeout(timer);
      if (held) return;
      timer = setTimeout(() => {
        if (!hero.isConnected) return;
        // On a TV the highlight rests on Play, so keep changing until someone uses the remote.
        const busy = tv ? Date.now() - lastKey < HOLD_MS : hero.matches(':hover') || hero.contains(document.activeElement);
        if (!document.hidden && hero.offsetParent && !busy) show(at + 1);
        tick();
      }, HOLD_MS);
    }
    function hold(on) {
      held = on;
      pause.innerHTML = icon(held ? 'play' : 'pause');
      pause.setAttribute('aria-label', held ? 'Start the slideshow' : 'Pause the slideshow');
      tick();
    }
    pause.addEventListener('click', () => hold(!held));
    let x0 = null;
    hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) { hold(true); show(at + (dx < 0 ? 1 : -1)); }
    }, { passive: true });
    // Left and Right on a remote step along Play, Details and the small pictures. Jellyfin's own
    // navigation picks the nearest thing on screen, which jumps from Details to the row below.
    if (tv) hero.addEventListener('keydown', (e) => {
      const step = { right: 1, left: -1 }[arrow(e)];
      if (!step) return;
      const stops = [...copy.querySelectorAll('.hm-btn'), ...thumbs].filter((x) => x.isConnected);
      const from = stops.indexOf(document.activeElement);
      if (from < 0) return;
      e.preventDefault(); e.stopPropagation();
      const first = stops.length - thumbs.length;   // where the pictures start
      const next = from === first - 1 && step === 1 ? thumbs[at] : stops[from + step];   // enter the pictures at the one showing
      if (next) next.focus({ preventScroll: true });
    });
    show(0); hold(held);
    return hero;
  }

  let building = false;
  async function placeBanner() {
    if (building || !signedIn()) return;
    const home = document.querySelector('#homeTab .homeSectionsContainer');
    if (!home || !home.parentElement || home.parentElement.querySelector('.hm-hero')) return;
    building = true;
    try {
      const items = await loadSlides();
      if (items.length && home.isConnected && !home.parentElement.querySelector('.hm-hero')) {
        const hero = buildBanner(items);
        (home.parentElement.querySelector('.hm-tiles') || home).before(hero);   // whichever of the two loads first, the banner is on top
        // Start the remote's highlight on Play, unless someone has already moved it.
        if (root.classList.contains('layout-tv') && !lastKey) setTimeout(() => { if (!lastKey && hero.isConnected) hero.querySelector('.hm-btn-main').focus(); }, 900);
      }
    } finally { building = false; }
  }

  async function addFacts() {
    if (!signedIn()) return;
    const cards = document.querySelectorAll('.card[data-type="Movie"]:not([data-hm]),.card[data-type="Series"]:not([data-hm])');
    if (!cards.length) return;
    const { byId } = await library();
    cards.forEach((c) => {
      const i = byId.get(c.dataset.id), line = c.querySelector('.cardText-secondary');
      if (!line || c.hasAttribute('data-hm')) return;
      c.setAttribute('data-hm', '');
      if (!i) return;
      if (i.Type === 'Movie' && minutes(i)) line.append(el('span', 'hm-len', { textContent: runtime(i) }));
      if (i.CommunityRating) line.append(el('span', 'hm-rating', { textContent: i.CommunityRating.toFixed(1) }));
    });
  }

  // ---------- Universes: film collections as wide picture tiles ----------

  function buildUniverses({ sets, titles }) {
    const tiles = sets.map((b) => {
      const tmdb = b.ProviderIds && b.ProviderIds.Tmdb;
      const films = tmdb ? titles.filter((i) => i.ProviderIds && i.ProviderIds.TmdbCollection === tmdb).length : 0;
      return { b, count: films || b.ChildCount || 0, name: b.Name.replace(/\s+Collection\b/, '') };
    }).filter((t) => t.count > 1 && (t.b.BackdropImageTags || []).length).sort((x, y) => y.count - x.count || x.name.localeCompare(y.name));
    if (tiles.length < 3) return null;
    const box = el('section', 'hm-universes');
    const head = el('div', 'hm-head');
    head.append(el('h2', 'hm-h2', { textContent: 'Universes' }));
    const row = el('div', 'hm-row');
    tiles.forEach(({ b, count, name }) => {
      const a = el('a', 'hm-universe', { href: detailsUrl(b) });
      a.append(el('img', '', { src: image(b, 'Backdrop', 640), alt: '', loading: 'lazy' }), el('span', 'hm-universe-name', { textContent: name }), el('span', 'hm-universe-count', { textContent: `${count} films` }));
      row.append(a);
    });
    if (!isTv()) {
      const step = (name, label, way) => {
        const b = el('button', 'hm-round', { type: 'button', innerHTML: icon(name) });
        b.setAttribute('aria-label', label);
        b.addEventListener('click', () => row.scrollBy({ left: way * row.clientWidth * .85, behavior: calm.matches ? 'auto' : 'smooth' }));
        return b;
      };
      const back = step('left', 'Earlier collections', -1), next = step('right', 'More collections', 1);
      const ends = () => { back.disabled = row.scrollLeft < 8; next.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; };
      row.addEventListener('scroll', ends, { passive: true });
      setTimeout(ends, 400);
      const nav = el('div', 'hm-steps'); nav.append(back, next); head.append(nav);
    }
    box.append(head, row);
    return box;
  }

  // ---------- The library wall ----------

  const has = (...names) => (i) => (i.Genres || []).some((g) => names.includes(g));
  const MOODS = [
    ['Any mood', () => true],
    ['Funny', has('Comedy')],
    ['Action', has('Action', 'Action & Adventure', 'Adventure')],
    ['Sci-fi', has('Science Fiction', 'Sci-Fi & Fantasy')],
    ['Fantasy', has('Fantasy')],
    ['Tense', has('Thriller', 'Crime', 'Mystery', 'Horror')],
    ['Family', has('Family', 'Kids')],
    ['Animated', has('Animation')],
    ['Drama', has('Drama', 'Romance', 'History', 'War & Politics')]
  ];
  const LENGTHS = [   // a length only makes sense for a film
    ['Any length', () => true],
    ['Under 1h 40m', (i) => i.Type === 'Movie' && minutes(i) < 100],
    ['Under 2h 10m', (i) => i.Type === 'Movie' && minutes(i) < 130],
    ['Over 2h 10m', (i) => i.Type === 'Movie' && minutes(i) >= 130]
  ];
  const title = (i) => (i.SortName || i.Name).toLowerCase();
  const SORTS = [
    ['Newest first', (a, b) => String(b.DateCreated).localeCompare(String(a.DateCreated))],
    ['Highest rated', (a, b) => (b.CommunityRating || 0) - (a.CommunityRating || 0), (i) => i.CommunityRating],
    ['Latest release', (a, b) => (b.ProductionYear || 0) - (a.ProductionYear || 0) || title(a).localeCompare(title(b)), (i) => i.ProductionYear],
    ['A to Z', (a, b) => title(a).localeCompare(title(b), undefined, { numeric: true })]
  ];
  const state = (i) => i.UserData || {};
  const begun = (i) => !state(i).Played && (state(i).PlaybackPositionTicks > 0 || state(i).PlayedPercentage > 0);
  const STATES = [
    ['All', () => true],
    ['Not started', (i) => i.Type !== 'Folder' && !state(i).Played && !begun(i)],
    ['Started', (i) => i.Type !== 'Folder' && begun(i)],
    ['Watched', (i) => i.Type !== 'Folder' && !!state(i).Played],
    ['Favourites', (i) => !!state(i).IsFavorite]
  ];
  const years = (from, to) => (i) => i.ProductionYear >= from && i.ProductionYear <= to;
  const YEARS = [['Any year', () => true], ['2020s', years(2020, 2029)], ['2010s', years(2010, 2019)], ['2000s', years(2000, 2009)], ['Before 2000', years(1, 1999)]];
  const QUALITIES = [['Any quality', () => true], ['4K', (i) => i.Width >= 3800], ['Full HD', (i) => i.Width >= 1900 && i.Width < 3800], ['Below Full HD', (i) => i.Width > 0 && i.Width < 1900]];
  const MENUS = { mood: ['Mood', MOODS], length: ['Length', LENGTHS], year: ['Released', YEARS], quality: ['Quality', QUALITIES] };
  const newPick = (sort) => ({ kind: '', state: 0, mood: 0, length: 0, year: 0, quality: 0, sort, find: '' });
  const homePick = newPick(0);   // what is chosen on the home page, kept while the app is open
  const folder = (i) => (i.Type === 'Folder' ? 0 : 1);   // folders stay in front of the videos beside them
  const matching = (titles, p = homePick) => titles.filter((i) => (!p.kind || i.hmLibrary === p.kind) && STATES[p.state][1](i)
    && Object.keys(MENUS).every((k) => MENUS[k][1][p[k]][1](i))
    && (!p.find || i.Name.toLowerCase().includes(p.find))).sort((a, b) => folder(a) - folder(b) || SORTS[p.sort][1](a, b));
  // A choice is only worth showing if it finds something, but not everything.
  const worth = (options, titles) => options.map(([, fits], n) => { const c = n ? titles.filter(fits).length : 1; return !n || (c > 0 && c < titles.length); });

  function posterCard(i) {
    const a = el('a', 'hm-card', { href: i.Type === 'Folder' ? `#/list?parentId=${i.Id}&serverId=${i.ServerId}` : detailsUrl(i) });
    const pic = el('div', 'hm-card-pic');
    if (i.ImageTags && i.ImageTags.Primary) pic.append(el('img', '', { src: image(i, 'Primary', isTv() ? 480 : 420), alt: '', loading: 'lazy' }));
    else pic.append(el('span', 'hm-card-blank', { innerHTML: icon(i.Type === 'Folder' ? 'folder' : 'movies') }));
    const u = i.UserData || {};
    if (u.Played) { const t = el('span', 'hm-seen', { innerHTML: icon('check') }); t.setAttribute('role', 'img'); t.setAttribute('aria-label', 'Watched'); pic.append(t); }
    if (u.PlaybackPositionTicks > 0 && i.RunTimeTicks) {
      const bar = el('span', 'hm-bar'); bar.append(el('span', '')); bar.firstChild.style.width = `${Math.min(100, u.PlaybackPositionTicks / i.RunTimeTicks * 100)}%`; pic.append(bar);
    }
    const line = el('div', 'hm-card-line'), inside = i.ChildCount || 0;
    if (i.Type === 'Folder' || i.Type === 'BoxSet') line.append(el('span', '', { textContent: inside ? `${inside} ${i.Type === 'BoxSet' ? 'film' : 'item'}${inside > 1 ? 's' : ''}` : '' }));
    else {
      if (i.ProductionYear) line.append(el('span', '', { textContent: i.ProductionYear }));
      if (runtime(i)) line.append(el('span', 'hm-len', { textContent: runtime(i) }));
    }
    if (i.CommunityRating) line.append(el('span', 'hm-rating', { textContent: i.CommunityRating.toFixed(1) }));
    a.append(pic, el('div', 'hm-card-name', { textContent: i.Name }), line);
    return a;
  }

  // A small menu that works the same with a mouse, a finger and a remote.
  let openMenu = null;
  function menu(name, options, get, set, show) {
    const wrap = el('div', 'hm-menu');
    const b = el('button', 'hm-chip', { type: 'button' });
    b.setAttribute('aria-haspopup', 'menu');
    const list = el('div', 'hm-menu-list', { hidden: true });
    list.setAttribute('role', 'menu'); list.setAttribute('aria-label', name);
    const paint = () => {
      b.innerHTML = icon('down'); b.prepend(options[get()][0]);
      b.setAttribute('aria-label', `${name}: ${options[get()][0]}`);
      b.classList.toggle('is-on', get() !== 0);
      [...list.children].forEach((c, n) => c.setAttribute('aria-checked', String(n === get())));
    };
    const close = (focus) => { list.hidden = true; b.setAttribute('aria-expanded', 'false'); if (openMenu === close) openMenu = null; if (focus) b.focus({ preventScroll: true }); };
    options.forEach(([label], n) => {
      const o = el('button', 'hm-option', { type: 'button', innerHTML: icon('check') });
      o.append(label); o.setAttribute('role', 'menuitemradio'); o.hidden = !!show && !show[n];
      o.addEventListener('click', () => { set(n); paint(); close(true); });
      list.append(o);
    });
    b.addEventListener('click', () => {
      if (!list.hidden) return close(true);
      if (openMenu) openMenu(false);
      list.hidden = false; b.setAttribute('aria-expanded', 'true'); openMenu = close;
      list.classList.toggle('from-right', wrap.getBoundingClientRect().left > window.innerWidth / 2);
      list.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
      list.children[get()].focus({ preventScroll: true });
    });
    wrap.addEventListener('keydown', (e) => {
      if (list.hidden) return;
      const way = arrow(e), items = [...list.children].filter((x) => !x.hidden), at = items.indexOf(document.activeElement);
      if (isBack(e)) close(true);
      else if (way === 'down' || way === 'up') items[(at + (way === 'down' ? 1 : -1) + items.length) % items.length].focus({ preventScroll: true });
      else if (e.key === 'Tab') { close(false); return; }
      else if (!way) return;
      e.preventDefault(); e.stopPropagation();
    });
    b.setAttribute('aria-expanded', 'false');
    wrap.append(b, list); paint();
    return { wrap, paint };
  }
  document.addEventListener('pointerdown', (e) => { if (openMenu && !e.target.closest('.hm-menu')) openMenu(false); });

  let keepCards = 0;   // how many posters were open before going into a film
  // page is set on a library page or in a folder: { name, pick, wide, tools, reload }
  function buildWall({ titles, kinds = [] }, page) {
    const pick = page ? page.pick : homePick, tv = isTv();
    const box = el('section', 'hm-wall');
    const head = el('div', 'hm-head'), count = el('span', 'hm-count');
    count.setAttribute('aria-live', 'polite');
    const name = el(page ? 'h1' : 'h2', 'hm-h2', { textContent: page ? page.name : 'Your library' });
    head.append(name, count);
    const surprise = el('button', 'hm-btn hm-surprise', { type: 'button', innerHTML: `${icon('shuffle')}Surprise me` });
    surprise.addEventListener('click', () => openWheel(titles, surprise, false, pick));
    ['pointerenter', 'focus'].forEach((t) => surprise.addEventListener(t, () => dealDeck(titles), { once: true }));

    const bar = el('div', 'hm-filters'), types = el('div', 'hm-types'), menus = el('div', 'hm-menus');
    types.setAttribute('role', 'group'); types.setAttribute('aria-label', page ? 'Show' : 'Type');
    const states = worth(STATES, titles), key = page ? 'state' : 'kind';
    const chips = (page ? STATES.map(([label], n) => [n, label]).filter(([n]) => states[n]) : [['', 'All'], ...kinds.map((k) => [k, k])]).map(([k, label]) => {
      const b = el('button', 'hm-chip', { type: 'button', textContent: label });
      b.addEventListener('click', () => { pick[key] = k; draw(); });
      types.append(b);
      return [k, b];
    });
    if (!chips.some(([k]) => k === pick[key])) pick[key] = chips[0][0];
    const all = [];
    const addMenu = (key, label, options, show) => {
      if (show && !show[pick[key]]) pick[key] = show.indexOf(true);
      if (!show || show.filter(Boolean).length > 1) all.push(menu(label, options, () => pick[key], (n) => { pick[key] = n; draw(); }, show));
    };
    (page ? Object.keys(MENUS) : ['mood', 'length']).forEach((k) => addMenu(k, ...MENUS[k], page && worth(MENUS[k][1], titles)));
    addMenu('sort', 'Sort', SORTS, page && SORTS.map(([, , has]) => !has || titles.some(has)));
    menus.append(...all.map((m) => m.wrap));
    if (chips.length > 1) bar.append(types);
    if (page && tv && !page.named && chips.length > 1) { types.append(count); head.classList.add('is-bare'); }   // the tab above already names the page
    if (titles.length > 1) bar.append(menus);

    // On a library page the list is one of Jellyfin's own, which brings its menu (right-click, or hold on a phone) and its updates.
    const grid = page ? playable('hm-grid') : el('div', 'hm-grid');
    if (page) { grid.classList.add('itemsContainer'); grid.setAttribute('data-multiselect', 'false'); grid.refreshItems = () => page.reload(box); grid.classList.toggle('is-wide', !!page.wide); grid.classList.toggle('has-menu', typeof grid.notifyRefreshNeeded === 'function'); }   // that part of Jellyfin only loads with the home page
    const more = el('button', 'hm-btn hm-more', { type: 'button', textContent: 'Show more' });
    const none = el('div', 'hm-none', { hidden: true });
    const clear = el('button', 'hm-btn', { type: 'button', textContent: 'Clear filters' });
    clear.addEventListener('click', () => { Object.assign(pick, newPick(pick.sort)); if (find) find.value = ''; all.forEach((m) => m.paint()); draw(); chips[0][1].focus(); });
    none.append(el('p', '', { textContent: !titles.length ? 'This folder is empty.' : page ? 'Nothing here matches that.' : 'Nothing in your library matches that.' }));
    if (titles.length) none.append(clear);

    let find = null;
    const tools = el('div', 'hm-tools');
    if (!tv && titles.length > 6) {
      const field = el('label', 'hm-find', { innerHTML: icon('search') });
      find = el('input', '', { type: 'search', placeholder: 'Find a title', value: pick.find, autocomplete: 'off' });
      find.setAttribute('aria-label', page ? `Find a title in ${page.name}` : 'Find a title in your library');
      find.addEventListener('input', () => { pick.find = find.value.trim().toLowerCase(); draw(); });
      field.append(find, el('kbd', 'hm-key', { textContent: '/' })); tools.append(field);
    }
    const own = page ? [...page.tools, ...(page.wheel ? [surprise] : [])] : [surprise];
    if (tv) menus.prepend(...own);   // in line with the filters, where a remote passes by
    else { tools.append(...own); head.append(tools); }
    if (tv && own.length && !menus.isConnected) bar.append(menus);

    let shown = 0, list = [];
    const perRow = () => Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length);
    const add = (rows) => {
      const n = perRow(), next = Math.min(list.length, (Math.floor(shown / n) + rows) * n);
      grid.append(...list.slice(shown, next).map(page ? pageCard : posterCard));
      shown = next; more.hidden = shown >= list.length;
    };
    more.addEventListener('click', () => { const from = shown; add(page ? 30 : 4); if (grid.children[from]) grid.children[from].querySelector(':scope > a, :scope').focus({ preventScroll: true }); });
    function draw() {
      list = matching(titles, pick); shown = 0; grid.replaceChildren();
      chips.forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === pick[key])));
      const thing = page ? page.thing : 'title';
      count.textContent = `${list.length} ${thing}${list.length === 1 ? '' : 's'}`;
      none.hidden = list.length > 0; surprise.disabled = !list.length;
      add(page ? 30 : tv ? 2 : 3);
      while (shown < Math.min(keepCards, list.length)) add(4);
    }
    box.append(head, bar, grid, none, more);
    box.hmDraw = draw; box.hmHead = head;
    return box;
  }

  // ---------- Pop-ups ----------

  // Shows a full-screen box over the page and returns the function that closes it.
  function modal(box, from, onClose) {
    const others = [...document.body.children].filter((x) => !x.inert && x.tagName !== 'SCRIPT');
    const gone = () => close(false);
    function close(back = true) {
      if (onClose) onClose();
      window.removeEventListener('hashchange', gone);
      others.forEach((x) => { x.inert = false; });
      root.classList.remove('hm-locked');
      box.remove();
      if (back && from.isConnected) from.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', gone);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.addEventListener('focusin', (e) => e.stopPropagation());   // on a TV Jellyfin scrolls whatever has the highlight to the middle
    document.body.append(box);
    others.forEach((x) => { x.inert = true; });
    root.classList.add('hm-locked');
    return close;
  }
  function closeButton(cls) {
    const b = el('button', `hm-round ${cls}`, { type: 'button', innerHTML: icon('close') });
    b.setAttribute('aria-label', 'Close');
    return b;
  }

  // The next thing to highlight when an arrow is pressed.
  function nearest(stops, from, way) {
    const mid = (x) => { const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; };
    const a = mid(from), flat = way === 'left' || way === 'right', sign = way === 'left' || way === 'up' ? -1 : 1;
    let best = null, least = Infinity;
    stops.forEach((s) => {
      if (s === from) return;
      const b = mid(s), along = sign * (flat ? b.x - a.x : b.y - a.y), across = Math.abs(flat ? b.y - a.y : b.x - a.x);
      if (along < 4 || (flat ? across > Math.max(a.h, b.h) / 2 : along < Math.min(a.h, b.h) / 2)) return;
      const score = along + across * (flat ? 3 : .6);
      if (score < least) { least = score; best = s; }
    });
    return best;
  }

  // A page of posters. draw(grid) fills it and returns the line under the heading.
  function openSheet({ name, chips, draw, empty }, from) {
    const box = el('div', 'hm-sheet'), inner = el('div', 'hm-sheet-in');
    box.setAttribute('aria-label', name);
    const head = el('div', 'hm-sheet-head'), lead = el('p', 'hm-sheet-lead'), shut = closeButton('hm-sheet-close');
    lead.setAttribute('aria-live', 'polite');
    const words = el('div', ''); words.append(el('h2', 'hm-sheet-title', { textContent: name }), lead);
    head.append(words, shut);
    const grid = el('div', 'hm-grid'), none = el('p', 'hm-none', { textContent: empty, hidden: true });
    let at = 0;
    const fill = () => {
      grid.replaceChildren(...draw(at).map(([i, line]) => { const c = posterCard(i); if (line) c.querySelector('.hm-card-line').replaceChildren(el('span', '', { textContent: line })); return c; }));
      none.hidden = grid.children.length > 0;
      lead.textContent = chips ? chips.lead(grid.children.length) : `${grid.children.length} films`;
    };
    inner.append(head);
    const row = el('div', 'hm-types hm-sheet-chips');
    if (chips) {
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', chips.name);
      chips.labels.forEach((label, n) => {
        const b = el('button', 'hm-chip', { type: 'button', textContent: label });
        b.addEventListener('click', () => { at = n; paint(); fill(); });
        row.append(b);
      });
      inner.append(row);
    }
    const paint = () => [...row.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === at)));
    inner.append(grid, none); box.append(inner);
    paint(); fill();
    const close = modal(box, from);
    shut.addEventListener('click', () => close());
    box.addEventListener('keydown', (e) => {
      const way = arrow(e);
      if (isBack(e)) close();
      else if (way) {
        const to = nearest([shut, ...row.children, ...grid.children], document.activeElement, way);
        if (to) { to.focus({ preventScroll: true }); const behavior = calm.matches ? 'auto' : 'smooth'; if (to.parentElement === grid) to.scrollIntoView({ block: 'center', behavior }); else box.scrollTo({ top: 0, behavior }); }
      } else return;
      e.preventDefault(); e.stopPropagation();
    });
    (row.children[at] || grid.firstElementChild || shut).focus({ preventScroll: true });
  }

  const clock = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const evening = () => { const h = new Date().getHours(); return h >= 17 || h < 4; };

  // Films that finish by a chosen time, counting only what is left of one already started.
  function openTonight(titles, from) {
    const half = 1800000, first = Math.ceil((Date.now() + 80 * 60000) / half) * half;
    const ends = [0, 1, 2, 3, 5].map((n) => first + n * half);
    const left = (i) => (i.RunTimeTicks - ((i.UserData && i.UserData.PlaybackPositionTicks) || 0)) / 1e4;
    const day = new Date().toDateString();
    const dice = (i) => { let h = 7; for (const ch of day + i.Id) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };   // a new mix each day, the same all evening
    const films = titles.filter((i) => i.Type === 'Movie' && i.RunTimeTicks && !(i.UserData && i.UserData.Played));
    openSheet({
      name: evening() ? 'Tonight' : 'Right now',
      empty: 'No unwatched film is that short. Pick a later time.',
      chips: { name: 'Finish by', labels: ends.map((t) => `By ${clock(t)}`), lead: (n) => (n ? 'Unwatched films that finish in time if you press Play now.' : '') },
      draw: (n) => {
        const fits = films.filter((i) => Date.now() + left(i) <= ends[n]).sort((a, b) => left(b) - left(a)).slice(0, 24);   // the ones that fill the time best
        const some = fits.sort((a, b) => dice(a) - dice(b)).slice(0, 12);
        return some.sort((a, b) => (b.CommunityRating || 0) - (a.CommunityRating || 0)).map((i) => [i, `Ends at ${clock(Date.now() + left(i))}`]);
      }
    }, from);
  }
  const sharp = (titles) => titles.filter((i) => i.Type === 'Movie' && i.Width >= 3800);

  // ---------- Surprise me: a wheel of posters that lands on one ----------

  const landed = [];   // the last few picks, so it does not repeat itself
  const small = (i) => image(i, 'Primary', 220);
  let deck = null;     // the posters on the rings, shuffled once and fetched before they are needed
  function dealDeck(titles) {
    if (deck && deck.from === titles) return deck.order;
    deck = { from: titles, order: titles.filter((i) => i.ImageTags && i.ImageTags.Primary).sort(() => Math.random() - .5) };
    deck.ready = deck.order.slice(0, 55).map((i) => el('img', '', { src: small(i) }));
    return deck.order;
  }
  function openWheel(titles, from, any, pick) {
    const fits = any ? titles : matching(titles, pick), fresh = fits.filter((i) => !(i.UserData && i.UserData.Played));
    const pool = fresh.length ? fresh : fits;
    if (!pool.length) return;
    const wheel = el('div', 'hm-wheel');
    wheel.setAttribute('aria-label', 'Surprise me');
    const glow = el('div', 'hm-wheel-art');
    const stage = el('div', 'hm-wheel-stage');
    const order = dealDeck(titles);
    let n = 0;
    const rings = [[35, 12], [55, 18], ...(isTv() || window.innerWidth < 900 ? [] : [[76, 25]])].map(([radius, many], r) => {
      const ring = el('div', `hm-ring hm-ring-${r + 1}`);
      for (let k = 0; k < many; k++) {
        const p = el('img', '', { alt: '' });
        p.addEventListener('load', () => p.classList.add('is-in'), { once: true });
        p.src = small(order[n++ % order.length]);
        p.style.transform = `rotate(${k * 360 / many}deg) translateY(calc(var(--u) * -${radius}))`;
        ring.append(p);
      }
      stage.append(ring);
      return ring;
    });
    const centre = el('div', 'hm-wheel-centre'), face = el('img', '', { alt: '' });
    centre.append(face); stage.append(centre);
    const words = el('div', 'hm-wheel-words');
    const said = el('div', 'hm-wheel-said'); said.setAttribute('aria-live', 'polite');
    const copy = playable('hm-wheel-actions');
    const shut = closeButton('hm-wheel-close');
    const again = el('button', 'hm-btn', { type: 'button', innerHTML: `${icon('shuffle')}Spin again` });
    words.append(said, copy);
    wheel.append(glow, stage, words, shut);

    let run = 0;
    const angle = rings.map(() => 0);
    async function spin() {
      const mine = ++run;
      let left = pool.filter((i) => !landed.includes(i.Id));
      if (!left.length) { landed.length = 0; left = pool; }
      const film = left[Math.floor(Math.random() * left.length)];
      landed.push(film.Id); if (landed.length > 12) landed.shift();
      wheel.classList.remove('is-landed');
      again.disabled = true;
      const big = el('img', '', { src: image(film, 'Primary', 600) });   // fetched while the wheel turns
      if (!calm.matches) {
        const ms = 2600;
        rings.forEach((ring, r) => {
          const to = angle[r] + (r % 2 ? -1 : 1) * (260 - r * 60);
          ring.animate([{ transform: `rotate(${angle[r]}deg)` }, { transform: `rotate(${to}deg)` }], { duration: ms, easing: 'cubic-bezier(.14, .74, .16, 1)', fill: 'forwards' });
          angle[r] = to;
        });
        const start = performance.now();
        for (let k = 0; ; k++) {
          const t = (performance.now() - start) / ms;
          if (t > .86) break;
          face.src = small(order[(run * 7 + k) % order.length]);
          await new Promise((r) => setTimeout(r, 70 + 420 * t * t * t));
          if (mine !== run || !wheel.isConnected) return;
        }
      }
      face.src = small(film);
      if (!big.complete) await Promise.race([new Promise((r) => { big.onload = big.onerror = r; }), new Promise((r) => setTimeout(r, 1200))]);
      if (mine !== run || !wheel.isConnected) return;
      if (big.naturalWidth) face.src = big.src;
      wheel.classList.toggle('has-art', (film.BackdropImageTags || []).length > 0);
      if ((film.BackdropImageTags || []).length) glow.replaceChildren(el('img', '', { alt: '', src: image(film, 'Backdrop', 1280) }));
      said.replaceChildren(el('h2', 'hm-wheel-title', { textContent: film.Name }), facts(film, 'hm-hero-meta'));
      const play = playButton(film);
      play.addEventListener('click', () => setTimeout(() => close(false), 0));   // after Jellyfin has taken the click
      const more = el('a', 'hm-btn', { href: detailsUrl(film), innerHTML: `${icon('info')}Details` });
      again.disabled = false;
      copy.replaceChildren(play, more, again);
      wheel.classList.add('is-landed');
      play.focus({ preventScroll: true });
    }
    again.addEventListener('click', () => { shut.focus({ preventScroll: true }); spin(); });

    const close = modal(wheel, from, () => { run++; });
    shut.addEventListener('click', () => close());
    wheel.addEventListener('keydown', (e) => {
      const way = arrow(e), stops = [...copy.querySelectorAll('.hm-btn:not(:disabled)'), shut], at = stops.indexOf(document.activeElement);
      if (isBack(e)) close();
      else if (way || e.key === 'Tab') {
        const step = way === 'left' || way === 'up' || (e.key === 'Tab' && e.shiftKey) ? -1 : 1;
        stops[(at + step + stops.length) % stops.length].focus({ preventScroll: true });
      } else return;
      e.preventDefault(); e.stopPropagation();
    });
    shut.focus({ preventScroll: true });
    spin();
  }

  // ---------- Tiles under the banner ----------

  const ART = {
    surprise: () => {   // dots on a turning ball
      let dots = '';
      for (let n = 0; n < 90; n++) {
        const y = 1 - (n + .5) / 45, r = Math.sqrt(1 - y * y), a = n * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (z > -.25) dots += `<circle cx="${(24 + x * 20).toFixed(1)}" cy="${(24 + y * 20).toFixed(1)}" r="${(.7 + (z + .25) * 1.15).toFixed(2)}" opacity="${(.35 + (z + .25) * .52).toFixed(2)}"/>`;
      }
      return `<g fill="var(--hm-accent)">${dots}</g>`;
    },
    tonight: () => '<defs><linearGradient id="hm-a1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e3dcff"/><stop offset="1" stop-color="#7f6cf0"/></linearGradient></defs><path d="M29.5 5.2A19.2 19.2 0 1 0 43 31.6 16.4 16.4 0 0 1 29.5 5.2z" fill="url(#hm-a1)"/><path d="M37.2 7.5l1.5 4.1 4.1 1.5-4.1 1.5-1.5 4.1-1.5-4.1-4.1-1.5 4.1-1.5zM43 20.4l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="#f2eeff"/>',
    universes: () => '<defs><linearGradient id="hm-a2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd3e4"/><stop offset="1" stop-color="#d5487f"/></linearGradient></defs><g transform="rotate(-24 24 24)" fill="none" stroke-linecap="round"><path d="M3.5 24C3.5 20.4 12.7 17.5 24 17.5S44.5 20.4 44.5 24" stroke="#a8688a" stroke-width="2.6"/><circle cx="24" cy="24" r="13.5" fill="url(#hm-a2)"/><path d="M12.6 17.5c5 1.5 16 1.8 22.8 0" stroke="#a94c25" stroke-width="1.8" opacity=".5"/><path d="M3.5 24C3.5 27.6 12.7 30.5 24 30.5S44.5 27.6 44.5 24" stroke="#ffe3b8" stroke-width="2.6"/></g>',
    sharp: () => '<path d="M13 8h22l9 12-20 22L4 20z" fill="#5cc8f2"/><path d="M13 8 4 20h11z" fill="#b9ecff"/><path d="M13 8l11 0-9 12z" fill="#8fdcfa"/><path d="M24 8l9 12H15z" fill="#dff7ff"/><path d="M35 8H24l9 12z" fill="#7bd2f6"/><path d="M35 8l9 12H33z" fill="#4db4e6"/><path d="M15 20h18l-9 22z" fill="#8fdcfa"/><path d="M33 20h11L24 42z" fill="#2f8fca"/>'
  };
  function buildTiles({ titles }) {
    const box = el('section', 'hm-tiles');
    box.setAttribute('aria-label', 'Ways to choose');
    const tile = (art, label, go) => {
      const b = el('button', `hm-tile hm-tile-${art}`, { type: 'button', innerHTML: `<svg viewBox="0 0 48 48" aria-hidden="true">${ART[art]()}</svg>` });
      b.append(el('span', '', { textContent: label }));
      b.addEventListener('click', () => go(b));
      box.append(b);
      return b;
    };
    const s = tile('surprise', 'Surprise me', (b) => openWheel(titles, b, true));
    ['pointerenter', 'focus'].forEach((t) => s.addEventListener(t, () => dealDeck(titles), { once: true }));
    tile('tonight', evening() ? 'Tonight' : 'Right now', (b) => openTonight(titles, b));
    tile('universes', 'Universes', () => {
      const row = document.querySelector('.hm-universes'), a = row && row.querySelector('a');
      if (!a) return;
      row.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
      a.focus({ preventScroll: true });
    });
    const clear = sharp(titles);
    if (clear.length > 5) tile('sharp', 'In 4K', (b) => openSheet({ name: 'In 4K', empty: '', draw: () => clear.map((i) => [i]) }, b));
    return box;
  }

  // ---------- Putting the new rows on the home page ----------

  // Everyone can put the rows of their home page in their own order, so ask which is which.
  const ROWS = ['smalllibrarytiles', 'resume', 'resumeaudio', 'resumebook', 'livetv', 'nextup', 'latestmedia', 'none'];
  async function markRows(home) {
    const prefs = (await api().getDisplayPreferences('usersettings', signedIn(), 'emby')).CustomPrefs || {};
    const rows = Array.from({ length: 10 }, (_, n) => {
      const row = prefs[`homesection${n}`] || ROWS[n] || 'none';
      return row === 'folders' ? ROWS[0] : row;
    });
    if (isTv() && !rows.includes(ROWS[0]) && !rows.includes('librarybuttons')) rows.unshift(ROWS[0]);   // Jellyfin always shows these on a TV
    rows.forEach((row, n) => {
      const box = home.querySelector(`:scope > .section${n}`);
      const kind = { smalllibrarytiles: 'libraries', resume: 'watching', nextup: 'watching' }[row];
      if (box && kind) box.dataset.hmRow = kind;
    });
  }

  let placing = false;
  async function placeRows() {
    if (placing || !signedIn()) return;
    const home = document.querySelector('#homeTab .homeSectionsContainer');
    if (!home || !home.querySelector('.verticalSection') || home.querySelector('.hm-wall')) return;
    placing = true;
    try {
      const [data] = await Promise.all([library(), markRows(home).catch(() => {})]);
      if (!data.titles.length || !home.isConnected || home.querySelector('.hm-wall')) return;
      const sets = buildUniverses(data), wall = buildWall(data);
      if (sets) home.append(sets);
      home.append(wall);
      if (!home.parentElement.querySelector('.hm-tiles')) {
        const tiles = buildTiles(data);
        if (!sets) tiles.querySelector('.hm-tile-universes').remove();
        home.before(tiles);
      }
      wall.hmDraw();   // once it is on the page, so it knows how many posters fit in a row
    } finally { placing = false; }
  }

  // ---------- Library pages and folders ----------

  // Jellyfin's own version of these has a line of small buttons in the middle and lists a film twice if there are two copies.
  // This puts the same wall and filters there as on the home page. Anything it does not know is left to Jellyfin.
  const KNOWN = ['Folder', 'Video', 'Movie', 'Series', 'BoxSet', 'MusicVideo', 'Trailer'];
  const notMine = new Set(), picks = new Map(), folders = new Map();
  function ownPage() {
    const [path, args] = location.hash.split('?'), q = new URLSearchParams(args);
    const by = /^#\/list/.test(path) ? ['genreId', 'studioId'].find((k) => q.get(k)) : '', within = q.get('topParentId') || q.get('parentId') || '';
    const id = by ? q.get(by) : within;
    if (!id || (q.get('tab') || '0') !== '0' || !/^#\/(movies|tv|boxsets|homevideos|list)(\.html)?$/.test(path) || notMine.has(id)) return null;
    if (path.startsWith('#/list') && [...q.keys()].some((k) => !['parentId', 'serverId', by].includes(k))) return null;
    return { id, by, within, key: `${signedIn()}|${by}${id}|${within}`, named: path.startsWith('#/list') };
  }
  async function readPage({ id, by, within }) {
    const user = signedIn(), view = (await userViews()).find((v) => v.Id === (by ? within : id));
    if (by) {   // everything in a genre, or from a studio
      const [what, r, { titles }] = await Promise.all([api().getItem(user, id), api().getItems(user, {
        [by === 'genreId' ? 'GenreIds' : 'StudioIds']: id, Recursive: true, IncludeItemTypes: 'Movie,Series', EnableImages: false, EnableTotalRecordCount: false
      }), library()]);
      const ids = new Set(r.Items.map((i) => i.Id)), found = titles.filter((i) => ids.has(i.Id) && (!view || i.hmLibrary === view.Name));
      return found.length ? { name: what.Name, thing: 'title', wheel: true, titles: found } : null;
    }
    if (view && /^(movies|tvshows)$/.test(view.CollectionType)) {
      const { titles } = await library();
      return { name: view.Name, thing: view.CollectionType === 'movies' ? 'film' : 'show', wheel: true, titles: titles.filter((i) => i.hmLibrary === view.Name) };
    }
    const had = folders.get(id);
    if (had && Date.now() - had.at < 180000) return had.page;
    const [parent, r] = await Promise.all([view || api().getItem(user, id), api().getItems(user, {
      ParentId: id, SortBy: 'IsFolder,SortName', SortOrder: 'Ascending', ImageTypeLimit: 1, EnableTotalRecordCount: false,
      Fields: 'Genres,Width,DateCreated,ChildCount,PrimaryImageAspectRatio,SortName'
    })]);
    if (r.Items.some((i) => !KNOWN.includes(i.Type))) return null;
    const sets = parent.CollectionType === 'boxsets', shapes = r.Items.map((i) => i.PrimaryImageAspectRatio).filter(Boolean).sort((a, b) => a - b);
    const page = { name: parent.Name, thing: sets ? 'collection' : 'item', titles: r.Items, wide: !sets && (!shapes.length || shapes[shapes.length >> 1] > 1.1), play: r.Items.some((i) => i.Type !== 'Folder') };
    folders.set(id, { at: Date.now(), page });
    return page;
  }
  function pageCard(i) {
    const cell = el('div', 'hm-cell'), b = el('button', 'hm-card-menu itemAction', { type: 'button', innerHTML: icon('more'), tabIndex: -1 });
    const data = { id: i.Id, serverid: i.ServerId, type: i.Type, mediatype: i.MediaType || '', isfolder: String(!!i.IsFolder), positionticks: state(i).PlaybackPositionTicks || 0 };
    Object.entries(data).forEach(([k, v]) => cell.setAttribute(`data-${k}`, v));
    cell.setAttribute('data-hm', '');
    b.setAttribute('data-action', 'menu'); b.setAttribute('aria-label', `More for ${i.Name}`);
    cell.append(posterCard(i)); if (!isTv()) cell.append(b);
    return cell;
  }
  // On a computer the count, the search and Surprise me go beside Jellyfin's page title, which saves a row.
  function seatHead(wall, key) {
    const bar = root.classList.contains('layout-desktop') && !wall.classList.contains('is-named') && document.querySelectorAll('.MuiAppBar-root .MuiToolbar-root')[1];
    if (bar && window.innerWidth > 1100) { if (wall.hmHead.parentElement !== bar) bar.lastElementChild.before(wall.hmHead); } else if (wall.hmHead.parentElement !== wall) wall.prepend(wall.hmHead);
    wall.hmHead.dataset.key = key;
  }
  let filling = '';
  async function placeLibrary() {
    const here = signedIn() && ownPage(), shown = document.querySelector('.page:not(.hide)');
    if (shown) shown.querySelectorAll('.hm-lib').forEach((x) => { if (!here || x.dataset.key !== here.key) { x.parentElement.removeAttribute('data-hm-own'); x.remove(); } });
    const host = here && shown && /libraryPage/.test(shown.className) ? shown.querySelector('.pageTabContent') || shown : null;
    root.classList.toggle('hm-own', !!host);
    document.querySelectorAll('.MuiToolbar-root > .hm-head').forEach((x) => { if (!host || x.dataset.key !== here.key) x.remove(); });
    if (!host || filling === here.key) return;
    const ready = host.querySelector('.hm-lib');
    if (ready) { seatHead(ready, here.key); return; }
    filling = here.key;
    host.setAttribute('data-hm-own', '');   // hides Jellyfin's list while this one is read
    const giveUp = () => { notMine.add(here.id); host.removeAttribute('data-hm-own'); root.classList.remove('hm-own'); };
    try {
      const page = await readPage(here);
      if (!page) return giveUp();
      const now = ownPage();
      if (!now || now.key !== here.key || !host.isConnected || host.querySelector('.hm-lib')) return;
      if (!picks.has(here.key)) picks.set(here.key, newPick(3));
      const press = (name, label, native) => {
        const b = el('button', 'hm-btn hm-surprise', { type: 'button', innerHTML: `${icon(name)}${label}` });
        b.addEventListener('click', () => { const x = host.querySelector(native); if (x) x.click(); });
        return b;
      };
      const tools = page.play && host.querySelector('.btnPlay') ? [press('play', 'Play all', '.btnPlay'), press('shuffle', 'Shuffle', '.btnShuffle')] : [];
      const reload = (box) => { shelf = null; folders.delete(here.id); keepCards = box.querySelectorAll('.hm-card').length; box.hmHead.remove(); box.remove(); refresh(); return Promise.resolve(); };
      const wall = buildWall(page, { ...page, pick: picks.get(here.key), named: here.named, tools, reload });
      wall.classList.add('hm-lib'); wall.classList.toggle('is-named', here.named); wall.dataset.key = here.key;
      host.prepend(wall); seatHead(wall, here.key); wall.hmDraw();
      const f = document.activeElement;
      if (isTv() && (!f || f === document.body || !f.getClientRects().length)) { const first = wall.querySelector('.hm-card'); if (first) first.focus({ preventScroll: true }); }
    } catch (e) { giveUp(); throw e; } finally { filling = ''; }
  }

  // ---------- Top bar ----------

  const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13.9 3.2 4.6 10.5A4.2 4.2 0 0 0 3 13.8v10.7A4.5 4.5 0 0 0 7.5 29h17a4.5 4.5 0 0 0 4.5-4.5V13.8c0-1.3-.6-2.5-1.6-3.3l-9.3-7.3a3.4 3.4 0 0 0-4.2 0z" fill="var(--hm-accent)"/><path d="M13 12.6v9.2c0 .8.9 1.3 1.6.9l7.2-4.6c.6-.4.6-1.3 0-1.7l-7.2-4.6c-.7-.5-1.6 0-1.6.8z" fill="#000"/></svg>';
  const NO_NAV = /^#\/(dashboard|configurationpage|wizard|login|selectserver|addserver|forgotpassword|video|metadata)/i;
  const rank = (v) => (v.CollectionType === 'movies' ? 0 : v.CollectionType === 'tvshows' ? (/anime/i.test(v.Name) ? 2 : 1) : v.CollectionType === 'boxsets' ? 3 : 4);
  function libraryUrl(v) {
    if (v.CollectionType === 'movies') return `#/movies?topParentId=${v.Id}&collectionType=movies`;
    if (v.CollectionType === 'tvshows') return `#/tv?topParentId=${v.Id}&collectionType=tvshows`;
    if (!isTv() && v.CollectionType === 'boxsets') return `#/boxsets?topParentId=${v.Id}&collectionType=boxsets`;
    if (!isTv() && v.CollectionType === 'homevideos') return `#/homevideos?topParentId=${v.Id}`;
    return `#/list?parentId=${v.Id}&serverId=${v.ServerId}`;
  }
  // Marks the link for the page that is open. Returns true if there is one.
  function markCurrent(links) {
    const read = (h) => { const [path, args] = h.split('?'), q = new URLSearchParams(args); return [path, q.get('topParentId') || q.get('parentId') || '', q.get('tab') || '0'].join('|'); };
    const here = read(location.hash.replace(/^(#\/?)?$/, '#/home').replace(/^#\/\?/, '#/home?'));
    let found = false;
    links.forEach((a) => {
      const same = read(a.getAttribute('href')) === here;
      if (same) { found = true; a.setAttribute('aria-current', 'page'); } else a.removeAttribute('aria-current');
    });
    return found;
  }
  // The name set in Dashboard > General. Docker makes one up from letters and numbers, which nobody wants to read.
  function serverName() {
    const info = api().serverInfo && api().serverInfo(), name = (info && info.Name) || '';
    return !name || /^[0-9a-f]{12}$/.test(name) ? 'Jellyfin' : name;
  }
  function homeLink() {
    const a = el('a', 'hm-brand', { href: '#/home', innerHTML: MARK });
    a.append(el('span', '', { textContent: serverName() }));
    return a;
  }
  async function placeNav() {
    const user = signedIn(), tv = isTv();
    const bar = document.querySelector(tv ? '.skinHeader .headerTop' : '.MuiAppBar-root .MuiToolbar-root');
    const phone = root.classList.contains('layout-mobile');
    if (phone && user && bar && !NO_NAV.test(location.hash)) {   // phones have the tab bar; up here they only need the logo
      const logo = bar.querySelector('.hm-brand') || homeLink(), rest = [...bar.children].filter((x) => x !== logo);
      const more = rest.findIndex((x) => !x.matches('button')), before = rest[Math.max(0, more < 0 ? rest.length - 1 : more - 1)];   // the menu button, or the back button and the menu button
      if (before && before.nextElementSibling !== logo) before.after(logo);   // Jellyfin can draw its buttons again later, and would leave them after the logo
    }
    const wanted = user && bar && !phone && !NO_NAV.test(location.hash);
    root.classList.toggle('hm-nav-on', !!(wanted && bar.querySelector('.hm-nav')));
    if (!wanted) return;
    let nav = bar.querySelector('.hm-nav');
    if (!nav || nav.dataset.user !== user) {
      const views = [...await userViews()].sort((a, b) => rank(a) - rank(b));
      if (!bar.isConnected) return;
      document.querySelectorAll('.hm-nav, .hm-brand').forEach((x) => x.remove());
      nav = el('nav', 'hm-nav'); nav.dataset.user = user; nav.setAttribute('aria-label', 'Main');
      const add = (label, href, name) => { const a = el('a', '', { href, innerHTML: name ? icon(name) : '' }); a.append(el('span', '', { textContent: label })); nav.append(a); };
      add('Home', '#/home');
      views.forEach((v) => add(v.Name, libraryUrl(v)));
      add('Favourites', '#/home?tab=1', 'heart');
      if (tv) { bar.querySelector('.headerLeft').after(nav); nav.before(el('span', 'hm-brand', { innerHTML: MARK })); }
      else { const find = bar.querySelector('a[href^="#/search"]'); (find ? find.parentElement : bar.lastElementChild).before(nav); nav.before(homeLink()); }   // the link only shows on narrow windows, where Jellyfin hides its own
      root.classList.add('hm-nav-on');
    }
    if (!tv) {   // turning a tablet makes Jellyfin add its logo again, after our pills
      const find = bar.querySelector('a[href^="#/search"]'), box = find && find.parentElement;
      if (box && box.parentElement === bar && nav.nextElementSibling !== box) box.before(...bar.querySelectorAll('.hm-brand'), nav);
    }
    root.classList.toggle('hm-nav-none', !markCurrent([...nav.children]));
  }

  // ---------- Phone tab bar ----------

  const TAB_PAGES = /^#\/(home|movies|tv|details|search|boxsets|homevideos|list)?(\?|$)/;
  let tabsFor = '';
  async function placeTabs() {
    const user = signedIn();
    // Jellyfin's iPhone app already has its own bar along the bottom; two would be too many.
    const wanted = user && root.classList.contains('layout-mobile') && !/ios/i.test(api().appName()) && TAB_PAGES.test(location.hash || '#/');
    root.classList.toggle('hm-tabs-on', !!wanted);
    if (!wanted) return;
    if (tabsFor !== user) {
      tabsFor = user;
      const { views } = await library().catch((e) => { tabsFor = ''; throw e; });
      const nav = el('nav', 'hm-tabs'); nav.setAttribute('aria-label', 'Main');
      const add = (name, label, href) => { const a = el('a', '', { href, innerHTML: icon(name) }); a.append(el('span', '', { textContent: label })); nav.append(a); };
      add('home', 'Home', '#/home');
      views.filter((v) => v.CollectionType === 'movies').slice(0, 1).forEach((v) => add('movies', v.Name, `#/movies?topParentId=${v.Id}&collectionType=movies`));
      views.filter((v) => v.CollectionType === 'tvshows').slice(0, 2).forEach((v) => add(/anime/i.test(v.Name) ? 'anime' : 'tvshows', v.Name, `#/tv?topParentId=${v.Id}&collectionType=tvshows`));
      add('heart', 'Favourites', '#/home?tab=1');
      document.querySelectorAll('.hm-tabs').forEach((x) => x.remove());
      document.body.append(nav);
    }
    markCurrent(document.querySelectorAll('.hm-tabs a'));
  }

  // Jellyfin shows an empty page when nothing is a favourite yet, so say how to add one.
  let asking = false;
  async function emptyFavourites() {
    const tab = document.querySelector('#favoritesTab');
    if (asking || !signedIn() || !tab || !tab.offsetParent) return;
    const note = tab.querySelector('.hm-empty');
    if (tab.querySelector('.card')) { if (note) note.remove(); return; }
    if (note) return;
    asking = true;
    try {
      const r = await api().getItems(signedIn(), { Filters: 'IsFavorite', Recursive: true, Limit: 1, EnableImages: false });
      if (r.Items.length || tab.querySelector('.card, .hm-empty')) return;
      const box = el('div', 'hm-empty', { innerHTML: icon('heart') });
      box.append(el('h2', 'hm-h2', { textContent: 'No favourites yet' }), el('p', '', { textContent: 'Press the heart on a film or show and it will be kept here.' }), el('a', 'hm-btn hm-btn-main', { href: '#/home', textContent: 'Find something' }));
      tab.append(box);
    } finally { asking = false; }
  }

  // Jellyfin leaves out the big picture behind a movie or show on TVs, so set it here.
  let pictured = '';
  async function tvPicture() {
    if (!root.classList.contains('layout-tv')) return;
    const id = location.hash.startsWith('#/details') ? new URLSearchParams(location.hash.split('?')[1]).get('id') || '' : '';
    if (id === pictured) return;
    if (!id) { pictured = ''; root.classList.remove('hm-pic'); return; }
    if (!signedIn()) return;
    pictured = id;
    const i = await api().getItem(signedIn(), id);
    if (pictured !== id) return;                       // moved on while this was loading
    const own = (i.BackdropImageTags || [])[0], tag = own || (i.ParentBackdropImageTags || [])[0];
    if (!tag) { root.classList.remove('hm-pic'); return; }
    const url = api().getScaledImageUrl(own ? i.Id : i.ParentBackdropItemId, { type: 'Backdrop', maxWidth: 1920, quality: 85, tag });
    root.style.setProperty('--hm-pic', `url("${url}")`);
    root.classList.add('hm-pic');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || root.classList.contains('hm-locked') || e.target.closest('input, textarea, select, [contenteditable]')) return;
    const find = [...document.querySelectorAll('.hm-find input')].find((x) => x.offsetParent);
    if (!find) return;
    e.preventDefault(); find.focus({ preventScroll: true });
    find.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  });

  // ---------- Typing on a TV ----------

  // A TV opens its keyboard as soon as a text field is highlighted, which covers the page, and Jellyfin ignores
  // Left and Right inside one. So fields stay read-only until OK is pressed on them, and the highlight can pass by.
  const FIELDS = 'input:not([type]), input[type=text], input[type=search], input[type=email], input[type=password], input[type=number], input[type=url], input[type=tel], textarea';
  const DONE_KEYS = [65376, 65385];   // Done and Cancel on Samsung's keyboard
  const resting = new WeakSet();      // fields this has made read-only, not those Jellyfin did
  let typing = null;
  const rest = (f) => { if (f !== typing && !f.readOnly) { f.readOnly = true; resting.add(f); } };
  const restAll = () => { if (isTv()) document.querySelectorAll(FIELDS).forEach(rest); };
  function stopTyping() {
    const f = typing; typing = null;
    if (!f) return;
    f.classList.remove('hm-typing'); rest(f);
  }
  function startTyping(f) {
    f.blur();                         // the TV only opens the keyboard when a field that can be typed in gets the highlight
    resting.delete(f); f.readOnly = false; typing = f;
    f.classList.add('hm-typing'); f.focus({ preventScroll: true });
    try { f.setSelectionRange(f.value.length, f.value.length); } catch { /* number and email fields have no cursor to place */ }
  }
  const stopsNear = (f) => [...(f.closest('.dialog, [role=dialog], .hm-sheet') || document.body)
    .querySelectorAll('a[href], button, input, select, textarea, [tabindex]')]
    .filter((x) => x.tabIndex >= 0 && !x.disabled && x.getClientRects().length && getComputedStyle(x).visibility === 'visible');
  window.addEventListener('focusin', (e) => { if (isTv() && e.target.matches && e.target.matches(FIELDS)) rest(e.target); }, true);
  window.addEventListener('focusout', (e) => { if (e.target === typing) stopTyping(); }, true);
  window.addEventListener('click', (e) => { if (isTv() && resting.has(e.target)) startTyping(e.target); }, true);
  window.addEventListener('keydown', (e) => {
    const f = e.target;
    if (!isTv()) return;
    if (f === typing) {
      if (!DONE_KEYS.includes(e.keyCode) && !isBack(e)) return;
      e.preventDefault(); e.stopImmediatePropagation(); stopTyping();   // Back closes the keyboard, not the page
    } else if (resting.has(f)) {
      const way = arrow(e);
      if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) startTyping(f); }
      else if (way === 'left' || way === 'right') {
        e.preventDefault(); e.stopImmediatePropagation();
        const next = nearest(stopsNear(f), f, way);
        if (next) next.focus();
      }
    }
  }, true);
  new MutationObserver(restAll).observe(document.documentElement, { childList: true, subtree: true });
  restAll();

  const quiet = (p) => p.catch((e) => console.debug('[home-theme]', e));
  let queued = false;
  function refresh() {
    if (queued) return;
    queued = true;
    setTimeout(async () => {
      queued = false;
      onPage();   // Jellyfin can change page without a hashchange, as when a film can't start and it returns home
      if (!api() || !await freshStyles().catch(() => false)) return;   // never put new parts on a page with old styles
      quiet(placeBanner()); quiet(placeRows()); quiet(placeLibrary()); quiet(addFacts()); quiet(tvPicture()); quiet(placeNav()); quiet(placeTabs()); quiet(emptyFavourites());
    }, 120);
  }
  const onScroll = () => root.classList.toggle('hm-scrolled', window.scrollY > 24);
  const onPage = () => {
    root.classList.toggle('hm-title', location.hash.startsWith('#/details'));
    root.classList.toggle('hm-home', /^(#\/?(home)?(\?.*)?)?$/.test(location.hash));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  // On computers Jellyfin's rows slide rather than scroll, so moving to a card out of sight with the Tab key pushed the
  // whole page sideways until only the background was left. Put the page back and slide the row instead.
  function slideRow() {
    const f = document.activeElement, row = root.classList.contains('layout-desktop') && f && f.matches(':focus-visible') && f.closest('.emby-scroller');
    if (!row || !row.toCenter) return;
    const card = f.closest('.card') || f;
    if (!window.scrollX && card.getBoundingClientRect().left >= 0) return;
    if (window.scrollX) window.scrollTo({ left: 0, behavior: 'instant' });
    row.toCenter(card, true);
  }
  window.addEventListener('scroll', slideRow, { passive: true });
  document.addEventListener('focusin', slideRow);
  // Jellyfin rebuilds the home page on Back and starts it at the top. Return to the poster that was opened instead.
  let opened = null;
  const inRows = '.hm-wall a, .hm-universes a';
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a) opened = a.matches(inRows) ? { from: location.hash, href: a.getAttribute('href'), top: a.getBoundingClientRect().top, cards: document.querySelectorAll('.hm-card').length } : null;
  }, true);
  function comeBack() {
    const was = opened; opened = null;
    if (!was) return;
    keepCards = was.cards;
    let left = 30, found = false;
    const end = () => { clearInterval(timer); keepCards = 0; };
    const timer = setInterval(() => {   // for 3 seconds, because the rows above arrive one by one and push it down
      const a = [...document.querySelectorAll(inRows)].find((x) => x.offsetParent && x.getAttribute('href') === was.href);
      if (a) {
        if (!found && isTv()) a.focus({ preventScroll: true });
        found = true;
        const off = a.getBoundingClientRect().top - was.top;
        if (Math.abs(off) > 2) window.scrollBy({ top: off, behavior: 'instant' });
      }
      if (--left < 0) end();
    }, 100);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => window.addEventListener(t, end, { once: true, passive: true, capture: true }));
  }
  window.addEventListener('hashchange', (e) => {
    if (opened && opened.from === location.hash) comeBack();
    if (/#\/video/.test(e.oldURL)) { shelf = null; folders.clear(); }   // something was just watched, so read the library again
    onPage(); onScroll(); refresh();
  });
  new MutationObserver(refresh).observe(root, { childList: true, subtree: true });
  onPage(); refresh();
})();
