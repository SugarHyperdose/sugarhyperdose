function initPageTransitions() {
  const wipe = document.createElement('div');
  wipe.className = 'page-wipe is-entering';
  wipe.setAttribute('aria-hidden', 'true');
  wipe.innerHTML = '<span></span><span></span><span></span><span></span>';
  document.body.appendChild(wipe);

  // Clean up entering class once the wipe finishes
  setTimeout(() => wipe.classList.remove('is-entering'), 550);

  // Intercept internal link clicks to play the wipe-in before navigating
  document.querySelectorAll('a[href]').forEach((link) => {
    const rawHref = link.getAttribute('href');
    if (
      !rawHref ||
      rawHref.startsWith('#') ||
      rawHref.startsWith('http') ||
      rawHref.startsWith('mailto:') ||
      link.target === '_blank'
    ) {
      return;
    }

    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      wipe.classList.remove('is-entering');
      wipe.classList.add('is-leaving');
      setTimeout(() => {
        window.location.href = link.href;
      }, 1020);
    });
  });

  // Handle browser back/forward cache so the screen doesn't stay covered
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      wipe.classList.remove('is-leaving');
      wipe.classList.add('is-entering');
      setTimeout(() => wipe.classList.remove('is-entering'), 550);
    }
  });
}

const TRACKS = [
  { title: 'you are an idiot', src: '/assets/audio/you-are-an-idiot.mp3' },
  { title: 'attack of the killer queen', src: '/assets/audio/attack-of-the-killer-queen.mp3' },
  // add more tracks here
];

function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  if (!tabBtns.length || !tabPanels.length) return;

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;

      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      tabPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.id === `tab-${target}`);
      });
    });
  });
}

function getSkyPeriod(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 17 && hour < 20) return 'sunset';
  if (hour >= 20 || hour < 6) return 'night';
  return 'day';
}

function applySelectSky() {
  const body = document.body;
  if (!body || !body.classList.contains('select-screen')) return;

  const params = new URLSearchParams(window.location.search);
  const forced = params.get('sky');
  const valid = ['day', 'sunset', 'night'];
  body.dataset.sky = valid.includes(forced) ? forced : getSkyPeriod();
}

