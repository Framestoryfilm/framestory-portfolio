/* ==========================================================================
   FRAME STORY — main.js
   Content lives in data/works.json. This file only renders it.
   ========================================================================== */

(() => {
  'use strict';

  const DATA_URL = 'data/works.json';
  const ALL = 'all';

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
  };

  const state = { categories: [], works: [], current: ALL };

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

  const countIn = (id) =>
    id === ALL ? state.works.length : state.works.filter((w) => w.category === id).length;

  function renderFilters() {
    const tabs = [{ id: ALL, label: 'ALL', labelKo: '전체' }, ...state.categories];

    el.filterBar.replaceChildren(...tabs.map((cat) => {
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
      btn.addEventListener('click', () => setCategory(cat.id, { scroll: false }));
      return btn;
    }));
  }

  function syncFilterState() {
    el.filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.cat === state.current));
    });
  }

  function buildCard(work, index) {
    const cat = categoryOf(work.category);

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
    tag.textContent = cat ? cat.label : String(work.category || '').toUpperCase();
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
    const list = state.current === ALL
      ? state.works
      : state.works.filter((w) => w.category === state.current);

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

  const isValidCat = (id) => id === ALL || state.categories.some((c) => c.id === id);

  function writeHash() {
    const hash = state.current === ALL ? '#works' : `#works?cat=${state.current}`;
    if (window.location.hash !== hash) {
      history.replaceState(null, '', hash);
    }
  }

  function setCategory(id, { scroll = false, updateHash = true } = {}) {
    if (!isValidCat(id)) id = ALL;

    state.current = id;
    syncFilterState();
    renderGrid();
    if (updateHash) writeHash();

    if (scroll) {
      document.getElementById('works')
        .scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyHash({ scroll }) {
    const { section, cat } = parseHash();
    if (cat && isValidCat(cat)) {
      setCategory(cat, { scroll: scroll && section === 'works', updateHash: false });
    }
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

    const { cat } = parseHash();
    if (cat && isValidCat(cat)) state.current = cat;

    renderHero();
    renderFilters();
    renderGrid();

    /* a hash like #works?cat=x isn't a real element id, so scroll it ourselves */
    const { section } = parseHash();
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
