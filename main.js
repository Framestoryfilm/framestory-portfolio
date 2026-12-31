/* ==========================================================================
   FRAME STORY — main.js
   Content lives in data/works.json. This file only renders it.
   ========================================================================== */

(() => {
  'use strict';

  const DATA_URL = 'data/works.json';

  const el = {
    filterBar:  document.getElementById('filterBar'),
    grid:       document.getElementById('grid'),
    gridEmpty:  document.getElementById('gridEmpty'),
    gridError:  document.getElementById('gridError'),
    heroImage:  document.getElementById('heroImage'),
    heroPlay:   document.getElementById('heroPlay'),
    header:     document.getElementById('siteHeader'),
    lightbox:   document.getElementById('lightbox'),
    lbInner:    document.getElementById('lightboxInner'),
    lbFrame:    document.getElementById('lightboxFrame'),
    lbTitle:    document.getElementById('lightboxTitle'),
    lbSub:      document.getElementById('lightboxSub'),
    lbClose:    document.getElementById('lightboxClose'),
    year:       document.getElementById('year'),
    shareBtn:   document.getElementById('shareBtn'),
    toast:      document.getElementById('toast'),
  };

  /* `current` is set from works.json once loaded — the first category wins */
  const state = { categories: [], works: [], current: null };

  const defaultCat = () => (state.categories[0] ? state.categories[0].id : null);

  /* ── thumbnails ────────────────────────────────────────────────────────── */

  const thumbUrl = (id, quality) => `https://i.ytimg.com/vi/${id}/${quality}.jpg`;

  /**
   * maxresdefault doesn't exist for every upload, and YouTube answers some
   * misses with a 120x90 grey placeholder instead of a 404 — so we check both.
   */
  function loadThumb(img, videoId, onReady) {
    let fellBack = false;

    const fallback = () => {
      if (fellBack) return;
      fellBack = true;
      img.src = thumbUrl(videoId, 'hqdefault');
    };

    img.addEventListener('load', () => {
      if (!fellBack && img.naturalWidth <= 120) { fallback(); return; }
      img.classList.add('is-loaded');
      if (onReady) onReady();
    });

    img.addEventListener('error', fallback);
    img.src = thumbUrl(videoId, 'maxresdefault');
  }

  /* ── reveal on scroll ──────────────────────────────────────────────────── */

  const reveal = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 })
    : null;

  /* ── rendering ─────────────────────────────────────────────────────────── */

  const categoryOf = (id) => state.categories.find((c) => c.id === id) || null;

  /* `category` is one id ("sketch") or several (["ministry", "sketch"]) —
     a work listed under several shows up, and is counted, in each of them */
  const catsOf = (work) =>
    (Array.isArray(work.category) ? work.category : [work.category])
      .filter((c) => typeof c === 'string' && c);

  const inCat = (work, id) => catsOf(work).includes(id);

  const countIn = (id) => state.works.filter((w) => inCat(w, id)).length;

  /* `order` is one number (same slot in every category the work belongs to)
     or a per-category map ({ "ministry": 1, "sketch": 2 }). null = not pinned. */
  const orderIn = (work, id) => {
    const raw = (work.order && typeof work.order === 'object') ? work.order[id] : work.order;
    return (typeof raw === 'number' && isFinite(raw) && raw >= 1) ? raw : null;
  };

  /* Works of one category, in display order: `order: N` claims the Nth slot,
     everything else fills the remaining slots in works.json order. */
  function worksIn(id) {
    const all = state.works.filter((w) => inCat(w, id));
    const list = all.filter((w) => orderIn(w, id) === null);

    all
      .map((w, i) => ({ w, i, n: orderIn(w, id) }))
      .filter((x) => x.n !== null)
      .sort((a, b) => (a.n - b.n) || (a.i - b.i))
      .forEach(({ w, n }) => list.splice(Math.min(Math.round(n) - 1, list.length), 0, w));

    return list;
  }

  function renderFilters() {
    el.filterBar.replaceChildren(...state.categories.map((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.dataset.cat = cat.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(cat.id === state.current));

      const en = document.createElement('span');
      en.className = 'filter-en';
      en.textContent = cat.label;

      const count = document.createElement('span');
      count.className = 'filter-count';
      count.textContent = countIn(cat.id);
      en.append(count);

      const ko = document.createElement('span');
      ko.className = 'filter-ko';
      ko.textContent = cat.labelKo;

      btn.append(en, ko);
      btn.addEventListener('click', () => setCategory(cat.id, { scroll: true }));
      return btn;
    }));
  }

  function syncFilterState() {
    el.filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.cat === state.current));
    });
  }

  function buildCard(work, index) {
    /* a work shared between tabs is tagged with the tab it is being shown in */
    const cats = catsOf(work);
    const cat = categoryOf(cats.includes(state.current) ? state.current : cats[0]);

    /* an <article> holding one <button>: a button may not contain a heading,
       and the trigger is stretched over the card with ::after instead */
    const card = document.createElement('article');
    card.className = 'card';
    card.style.setProperty('--d', `${Math.min(index, 8) * 55}ms`);

    /* thumb */
    const thumb = document.createElement('div');
    thumb.className = 'card-thumb';

    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 1280;
    img.height = 720;

    const veil = document.createElement('div');
    veil.className = 'card-veil';

    const play = document.createElement('div');
    play.className = 'card-play';
    play.innerHTML =
      '<span><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">' +
      '<path d="M8 5.4v13.2l11-6.6z"/></svg></span>';

    thumb.append(img, veil, play);

    /* body */
    const body = document.createElement('div');
    body.className = 'card-body';

    const title = document.createElement('h3');
    title.className = 'card-title';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'card-trigger';
    trigger.textContent = work.title;
    trigger.setAttribute(
      'aria-label',
      `${[work.title, work.subtitle].filter(Boolean).join(' — ')} 영상 재생`
    );
    title.append(trigger);
    body.append(title);

    if (work.subtitle) {
      const sub = document.createElement('p');
      sub.className = 'card-sub';
      sub.textContent = work.subtitle;
      body.append(sub);
    }

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    if (work.year) {
      const year = document.createElement('span');
      year.textContent = work.year;
      meta.append(year, Object.assign(document.createElement('span'), { className: 'dot' }));
    }

    const tag = document.createElement('span');
    tag.className = 'card-tag';
    tag.textContent = cat ? cat.label : String(cats[0] || '').toUpperCase();
    meta.append(tag);

    if (work.client) {
      meta.append(
        Object.assign(document.createElement('span'), { className: 'dot' }),
        Object.assign(document.createElement('span'), { textContent: work.client })
      );
    }

    body.append(meta);
    card.append(thumb, body);

    loadThumb(img, work.videoId);
    trigger.addEventListener('click', () => openLightbox(work));

    return card;
  }

  function renderGrid() {
    const list = worksIn(state.current);

    const frag = document.createDocumentFragment();
    const cards = list.map((work, i) => buildCard(work, i));
    cards.forEach((c) => frag.append(c));

    el.grid.replaceChildren(frag);
    el.gridEmpty.hidden = list.length > 0;

    cards.forEach((card) => {
      if (reveal) reveal.observe(card);
      else card.classList.add('is-in');
    });
  }

  /* ── category + deep linking (#works?cat=ministry) ─────────────────────── */

  function parseHash() {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return { section: '', cat: null };

    const [section, query = ''] = raw.split('?');
    const cat = new URLSearchParams(query).get('cat');
    return { section, cat: cat ? cat.toLowerCase() : null };
  }

  const isValidCat = (id) => state.categories.some((c) => c.id === id);

  function writeHash() {
    const hash = `#works?cat=${state.current}`;
    if (window.location.hash !== hash) {
      history.replaceState(null, '', hash);
    }
  }

  function setCategory(id, { scroll = false, updateHash = true } = {}) {
    if (!isValidCat(id)) id = defaultCat();
    if (!id) return;

    state.current = id;
    syncFilterState();
    renderGrid();
    if (updateHash) writeHash();
    if (scroll) scrollToFilters();
  }

  /**
   * Park the filter bar just under the fixed header, so switching tabs never
   * strands you below a shorter list — and never throws you back to the hero.
   *
   * The bar is `position: sticky`, and once it is pinned both offsetTop and
   * getBoundingClientRect report the *pinned* spot, not where the bar actually
   * sits in the document — measuring that way lands well past the grid. So drop
   * it to static just long enough to read its real position.
   */
  function scrollToFilters() {
    const wrap = document.querySelector('.filter-wrap');
    if (!wrap) return;

    const headerH = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--header-h')
    ) || 0;

    const prevPosition = wrap.style.position;
    wrap.style.position = 'static';
    const naturalTop = wrap.getBoundingClientRect().top + window.scrollY;
    wrap.style.position = prevPosition;

    window.scrollTo({
      top: Math.max(0, naturalTop - headerH),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyHash({ scroll }) {
    const { section, cat } = parseHash();

    /* plain #works / #contact are ordinary anchors — leave the tab alone */
    if (!cat) return;

    /* an unknown cat falls back, and the address bar is corrected to match */
    setCategory(isValidCat(cat) ? cat : defaultCat(), {
      scroll: scroll && section === 'works',
      updateHash: true,
    });
  }

  /* ── lightbox ──────────────────────────────────────────────────────────── */

  const supportsDialog = typeof HTMLDialogElement === 'function'
    && typeof el.lightbox.showModal === 'function';

  function openLightbox(work) {
    el.lbTitle.textContent = work.title || '';
    el.lbSub.textContent = [work.subtitle, work.year].filter(Boolean).join(' · ');

    /* the iframe is created here and nowhere else — nothing loads until click */
    const iframe = document.createElement('iframe');
    const params = new URLSearchParams({
      autoplay: '1', rel: '0', modestbranding: '1', playsinline: '1',
    });
    iframe.src = `https://www.youtube-nocookie.com/embed/${work.videoId}?${params}`;
    iframe.title = work.title || 'YouTube 영상';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';

    el.lbFrame.replaceChildren(iframe);

    document.body.classList.add('is-locked');

    if (supportsDialog) el.lightbox.showModal();
    else el.lightbox.setAttribute('open', '');

    el.lbClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (supportsDialog && el.lightbox.open) el.lightbox.close();
    else el.lightbox.removeAttribute('open');
    teardown();
  }

  /* removing the iframe is what actually stops playback */
  function teardown() {
    el.lbFrame.replaceChildren();
    document.body.classList.remove('is-locked');
  }

  el.lbClose.addEventListener('click', closeLightbox);
  el.lightbox.addEventListener('close', teardown);
  el.lightbox.addEventListener('cancel', teardown);

  /* click on the backdrop — the event target is the dialog itself */
  el.lightbox.addEventListener('click', (e) => {
    if (e.target === el.lightbox) closeLightbox();
  });
  el.lbInner.addEventListener('click', (e) => {
    if (e.target === el.lbInner) closeLightbox();
  });

  /* ESC for the no-<dialog> fallback path only */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !supportsDialog && el.lightbox.hasAttribute('open')) {
      closeLightbox();
    }
  });

  /* ── hero ──────────────────────────────────────────────────────────────── */

  function renderHero() {
    const featured = state.works.find((w) => w.featured) || state.works[0];
    if (!featured) return;

    loadThumb(el.heroImage, featured.videoId, () => el.heroImage.classList.add('is-ready'));

    el.heroPlay.hidden = false;
    el.heroPlay.addEventListener('click', () => openLightbox(featured));
  }

  /* ── share ─────────────────────────────────────────────────────────────── */

  /**
   * The canonical <link> in index.html is the single source of truth for the
   * public address. location.href is never used: it would hand out a localhost
   * URL during testing, or a per-deploy Vercel preview host, and the KakaoTalk
   * crawler can reach neither. Moving to a custom domain = edit index.html only.
   */
  let cachedSiteUrl = '';

  function siteUrl() {
    if (cachedSiteUrl) return cachedSiteUrl;

    const canonical = document.querySelector('link[rel="canonical"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const href = canonical ? canonical.href : '';
    const og = ogUrl ? ogUrl.content : '';
    const trim = (u) => u.replace(/\/+$/, '');

    if (href && og && trim(href) !== trim(og)) {
      console.warn('[FRAME STORY] canonical과 og:url이 다릅니다 — 카톡 미리보기가 어긋날 수 있습니다.',
        { canonical: href, 'og:url': og });
    }

    /* last resort: a copy of the page served without a canonical tag */
    cachedSiteUrl = href || og || (window.location.origin + '/');
    return cachedSiteUrl;
  }

  /* both timers are tracked: an untracked hide would fire during the *next*
     toast and blank it mid-show */
  let toastFadeTimer = 0;
  let toastHideTimer = 0;

  function showToast(message, url) {
    if (!el.toast) return;

    clearTimeout(toastFadeTimer);
    clearTimeout(toastHideTimer);

    el.toast.replaceChildren(
      Object.assign(document.createElement('span'), { textContent: message })
    );

    /* clipboard refused (plain-http origin, hardened browser): put the address
       on screen, pre-selected, so it can still be copied by hand */
    if (url) {
      const shown = document.createElement('span');
      shown.className = 'toast-url';
      shown.textContent = url;
      el.toast.append(shown);
      selectNode(shown);
    }

    el.toast.hidden = false;

    /* flush layout so the transition has a start value to animate from.
       rAF would do too, but it stalls while the tab is unfocused. */
    void el.toast.offsetHeight;
    el.toast.classList.add('is-open');

    toastFadeTimer = setTimeout(() => {
      el.toast.classList.remove('is-open');
      toastHideTimer = setTimeout(() => { el.toast.hidden = true; }, 320);
    }, url ? 9000 : 3200);
  }

  function selectNode(node) {
    try {
      const range = document.createRange();
      range.selectNodeContents(node);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (err) { /* selection is a nicety, not a requirement */ }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) { /* fall through to the legacy path */ }

    /* plain-http origins (e.g. a phone hitting the LAN IP) have no async clipboard */
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  async function share() {
    /* always the clean canonical root — no hash, no localhost, no preview host */
    const url = siteUrl();

    /* On phones the native sheet lists KakaoTalk directly — much better than a
       copy. On desktop the sheet is a dead end, so copy the link instead. */
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    if (isTouch && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, text: '한 프레임, 이야기를 담다.', url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;   /* user dismissed the sheet */
      }
    }

    const copied = await copyText(url);
    if (copied) showToast('링크를 복사했습니다. 카카오톡에 붙여넣기 하세요.');
    else showToast('복사가 막혀 있습니다. 아래 주소를 길게 눌러 복사해 주세요.', url);
  }

  /* ── header ────────────────────────────────────────────────────────────── */

  function watchHeader() {
    const onScroll = () => {
      el.header.classList.toggle('is-stuck', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ── boot ──────────────────────────────────────────────────────────────── */

  async function init() {
    el.year.textContent = new Date().getFullYear();
    watchHeader();
    if (el.shareBtn) el.shareBtn.addEventListener('click', share);

    let data;
    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
    } catch (err) {
      console.error('[FRAME STORY] works.json 로드 실패:', err);
      console.info('[FRAME STORY] file:// 로 열면 fetch가 차단됩니다. `python3 -m http.server 8000` 으로 실행하세요.');
      el.gridError.hidden = false;
      return;
    }

    state.categories = Array.isArray(data.categories) ? data.categories : [];
    state.works = (Array.isArray(data.works) ? data.works : []).filter((w) => w && w.videoId);

    /* guard against a duplicated videoId sneaking into works.json */
    const seen = new Set();
    state.works = state.works.filter((w) => {
      if (seen.has(w.videoId)) {
        console.warn('[FRAME STORY] 중복 videoId 건너뜀:', w.videoId);
        return false;
      }
      seen.add(w.videoId);
      return true;
    });

    /* a missing or unknown ?cat= falls back to the first category (SKETCH) */
    const { section, cat } = parseHash();
    state.current = (cat && isValidCat(cat)) ? cat : defaultCat();

    renderHero();
    renderFilters();
    renderGrid();

    /* a hash like #works?cat=x isn't a real element id, so scroll it ourselves */
    if (section === 'works' && cat) {
      requestAnimationFrame(() => {
        document.getElementById('works').scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }

    window.addEventListener('hashchange', () => applyHash({ scroll: true }));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