function initMusicPlayer() {
  const widget = document.getElementById('musicWidget');
  const drawer = document.getElementById('musicDrawer');
  const audio = document.getElementById('bgMusic');
  const discBtn = document.getElementById('discToggle');
  const closeBtn = document.getElementById('closeMusicMenu');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const titleEl = widget?.querySelector('.track-title');
  const menu = document.getElementById('trackMenu');
  const prevBtn = document.getElementById('prevTrack');
  const nextBtn = document.getElementById('nextTrack');
  if (!widget || !audio || !discBtn || !TRACKS.length) return;

  let index = Math.min(
    Math.max(parseInt(localStorage.getItem('shd_music_index') || '0', 10) || 0, 0),
    TRACKS.length - 1
  );
  const savedTime = parseFloat(localStorage.getItem('shd_music_time') || '0');
  let shouldPlay = localStorage.getItem('shd_music_playing') === 'true';
  let pendingSeek = !Number.isNaN(savedTime) && savedTime > 0 ? savedTime : 0;

  function syncUI(isPlaying = !audio.paused) {
    widget.classList.toggle('is-playing', isPlaying);
    if (titleEl) titleEl.textContent = TRACKS[index].title;

    if (playPauseBtn) {
      playPauseBtn.textContent = isPlaying ? '❚❚ PAUSE' : '▶ PLAY';
      playPauseBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
      playPauseBtn.classList.toggle('is-playing', isPlaying);
    }

    menu?.querySelectorAll('button[data-track]').forEach((b) => {
      b.classList.toggle('is-current', Number(b.dataset.track) === index);
    });
  }

  function setDrawerOpen(open) {
    widget.classList.toggle('is-open', open);
    discBtn.setAttribute('aria-expanded', String(open));
    localStorage.setItem('shd_music_open', String(open));
  }

  function loadTrack(i, { autoplay = false, seek = 0 } = {}) {
    index = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length;
    pendingSeek = seek;
    localStorage.setItem('shd_music_index', String(index));
    audio.src = TRACKS[index].src;
    audio.load();
    syncUI(false);

    if (autoplay) {
      audio.play()
        .then(() => {
          shouldPlay = true;
          localStorage.setItem('shd_music_playing', 'true');
          syncUI(true);
        })
        .catch(() => {
          shouldPlay = false;
          localStorage.setItem('shd_music_playing', 'false');
          syncUI(false);
        });
    }
  }

  function togglePlay() {
    if (audio.paused) {
      if (!audio.getAttribute('src')) {
        loadTrack(index, { autoplay: true, seek: pendingSeek });
        return;
      }
      audio.play()
        .then(() => {
          shouldPlay = true;
          localStorage.setItem('shd_music_playing', 'true');
          syncUI(true);
        })
        .catch(() => syncUI(false));
    } else {
      audio.pause();
      shouldPlay = false;
      localStorage.setItem('shd_music_playing', 'false');
      syncUI(false);
    }
  }

  if (menu) {
    menu.innerHTML = '';
    TRACKS.forEach((track, i) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'track-item';
      item.dataset.track = String(i);
      item.innerHTML = `<span class="track-num">#${i + 1}</span><span class="track-name">${escapeHtml(track.title)}</span>`;
      item.addEventListener('click', () => {
        shouldPlay = true;
        localStorage.setItem('shd_music_playing', 'true');
        loadTrack(i, { autoplay: true, seek: 0 });
      });
      menu.appendChild(item);
    });
  }

  audio.addEventListener('loadedmetadata', () => {
    if (pendingSeek > 0 && pendingSeek < audio.duration) {
      audio.currentTime = pendingSeek;
    }
    pendingSeek = 0;
  });

  audio.addEventListener('play', () => syncUI(true));
  audio.addEventListener('pause', () => syncUI(false));
  audio.addEventListener('ended', () => loadTrack(index + 1, { autoplay: true, seek: 0 }));

  // No "missing:" text at all — fail quietly and keep UI clean
  audio.addEventListener('error', () => {
    shouldPlay = false;
    localStorage.setItem('shd_music_playing', 'false');
    syncUI(false);
  });

  const startOpen = localStorage.getItem('shd_music_open') === 'true';
  setDrawerOpen(startOpen);

  discBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setDrawerOpen(!widget.classList.contains('is-open'));
  });

  closeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setDrawerOpen(false);
  });

  document.addEventListener('click', (e) => {
    if (!widget.classList.contains('is-open')) return;
    if (drawer && !drawer.contains(e.target) && !discBtn.contains(e.target)) {
      setDrawerOpen(false);
    }
  });

  playPauseBtn?.addEventListener('click', togglePlay);
  prevBtn?.addEventListener('click', () => loadTrack(index - 1, { autoplay: shouldPlay }));
  nextBtn?.addEventListener('click', () => loadTrack(index + 1, { autoplay: shouldPlay }));

  window.addEventListener('beforeunload', () => {
    localStorage.setItem('shd_music_index', String(index));
    localStorage.setItem('shd_music_time', String(audio.currentTime || 0));
  });

  loadTrack(index, { autoplay: shouldPlay, seek: pendingSeek });
}

function init() {
  initPageTransitions();
  initTabs();
  applySelectSky();
  initMusicPlayer();
  initChangelogCard();
  initShop();
  initEvents();
  initArt();
  initClickSounds();
  setInterval(applySelectSky, 60 * 1000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

async function initChangelogCard() {
  const dateEl = document.getElementById('changelog-date');
  const bodyEl = document.getElementById('changelog-body');
  if (!bodyEl) return;

  const cacheKey = 'sugar_changelog_cache_v1';
  let entries = [];

  try {
    const res = await fetch(`changelog.json?t=${Date.now()}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        entries = data;
        localStorage.setItem(cacheKey, JSON.stringify(data));
      }
    }
  } catch (_) {}

  if (!entries.length) {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || '[]');
      if (Array.isArray(cached)) entries = cached;
    } catch (_) {}
  }

  if (!entries.length) {
    bodyEl.innerHTML = '<h3>no logs yet</h3><p>post an entry in admin.html.</p>';
    return;
  }

  const latest = entries[0];
  if (dateEl) {
    dateEl.textContent = latest.date || 'recent';
    if (latest.isoDate) dateEl.setAttribute('datetime', latest.isoDate);
  }

  const recentThree = entries.slice(0, 3);
  bodyEl.innerHTML = `
    <ul class="recent-list">
      ${recentThree.map((e) => `<li><strong>[${escapeHtml(e.tag || 'log')}]</strong> ${escapeHtml(e.title)}</li>`).join('')}
    </ul>
  `;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}



async function initShop() {
  const grid = document.getElementById('shopGrid');
  const filterWrap = document.getElementById('shopFilters');
  if (!grid) return;

  let items = [];
  try {
    const res = await fetch(`shop.json?t=${Date.now()}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) items = data;
    }
  } catch (_) {}

  if (!items.length) {
    grid.innerHTML = '<p class="shop-status">no merch loaded yet!</p>';
    return;
  }

  const cardColors = ['card-red', 'card-green', 'card-blue', 'card-yellow'];

  function render(filter = 'all') {
    const filtered = filter === 'all'
      ? items
      : items.filter((item) => (item.category || '').toLowerCase() === filter);

    if (!filtered.length) {
      grid.innerHTML = '<p class="shop-status">nothing in this category yet!</p>';
      return;
    }

grid.innerHTML = filtered.map((item, i) => {
      const colorClass = cardColors[i % cardColors.length];
      const tableBadge = item.table
        ? `<span class="shop-table-tag">table ${escapeHtml(item.table)}</span>`
        : '';

      return `
        <article class="shop-card ${colorClass} flex column">
          <div class="shop-card-top flex align-center">
            <span class="recent-tag">${escapeHtml(item.category || 'merch')}</span>
            ${tableBadge}
          </div>

          <img
            class="shop-thumb"
            src="${escapeHtml(item.img || '')}"
            alt="${escapeHtml(item.name || 'Product preview')}"
            loading="lazy"
          >

          <h3 class="shop-title">${escapeHtml(item.name || 'Untitled')}</h3>
          <p class="shop-desc">${escapeHtml(item.desc || '')}</p>

          <div class="shop-card-footer flex align-center">
            <span class="shop-price">${escapeHtml(item.price || '')}</span>
            ${item.url ? `
              <a class="shop-buy-btn" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
                buy ↗
              </a>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');
}

  filterWrap?.querySelectorAll('button[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterWrap.querySelectorAll('button[data-filter]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      render(filter);
    });
  });

  render('all');
}

