// Accessibility check for the preview only; it is never sent to the server.
// In the preview's console: eval(await (await fetch('/audit.js')).text()); await hmAudit()
// await hmClip() highlights every control too, and reports any whose highlight is cut off or covered, and by what.
// It highlights every control on the page and reports text under 4.5:1 (icons and large text 3:1) and controls with no visible highlight.
(() => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const memo = {};
  const px = (v) => memo[v] || (cv.clearRect(0, 0, 1, 1), cv.fillStyle = '#000', cv.fillStyle = v, cv.fillRect(0, 0, 1, 1), memo[v] = (() => { const d = [...cv.getImageData(0, 0, 1, 1).data]; return [d[0], d[1], d[2], d[3] / 255]; })());
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = (c) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  function behind(e) {
    const stack = []; let pic = false;
    for (let n = e; n; n = n.parentElement) {
      const s = getComputedStyle(n), c = px(s.backgroundColor);
      if (/url\(/.test(s.backgroundImage)) { pic = true; break; }
      if (c[3]) stack.push(c);
      if (c[3] === 1) break;
    }
    return { bg: stack.reverse().reduce((b, c) => over(c, b), [11, 12, 14, 1]), pic };
  }
  const fade = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility === 'visible' && fade(e) > .05; };
  const hex = (c) => '#' + c.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  function texts(root) {
    const out = [];
    [root, ...root.querySelectorAll('*')].forEach((e) => {
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (/cardImageIcon/.test(e.className)) return;   // the stand-in under a poster
      const isIcon = /material-icons/.test(e.className.baseVal ?? e.className) || (e.tagName === 'svg' && getComputedStyle(e).fill !== 'none');
      if ((own || isIcon || (e.tagName === 'INPUT' && !/checkbox|radio|range/.test(e.type))) && seen(e)) out.push([e, isIcon]);
    });
    return out;
  }
  const shown = (x) => (/checkbox|radio/.test(x.type) && x.closest('label')) || x;   // the real tick box is see-through; its label is what shows
  // A slider's ring is on its thumb, which scripts can't read, so sliders need checking by eye
  const looks = (x) => [shown(x), ...shown(x).querySelectorAll('*')].slice(0, 14).map((y) => { const s = getComputedStyle(y); return [s.boxShadow, s.outlineStyle, s.backgroundColor, s.color, s.transform, s.borderColor]; }).join();
  window.hmAudit = async (scope = document.body, focusing = true) => {
    if (focusing && !document.hasFocus()) return 'press a key in the page first: highlights only show when it has the keyboard';
    if (!document.querySelector('#hm-still')) { const s = document.createElement('style'); s.id = 'hm-still'; s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.append(s); }
    const bad = {}, add = (k, v) => { (bad[k] = bad[k] || []).push(v); };
    const check = (root, state) => texts(root).forEach(([e, icon]) => {
      const { bg, pic } = behind(e); if (pic) return;
      const hint = e.placeholder && !e.value;
      const c = px(getComputedStyle(e, hint ? '::placeholder' : null).color), f = over([c[0], c[1], c[2], c[3] * fade(e)], bg), r = ratio(f, bg);
      const big = parseFloat(getComputedStyle(e).fontSize) >= 24;
      if (e.closest(':disabled')) return;
      if (r < (icon || big ? 3 : 4.5)) add(`${state} ${e.tagName}.${(e.className.baseVal ?? e.className).toString().trim().split(/\s+/).slice(0, 3).join('.')} ${hex(f)} on ${hex(bg)} ${r.toFixed(2)}`, (e.textContent || e.value || '').trim().slice(0, 18));
    });
    check(scope, 'plain');
    let n = 0;
    if (focusing) {
      const was = document.activeElement;
      const all = [...scope.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')].filter((x) => x.tabIndex >= 0 && !x.disabled && seen(shown(x)));
      const some = {}; const list = all.filter((x) => { const k = (x.className.baseVal ?? x.className) + x.tagName; some[k] = (some[k] || 0) + 1; return some[k] <= 3; });
      for (const x of list) {
        const before = looks(x);
        x.focus({ preventScroll: true }); if (document.activeElement !== x) continue; n++;
        await new Promise((r) => setTimeout(r, 0));
        if (before === looks(x) && x !== was && x.type !== 'range') add(`NO VISIBLE HIGHLIGHT ${x.tagName}.${(x.className.baseVal ?? x.className).toString().trim().split(/\s+/).slice(0, 4).join('.')}`, shown(x).textContent.trim().slice(0, 18) || x.title);
        check(shown(x), 'highlighted');
      }
      if (was && was.focus) was.focus({ preventScroll: true });
    }
    return `${location.hash.slice(0, 24)} | focus ${document.hasFocus()} | ${n} controls | ` + (Object.entries(bad).map(([k, v]) => `\n  ${k} x${v.length} "${v[0]}"`).join('') || 'all pass');
  };

  // ---------- Cut-off highlights ----------
  const num = (v) => parseFloat(v) || 0;
  const name = (e) => `${e.tagName}${e.id ? '#' + e.id : ''}.${(e.className.baseVal ?? e.className).toString().trim().split(/\s+/).slice(0, 4).join('.')}`;
  // How far outside its own box an element paints hard edges: rings, outlines and the solid part of shadows
  function reach(s) {
    const r = { left: 0, top: 0, right: 0, bottom: 0 };
    const grow = (l, t, ri, b) => { r.left = Math.max(r.left, l); r.top = Math.max(r.top, t); r.right = Math.max(r.right, ri); r.bottom = Math.max(r.bottom, b); };
    if (s.outlineStyle !== 'none' && px(s.outlineColor)[3] > .1) { const o = num(s.outlineWidth) + num(s.outlineOffset); grow(o, o, o, o); }
    if (s.boxShadow !== 'none') s.boxShadow.split(/,(?![^(]*\))/).forEach((one) => {
      const colour = (one.match(/(rgba?|color|oklch|oklab)\([^)]*\)/) || ['#000'])[0], [x, y, blur, spread] = (one.replace(colour, '').match(/-?[\d.]+px/g) || []).map(num);
      if (/inset/.test(one) || px(colour)[3] < .1 || blur > 6) return;
      grow(spread - x, spread - y, spread + x, spread + y);
    });
    return r;
  }
  function boxes(e) {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(), k = e.offsetWidth ? r.width / e.offsetWidth : 1, out = [];
    const add = (b, g, what) => out.push({ what, left: b.left - g.left * k, top: b.top - g.top * k, right: b.right + g.right * k, bottom: b.bottom + g.bottom * k });
    add(r, reach(s), 'itself');
    ['::before', '::after'].forEach((p) => {
      const q = getComputedStyle(e, p); if (q.content === 'none' || q.content === 'normal' || q.position !== 'absolute' || q.display === 'none' || !+q.opacity) return;
      const b = { left: r.left + (e.clientLeft + num(q.left)) * k, top: r.top + (e.clientTop + num(q.top)) * k }; b.right = b.left + num(q.width) * k; b.bottom = b.top + num(q.height) * k;
      if (q.transform === 'none') add(b, reach(q), p);
    });
    return out;
  }
  function cutBy(e, b) {
    const cuts = [], sides = { left: 0, top: 0, right: 0, bottom: 0 };
    const limit = (n, L, onX, onY) => {
      const d = { left: onX ? L.left - b.left : 0, right: onX ? b.right - L.right : 0, top: onY ? L.top - b.top : 0, bottom: onY ? b.bottom - L.bottom : 0 };
      const hit = Object.entries(d).filter(([side, v]) => v > .6 && v > sides[side]); hit.forEach(([side, v]) => { sides[side] = v; });
      if (hit.length) cuts.push(`${hit.map(([side, v]) => `${side} ${v.toFixed(1)}px`).join(' ')} by ${typeof n === 'string' ? n : name(n)}`);
    };
    let fixed = getComputedStyle(e).position === 'fixed';
    for (let n = e.parentElement; n && n !== document.body && n !== document.documentElement && !fixed; n = n.parentElement) {
      const s = getComputedStyle(n), r = n.getBoundingClientRect(), k = n.offsetWidth ? r.width / n.offsetWidth : 1;
      const paint = /paint|strict|content/.test(s.contain) || s.contentVisibility === 'auto' || s.clipPath !== 'none';
      const m = s.overflowX === 'clip' ? num(s.overflowClipMargin) : 0;
      const inner = { left: r.left + n.clientLeft * k - m, top: r.top + n.clientTop * k - m }; inner.right = inner.left + n.clientWidth * k + 2 * m; inner.bottom = inner.top + n.clientHeight * k + 2 * m;
      if (n.clientWidth) limit(n, inner, paint || s.overflowX !== 'visible', paint || s.overflowY !== 'visible');
      if (s.position === 'fixed') fixed = true;
    }
    limit('the screen edge', { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: innerHeight }, true, true);
    return cuts;
  }
  // Something later in the page that is solid and sits over the highlight's edge
  function coveredBy(x, b) {
    const r = x.getBoundingClientRect(), pts = [];
    const g = { l: (r.left - b.left) / 2, t: (r.top - b.top) / 2, r: (b.right - r.right) / 2, b: (b.bottom - r.bottom) / 2 };
    [.15, .5, .85].forEach((f) => { const X = r.left + r.width * f, Y = r.top + r.height * f; if (g.l > .5) pts.push([r.left - g.l, Y]); if (g.r > .5) pts.push([r.right + g.r, Y]); if (g.t > .5) pts.push([X, r.top - g.t]); if (g.b > .5) pts.push([X, r.bottom + g.b]); });
    for (const [X, Y] of pts) for (const e of document.elementsFromPoint(X, Y)) {
      if (e === x || x.contains(e) || e.contains(x)) break;
      const s = getComputedStyle(e); if (!(px(s.backgroundColor)[3] > .5 || /url|gradient/.test(s.backgroundImage) || e.tagName === 'IMG') || fade(e) < .3) continue;
      let common = x; while (!common.contains(e)) common = common.parentElement;
      const level = (n) => { let z = 0; for (; n && n !== common; n = n.parentElement) { const c = getComputedStyle(n); if (c.position !== 'static' || c.transform !== 'none' || c.zIndex !== 'auto') z = Math.max(num(c.zIndex), .5); } return z; };
      const a = level(x), c = level(e);
      if (c > a || (c === a && x.compareDocumentPosition(e) & 4)) return name(e);
    }
    return null;
  }
  // Ways around the site for the two checks
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  window.hmGo = async (hash, ms = 4000) => { location.hash = hash; await pause(ms); };
  window.hmDlg = async (sel, ms = 1500) => { document.querySelector('.page:not(.hide) ' + sel).click(); await pause(ms); return [...document.querySelectorAll('.dialog')].pop(); };
  window.hmFind = async (term, kind) => (await ApiClient.getItems(ApiClient.getCurrentUserId(), { SearchTerm: term, IncludeItemTypes: kind, Recursive: true, Limit: 1 })).Items[0];
  // Jellyfin glides to whatever is highlighted; measure once it has stopped
  async function settled(e) {
    let was = '', same = 0;
    for (let i = 0; i < 40 && same < 2; i++) { await pause(30); const r = e.getBoundingClientRect(), now = [r.left, r.top, r.width].map(Math.round).join(); same = now === was ? same + 1 : 0; was = now; }
  }
  window.hmClip = async (scope = document.body) => {
    if (!document.hasFocus()) return 'press a key in the page first: highlights only show when it has the keyboard';
    if (!document.querySelector('#hm-still')) { const s = document.createElement('style'); s.id = 'hm-still'; s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}'; document.head.append(s); }
    const bad = {}; let n = 0; const was = document.activeElement;
    const list = [...scope.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')].filter((x) => x.tabIndex >= 0 && !x.disabled && seen(shown(x)));
    // the first two and the last of each group: highlights are cut off at the ends
    const groups = new Map(); list.forEach((x) => { const k = (x.closest('.itemsContainer, .hm-row, .hm-wall, .alphaPicker') || x.parentElement); groups.set(k, [...(groups.get(k) || []), x]); });
    const some = [...groups.values()].flatMap((g) => g.length > 12 ? [g[0], g[1], g[g.length - 1]] : g);
    for (const x of some) {
      x.focus(); if (document.activeElement !== x) continue;
      await settled(x); n++;
      const top = shown(x), parts = [top, ...top.querySelectorAll('*')].filter((e) => !(e instanceof SVGElement) && e.getClientRects().length);
      const why = new Set();
      parts.forEach((e) => boxes(e).forEach((b) => {
        const g = reach(getComputedStyle(e)), ring = b.what !== 'itself' || Math.max(...Object.values(g)) > 0;
        if (e === top || ring) cutBy(e, b).forEach((c) => why.add(`${e === top ? '' : name(e) + ' '}${b.what === 'itself' ? '' : b.what + ' '}${c}`));
        if (ring) { const c = coveredBy(top, b); if (c) why.add('covered by ' + c); }
      }));
      if (why.size) { const k = `${name(x)}: ${[...why].slice(0, 3).join('; ')}`.replace(/\.show-focus|\.emby-button/g, ''); (bad[k] = bad[k] || []).push((top.textContent || x.title || '').trim().slice(0, 18)); }
    }
    if (was && was.focus) was.focus();
    if (!n) return 'NOTHING TESTED: no control here could be highlighted';
    return `${location.hash.slice(0, 24)} | ${n} controls | ` + (Object.entries(bad).map(([k, v]) => `\n  ${k} x${v.length} "${v[0]}"`).join('') || 'nothing cut off');
  };
})();