async function initEvents() {
  const list = document.getElementById('eventsList');
  if (!list) return;

  const cacheKey = 'sugar_events_cache_v1';
  let events = [];

  try {
    const eventsUrl = new URL('events.json', window.location.href);
    eventsUrl.searchParams.set('t', String(Date.now()));
    const res = await fetch(eventsUrl.toString());
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        events = data;
        localStorage.setItem(cacheKey, JSON.stringify(data));
      }
    }
  } catch (_) {}

  if (!events.length) {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || '[]');
      if (Array.isArray(cached)) events = cached;
    } catch (_) {}
  }

  if (!events.length) {
    list.innerHTML = '<p class="shop-status">no events posted yet!</p>';
    return;
  }

  function renderRatingStamp(rating) {
  const num = Number(rating);
  if (!Number.isFinite(num) || num <= 0) return '';
  const clamped = Math.max(0, Math.min(5, num));
  const full = Math.floor(clamped);
  const half = clamped - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  const stars = `${'★'.repeat(full)}${half ? '⯪' : ''}${'☆'.repeat(empty)}`;

  return `
    <span class="ticket-rating" aria-label="${clamped} out of 5 stars" title="${clamped}/5">
      <span class="ticket-rating-stars">${stars}</span>
      <span class="ticket-rating-num">${clamped}/5</span>
    </span>
  `;
}

list.innerHTML = events.map((ev, i) => {
  const num = String(events.length - i).padStart(2, '0');
  const code = `TIX-${num}`;

  return `
    <article class="event-ticket">
      <div class="ticket-stub-img">
        <img src="${escapeHtml(ev.img || '')}" alt="${escapeHtml(ev.alt || ev.title || 'Event preview')}" loading="lazy">
        ${ev.role ? `<span class="ticket-role">${escapeHtml(ev.role)}</span>` : ''}
      </div>

      <div class="ticket-body flex column">
        <div class="ticket-top flex align-center">
          <h3 class="ticket-title">${escapeHtml(ev.title || 'Untitled Event')}</h3>
          <span class="ticket-code">${code}</span>
        </div>
        <p class="ticket-meta flex wrap">
          ${ev.date ? `<span class="ticket-pill">${escapeHtml(ev.date)}</span>` : ''}
          ${ev.time ? `<span class="ticket-pill">${escapeHtml(ev.time)}</span>` : ''}
        </p>
        ${ev.desc ? `<p class="ticket-desc">${escapeHtml(ev.desc)}</p>` : ''}
        ${ev.url ? `
          <a class="ticket-link" href="${escapeHtml(ev.url)}" target="_blank" rel="noopener noreferrer">
            ${escapeHtml(ev.linkLabel || 'event info ↗')}
          </a>
        ` : ''}
        ${renderRatingStamp(ev.rating)}
      </div>
    </article>
  `;
}).join('');
}

async function initArt() {
  const grid = document.getElementById('artGrid');
  const lightbox = document.getElementById('artLightbox');
  if (!grid) return;

  const cacheKey = 'sugar_art_cache_v1';
  let pieces = [];

  try {
    const artUrl = new URL('art.json', window.location.href);
    artUrl.searchParams.set('t', String(Date.now()));
    const res = await fetch(artUrl.toString());
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        pieces = data;
        localStorage.setItem(cacheKey, JSON.stringify(data));
      }
    }
  } catch (_) {}

  if (!pieces.length) {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || '[]');
      if (Array.isArray(cached)) pieces = cached;
    } catch (_) {}
  }

  if (!pieces.length) {
    grid.innerHTML = '<p class="shop-status">no art loaded yet!</p>';
    return;
  }

  const cardColors = ['card-red', 'card-green', 'card-blue', 'card-yellow'];

  grid.innerHTML = pieces.map((item, i) => {
    const colorClass = cardColors[i % cardColors.length];
    const src = item.img || (item.file ? `/assets/images/art/${item.file}` : '');

    return `
      <article class="art-card ${colorClass} flex column" tabindex="0" data-art-index="${i}">
        <div class="art-card-top flex align-center">
          <span class="recent-tag">${item.kofi ? 'ko-fi' : 'art'}</span>
          ${item.date ? `<time>${escapeHtml(item.date)}</time>` : ''}
        </div>
        <img class="art-thumb" src="${escapeHtml(src)}" alt="${escapeHtml(item.title || 'Artwork')}" loading="lazy">
        <h3>${escapeHtml(item.title || 'Untitled')}</h3>
      </article>
    `;
  }).join('');

  if (!lightbox) return;

  const imgEl = document.getElementById('lightboxImg');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl = document.getElementById('lightboxDesc');
  const dateEl = document.getElementById('lightboxDate');
  const badgeEl = document.getElementById('lightboxBadge');
  const closeBtn = document.getElementById('closeLightbox');
  const prevBtn = document.getElementById('prevArt');
  const nextBtn = document.getElementById('nextArt');
  let activeIndex = 0;

  function openAt(index) {
    activeIndex = ((index % pieces.length) + pieces.length) % pieces.length;
    const item = pieces[activeIndex];
    const src = item.img || (item.file ? `/assets/images/art/${item.file}` : '');

    if (imgEl) {
      imgEl.src = src;
      imgEl.alt = item.title || 'Artwork';
    }
    if (titleEl) titleEl.textContent = item.title || 'Untitled';
    if (descEl) descEl.textContent = item.desc || '';
    if (dateEl) dateEl.textContent = item.date || '';
    if (badgeEl) badgeEl.textContent = item.kofi ? 'ko-fi' : 'art';

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  grid.querySelectorAll('.art-card').forEach((card) => {
    const index = Number(card.dataset.artIndex);
    card.addEventListener('click', () => openAt(index));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openAt(index);
      }
    });
  });

  closeBtn?.addEventListener('click', closeLightbox);
  lightbox.querySelector('[data-close-lightbox]')?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => openAt(activeIndex - 1));
  nextBtn?.addEventListener('click', () => openAt(activeIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openAt(activeIndex - 1);
    if (e.key === 'ArrowRight') openAt(activeIndex + 1);
  });
}

const SFX = {
  soft: '/assets/audio/ui/Notification.wav',
  pop: '/assets/audio/ui/Exclamation.wav',
  beep: '/assets/audio/ui/Asterisk.wav',
  confirm: '/assets/audio/ui/confirm.mp3',
};

const sfxCache = Object.fromEntries(
  Object.entries(SFX).map(([key, src]) => {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = 0.45;
    return [key, audio];
  })
);

function playSfx(srcOrKey = 'soft') {
  const base = sfxCache[srcOrKey];
  const sfx = base ? base.cloneNode() : new Audio(srcOrKey);
  sfx.volume = 0.45;
  sfx.play().catch(() => {});
}

function initClickSounds() {
  const sfxMap = [
    ['.tab-btn, .filter-pill, .track-item, .ctrl-btn, .drawer-close', 'soft'],
    ['.art-card, .disc-btn', 'pop'],
    ['.arcade-btn, .back-btn, .social-pill, .shop-buy-btn, .ticket-link', 'confirm'],
  ];

  document.addEventListener('click', (e) => {
    const disabled = e.target.closest('button:disabled, [aria-disabled="true"], .is-disabled, a[href=""], a[href="#"]');
    if (disabled) {
      e.preventDefault();
      playSfx('beep');
      return;
    }

    const override = e.target.closest('[data-sfx]');
    if (override) {
      playSfx(override.dataset.sfx);
      return;
    }

    for (const [selector, key] of sfxMap) {
      if (e.target.closest(selector)) {
        playSfx(key);
        return;
      }
    }
  });
}