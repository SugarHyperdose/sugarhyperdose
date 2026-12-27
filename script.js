

function init() {
  initPageTransitions();
  initTabs();
  applySelectSky();
  initMusicPlayer();
  initChangelogCard();
  initShop();
  initEvents();
  initArt();
  initRosterSelect();
  initStoryMode();
  initClickSounds();
  setInterval(applySelectSky, 60 * 1000);
}

const TRACKS = [
  { title: 'you are an idiot', src: '/assets/audio/you-are-an-idiot.mp3' },
  { title: 'attack of the killer queen', src: '/assets/audio/attack-of-the-killer-queen.mp3' },
  // add more tracks here
];

const SFX = {
  soft: '/assets/audio/ui/Notification.wav',
  pop: '/assets/audio/ui/Exclamation.wav',
  beep: '/assets/audio/ui/Asterisk.wav',
  confirm: '/assets/audio/ui/confirm.mp3',
};

const ROSTER_PAGE_SIZE = 25; // 5x5 grid

const STORY_WORLDS = [
  {
    id: 'amani-island',
    name: 'Amani Island',
    era: 'Ancient Greece',
    genres: ['Romance', 'Fantasy'],
    color: 'card-red',
    unlocked: true,
    synopsis: 'Mystical tides, lantern groves, and old island magic.',
    dev: 0,
    cast: [
      {
        id: 'kon',
        name: 'Konstantinos',
        role: 'Protagonist',
        img: '/assets/images/art/2026-12-24_konstantinos.gif',
        story: 'vn-amani-island.html?story=stories/amani-island.json',
        synopsis: 'Torn between loyalty to Yira and what he has never told Amani.',
        unlocked: true,
      },
      // ...
    ],
  },
  {
    id: 'cloud-9',
    name: 'Cloud:9',
    era: '1950s',
    genres: ['Slice of Life', 'Drama'],
    color: 'card-green',
    unlocked: false,
    synopsis: 'Eugene, Ellabelle Foster, and Bennett Foster — WIP.',
    dev: 0,
    cast: [],
  },
];

const sfxCache = Object.fromEntries(
  Object.entries(SFX).map(([key, src]) => {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = 0.45;
    return [key, audio];
  })
);

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function playSfx(srcOrKey = 'soft') {
  const base = sfxCache[srcOrKey];
  const sfx = base ? base.cloneNode() : new Audio(srcOrKey);
  sfx.volume = srcOrKey === 'confirm' ? 0.6 : 0.45;
  sfx.play().catch(() => {});
}

function initPageTransitions() {
  const wipe = document.createElement('div');
  wipe.className = 'page-wipe is-entering';
  wipe.setAttribute('aria-hidden', 'true');
  wipe.innerHTML = '<span></span><span></span><span></span><span></span>';
  document.body.appendChild(wipe);

  setTimeout(() => wipe.classList.remove('is-entering'), 850);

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
      if (link.matches('[aria-disabled="true"], .is-disabled')) return;

      e.preventDefault();
      wipe.classList.remove('is-entering');
      wipe.classList.add('is-leaving');

      const delay = link.matches('.arcade-btn, .back-btn') ? 1500 : 1500;
      setTimeout(() => {
        window.location.href = link.href;
      }, delay);
    });
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      wipe.classList.remove('is-leaving');
      wipe.classList.add('is-entering');
      setTimeout(() => wipe.classList.remove('is-entering'), 1500);
    }
  });
}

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
  audio.addEventListener('error', () => {
    shouldPlay = false;
    localStorage.setItem('shd_music_playing', 'false');
    syncUI(false);
  });

  setDrawerOpen(localStorage.getItem('shd_music_open') === 'true');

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

async function fetchJsonWithCache(url, cacheKey) {
  let items = [];
  try {
    const target = new URL(url, window.location.href);
    target.searchParams.set('t', String(Date.now()));
    const res = await fetch(target.toString());
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        items = data;
        if (cacheKey) localStorage.setItem(cacheKey, JSON.stringify(data));
      }
    }
  } catch (_) {}

  if (!items.length && cacheKey) {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || '[]');
      if (Array.isArray(cached)) items = cached;
    } catch (_) {}
  }
  return items;
}

async function initChangelogCard() {
  const dateEl = document.getElementById('changelog-date');
  const bodyEl = document.getElementById('changelog-body');
  if (!bodyEl) return;

  const entries = await fetchJsonWithCache('changelog.json', 'sugar_changelog_cache_v1');
  if (!entries.length) {
    bodyEl.innerHTML = '<h3>no logs yet</h3><p>post an entry in admin.html.</p>';
    return;
  }

  const latest = entries[0];
  if (dateEl) {
    dateEl.textContent = latest.date || 'recent';
    if (latest.isoDate) dateEl.setAttribute('datetime', latest.isoDate);
  }

  bodyEl.innerHTML = `
    <ul class="recent-list">
      ${entries.slice(0, 3).map((e) => `<li><strong>[${escapeHtml(e.tag || 'log')}]</strong> ${escapeHtml(e.title)}</li>`).join('')}
    </ul>
  `;
}

async function initShop() {
  const grid = document.getElementById('shopGrid');
  const filterWrap = document.getElementById('shopFilters');
  if (!grid) return;

  const items = await fetchJsonWithCache('shop.json', '');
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
      const tableBadge = item.table ? `<span class="shop-table-tag">table ${escapeHtml(item.table)}</span>` : '';
      return `
        <article class="shop-card ${colorClass} flex column">
          <div class="shop-card-top flex align-center">
            <span class="recent-tag">${escapeHtml(item.category || 'merch')}</span>
            ${tableBadge}
          </div>
          <img class="shop-thumb" src="${escapeHtml(item.img || '')}" alt="${escapeHtml(item.name || 'Product preview')}" loading="lazy">
          <h3 class="shop-title">${escapeHtml(item.name || 'Untitled')}</h3>
          <p class="shop-desc">${escapeHtml(item.desc || '')}</p>
          <div class="shop-card-footer flex align-center">
            <span class="shop-price">${escapeHtml(item.price || '')}</span>
            ${item.url ? `<a class="shop-buy-btn" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">buy ↗</a>` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  filterWrap?.querySelectorAll('button[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterWrap.querySelectorAll('button[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      render(filter);
    });
  });

  render('all');
}

async function initEvents() {
  const list = document.getElementById('eventsList');
  if (!list) return;

  const events = await fetchJsonWithCache('events.json', 'sugar_events_cache_v1');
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
    const code = `TIX-${String(events.length - i).padStart(2, '0')}`;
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
          ${ev.url ? `<a class="ticket-link" href="${escapeHtml(ev.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ev.linkLabel || 'event info ↗')}</a>` : ''}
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

  const pieces = await fetchJsonWithCache('art.json', 'sugar_art_cache_v1');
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

    if (imgEl) { imgEl.src = src; imgEl.alt = item.title || 'Artwork'; }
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
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(index); }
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

function initClickSounds() {
  const sfxMap = [
    ['.tab-btn, .filter-pill, .track-item, .ctrl-btn, .drawer-close', 'soft'],
    ['.art-card, .disc-btn, .roster-slot', 'pop'],
    ['.arcade-btn, .back-btn, .social-pill, .shop-buy-btn, .ticket-link', 'confirm'],
  ];

  document.addEventListener('click', (e) => {
    const disabled = e.target.closest('button:disabled, [aria-disabled="true"]:not(.roster-slot), .is-disabled, a[href=""], a[href="#"]');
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

function initRosterSelect() {
  const grid = document.getElementById('rosterGrid');
  if (!grid) return;

  const prevBtn = document.getElementById('rosterPrev');
  const nextBtn = document.getElementById('rosterNext');
  const pageLabel = document.getElementById('rosterPageLabel');
  const previewCard = document.getElementById('rosterPreview');
  const previewImg = document.getElementById('rosterPreviewImg');
  const previewName = document.getElementById('rosterName');
  const previewEra = document.getElementById('rosterEra');
  const previewSynopsis = document.getElementById('rosterSynopsis') || document.getElementById('rosterQuote');
  const statusTag = document.getElementById('rosterStatusTag');
  const ratingEl = document.getElementById('rosterRating');
  const devText = document.getElementById('rosterDevText');
  const devFill = document.getElementById('rosterDevFill');
  const launchBtn = document.getElementById('rosterLaunch');
  const genresEl = document.getElementById('rosterGenres');

function renderGenres(list) {
  if (!genresEl) return;
  const tags = Array.isArray(list) ? list.slice(0, 3) : [];
  genresEl.innerHTML = tags
    .map((g) => `<span class="roster-genre-pill">${escapeHtml(g)}</span>`)
    .join('');
}

  // Optional submenu-toggle button (if you add <button id="rosterSubmenuBtn"> to story.html)
  let submenuBtn = document.getElementById('rosterSubmenuBtn');
  if (!submenuBtn && launchBtn?.parentElement) {
    submenuBtn = document.createElement('button');
    submenuBtn.type = 'button';
    submenuBtn.id = 'rosterSubmenuBtn';
    submenuBtn.className = 'filter-pill';
    submenuBtn.style.width = '100%';
    launchBtn.parentElement.insertBefore(submenuBtn, launchBtn);
  }

  const params = new URLSearchParams(window.location.search);
  const initialWorld = STORY_WORLDS.find((w) => w.id === params.get('world'));

  let activeWorld = initialWorld || null; // null = Worlds view, object = Cast submenu
  let selectedWorldId = (initialWorld || STORY_WORLDS[0])?.id || '';
  let selectedCastId = (initialWorld || STORY_WORLDS[0])?.cast?.[0]?.id || '';
  let page = 0;

  function formatStars(rating) {
    if (rating == null) return 'STORY MODE';
    const num = Math.max(0, Math.min(5, Number(rating) || 0));
    const full = Math.floor(num);
    const half = num - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return `${'★'.repeat(full)}${half ? '⯪' : ''}${'☆'.repeat(empty)} ${num}/5`;
  }

  function setWorldQuery(worldId) {
    const url = new URL(window.location.href);
    if (worldId) url.searchParams.set('world', worldId);
    else url.searchParams.delete('world');
    window.history.replaceState({}, '', url);
  }

  function updateWorldPreview(world) {
    if (!world) return;
    selectedWorldId = world.id;

    if (previewCard) {
      previewCard.classList.remove('card-red', 'card-green', 'card-blue', 'card-yellow');
      previewCard.classList.add(world.color || 'card-blue');
    }
    if (previewName) previewName.textContent = world.name;
    if (previewEra) previewEra.textContent = `${world.era} · WORLD`;
    if (previewSynopsis) previewSynopsis.textContent = world.synopsis || 'WIP';
    if (statusTag) statusTag.textContent = world.unlocked ? 'WORLD READY' : 'WORLD WIP';
    if (ratingEl) ratingEl.textContent = formatStars(world.rating);
    if (previewEra) previewEra.textContent = `${world.era} · WORLD`;
    renderGenres(world.genres);

    const dev = Math.max(0, Math.min(100, Number(world.dev) || 0));
    if (devText) devText.textContent = `${dev}%`;
    if (devFill) devFill.style.width = `${dev}%`;

    const firstImg = world.cast?.find((c) => c.img)?.img || '/assets/images/not-mine/clown.gif';
    if (previewImg) {
      previewImg.onerror = () => {
        previewImg.onerror = null;
        previewImg.src = '/assets/images/not-mine/clown.gif';
      };
      previewImg.src = firstImg;
      previewImg.alt = world.name;
    }

    if (submenuBtn) {
      const hasCast = Array.isArray(world.cast) && world.cast.length > 0;
      submenuBtn.hidden = false;
      submenuBtn.textContent = hasCast ? `CAST SUBMENU (${world.cast.length}) ▶` : 'NO CAST YET';
      submenuBtn.disabled = !hasCast;
    }

    if (launchBtn) {
      launchBtn.href = '#';
      launchBtn.textContent = 'PICK A CHARACTER IN CAST';
      launchBtn.setAttribute('aria-disabled', 'true');
      launchBtn.classList.add('is-disabled');
    }
  }

  function updateCastPreview(world, fighter) {
    if (!world || !fighter) return;
    selectedCastId = fighter.id;

    if (previewCard) {
      previewCard.classList.remove('card-red', 'card-green', 'card-blue', 'card-yellow');
      previewCard.classList.add(world.color || 'card-blue');
    }
    if (previewName) previewName.textContent = fighter.name;
    if (previewEra) previewEra.textContent = `${world.name} · ${fighter.role || 'Cast'}`;
    if (previewSynopsis) previewSynopsis.textContent = fighter.synopsis || 'WIP';
    if (statusTag) statusTag.textContent = fighter.unlocked ? 'UNLOCKED' : 'LOCKED / WIP';
    if (ratingEl) ratingEl.textContent = formatStars(fighter.rating);
    if (previewEra) previewEra.textContent = `${world.name} · ${fighter.role || 'Cast'}`;
    renderGenres(fighter.genres || world.genres);

    const dev = Math.max(0, Math.min(100, Number(world.dev) || 0));
    if (devText) devText.textContent = `${dev}%`;
    if (devFill) devFill.style.width = `${dev}%`;

    if (previewImg) {
      previewImg.onerror = () => {
        previewImg.onerror = null;
        previewImg.src = '/assets/images/not-mine/clown.gif';
      };
      previewImg.src = fighter.img || '/assets/images/not-mine/clown.gif';
      previewImg.alt = fighter.name;
    }

    if (submenuBtn) {
      submenuBtn.hidden = false;
      submenuBtn.textContent = '◀ BACK TO WORLDS';
      submenuBtn.disabled = false;
    }

    if (launchBtn) {
      const canLaunch = Boolean(fighter.unlocked && fighter.story);
      launchBtn.href = canLaunch ? fighter.story : '#';
      launchBtn.textContent = canLaunch ? '▶ START STORY' : 'LOCKED (WIP)';
      launchBtn.setAttribute('aria-disabled', String(!canLaunch));
      launchBtn.classList.toggle('is-disabled', !canLaunch);
    }
  }

  function enterWorld(world) {
    if (!world?.cast?.length) {
      playSfx('beep');
      return;
    }
    activeWorld = world;
    selectedWorldId = world.id;
    selectedCastId = world.cast[0].id;
    page = 0;
    setWorldQuery(world.id);
    render();
  }

  function exitToWorlds() {
    activeWorld = null;
    page = 0;
    setWorldQuery('');
    render();
  }

  function render() {
    const items = activeWorld ? (activeWorld.cast || []) : STORY_WORLDS;
    const totalPages = Math.max(1, Math.ceil(items.length / ROSTER_PAGE_SIZE));
    page = Math.min(page, totalPages - 1);
    const start = page * ROSTER_PAGE_SIZE;
    const slice = items.slice(start, start + ROSTER_PAGE_SIZE);

    if (pageLabel) {
      const prefix = activeWorld ? `${activeWorld.name.toUpperCase()} · ` : 'WORLDS · ';
      pageLabel.textContent = `${prefix}PAGE ${page + 1} / ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = totalPages <= 1;
    if (nextBtn) nextBtn.disabled = totalPages <= 1;

    grid.innerHTML = slice.map((item, i) => {
      const color = activeWorld
        ? (activeWorld.color || ['card-red', 'card-green', 'card-blue', 'card-yellow'][i % 4])
        : (item.color || ['card-red', 'card-green', 'card-blue', 'card-yellow'][i % 4]);
      const isSelected = activeWorld ? item.id === selectedCastId : item.id === selectedWorldId;
      const disabledAttr = item.unlocked ? '' : 'aria-disabled="true"';
      const thumbSrc = activeWorld ? item.img : item.cast?.find((c) => c.img)?.img;
      const tagText = activeWorld
        ? (item.role || (item.unlocked ? 'READY' : 'WIP'))
        : (item.cast?.length ? `${item.cast.length} CAST` : 'WIP');

      const mediaHtml = thumbSrc
        ? `<img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(item.name)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'recent-tag',textContent:'${escapeHtml(tagText)}'}))">`
        : `<span class="recent-tag">${escapeHtml(tagText)}</span>`;

      return `
        <button class="roster-slot ${color} ${isSelected ? 'is-selected' : ''}" type="button" data-id="${escapeHtml(item.id)}" ${disabledAttr} aria-selected="${isSelected}">
          ${mediaHtml}
          <span class="roster-slot-name">${escapeHtml(item.name)}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.roster-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (!activeWorld) {
          const world = STORY_WORLDS.find((w) => w.id === id);
          if (!world) return;
          if (!world.unlocked) playSfx('beep');
          updateWorldPreview(world);
        } else {
          const fighter = activeWorld.cast.find((c) => c.id === id);
          if (!fighter) return;
          if (!fighter.unlocked) playSfx('beep');
          updateCastPreview(activeWorld, fighter);
        }

        grid.querySelectorAll('.roster-slot').forEach((b) => {
          const match = b === btn;
          b.classList.toggle('is-selected', match);
          b.setAttribute('aria-selected', String(match));
        });
      });
    });

    if (!activeWorld) {
      const world = STORY_WORLDS.find((w) => w.id === selectedWorldId) || STORY_WORLDS[0];
      updateWorldPreview(world);
    } else {
      const fighter = activeWorld.cast.find((c) => c.id === selectedCastId) || activeWorld.cast[0];
      updateCastPreview(activeWorld, fighter);
    }
  }

  submenuBtn?.addEventListener('click', () => {
    if (activeWorld) {
      exitToWorlds();
    } else {
      const world = STORY_WORLDS.find((w) => w.id === selectedWorldId);
      enterWorld(world);
    }
  });

  prevBtn?.addEventListener('click', () => {
    const items = activeWorld ? (activeWorld.cast || []) : STORY_WORLDS;
    const totalPages = Math.max(1, Math.ceil(items.length / ROSTER_PAGE_SIZE));
    page = (page - 1 + totalPages) % totalPages;
    render();
  });

  nextBtn?.addEventListener('click', () => {
    const items = activeWorld ? (activeWorld.cast || []) : STORY_WORLDS;
    const totalPages = Math.max(1, Math.ceil(items.length / ROSTER_PAGE_SIZE));
    page = (page + 1) % totalPages;
    render();
  });

  render();
}

async function initStoryMode() {
  const stage = document.getElementById('vnStage');
  if (!stage) return;

  const worldTag = document.getElementById('vnWorldTag');
  const routeTitle = document.getElementById('vnRouteTitle');
  const bgEl = document.getElementById('vnBg');
  const spriteEl = document.getElementById('vnSprite');
  const actorsEl = document.getElementById('vnActors');
  const speakerEl = document.getElementById('vnSpeaker');
  const textEl = document.getElementById('vnText');
  const boxEl = document.getElementById('vnBox');
  const choicesEl = document.getElementById('vnChoices');
  const restartBtn = document.getElementById('vnRestart');
  const sunEl = document.getElementById('vnSun');
  const moonEl = document.getElementById('vnMoon');

  function isGifUrl(url = '') {
    return /\.gif(\?|#|$)/i.test(url);
  }

  function setCelestial(el, src, riseClass) {
    if (!el) return;
    if (!src) {
      el.hidden = true;
      el.removeAttribute('src');
      delete el.dataset.currentSrc;
      el.classList.remove(riseClass);
      return;
    }

    const alreadyShowing = !el.hidden && el.dataset.currentSrc === src;
    el.hidden = false;
    el.src = src;

    if (alreadyShowing) return;

    el.dataset.currentSrc = src;
    el.classList.remove(riseClass);
    void el.offsetWidth;
    el.classList.add(riseClass);
  }

  const params = new URLSearchParams(window.location.search);
  const storyPath = params.get('story');
  if (!storyPath) {
    if (routeTitle) routeTitle.textContent = 'No story selected';
    if (speakerEl) speakerEl.textContent = '';
    if (textEl) textEl.textContent = 'Pick a character from Story Mode first.';
    if (choicesEl) choicesEl.hidden = true;
    choicesEl.classList.remove('is-chapter-end');
    return;
  }

  let story = null;
  try {
    const res = await fetch(`${storyPath}?t=${Date.now()}`);
    if (res.ok) story = await res.json();
  } catch (_) {}

  if (!story?.lines?.length) return;

  const preloadCache = [];
  const preloadUrls = new Set();
  if (story.bg && !isGifUrl(story.bg)) preloadUrls.add(story.bg);
  (story.lines || []).forEach((line) => {
    if (line.bg && !isGifUrl(line.bg)) preloadUrls.add(line.bg);
    if (line.sprite && !isGifUrl(line.sprite)) preloadUrls.add(line.sprite);
    (line.actors || []).forEach((a) => {
      if (a?.src && !isGifUrl(a.src)) preloadUrls.add(a.src);
    });
  });
  preloadUrls.forEach((url) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
    preloadCache.push(img);
  });

  if (worldTag && story.world) worldTag.textContent = story.world;
  if (routeTitle && story.title) routeTitle.textContent = story.title;

  const GLITCH_CHARS = '░▒▓█▄▀■□◆◇◈✦✧✖̷̸̵';
  let glitchTimer = null;

  function stopGlitchCycle() {
    if (glitchTimer) {
      clearInterval(glitchTimer);
      glitchTimer = null;
    }
  }

  function startGlitchCycle() {
    stopGlitchCycle();
    const targets = textEl?.querySelectorAll('.vn-glitch[data-glitch-len]');
    if (!targets?.length) return;

    const tick = () => {
      targets.forEach((el) => {
        const len = Number(el.dataset.glitchLen) || 4;
        let out = '';
        for (let i = 0; i < len; i += 1) {
          out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        }
        el.textContent = out;
      });
    };

    tick();
    glitchTimer = setInterval(tick, 95);
  }

  function formatVnText(str) {
    const escaped = escapeHtml(str || '');
    return escaped.replace(/\*([^*]+)\*/g, (_, inner) => {
      const len = Math.max(1, inner.replace(/&[#a-z0-9]+;/gi, 'x').length);
      return `<span class="vn-glitch" data-glitch-len="${len}">${inner}</span>`;
    });
  }

  function syncActors(actors = []) {
    if (!actorsEl) return;
    const activeIds = new Set(actors.map((a) => a.id));

    actorsEl.querySelectorAll('.vn-actor').forEach((el) => {
      if (!activeIds.has(el.dataset.actorId)) el.remove();
    });

    actors.forEach((a) => {
      const nextSize = a.size || 'md';
      const nextPos = a.pos || 'center';
      const nextVpos = a.vpos || '';
      const nextSrc = isGifUrl(a.src) ? `${a.src}${a.src.includes('?') ? '&' : '?'}play=${idx}` : a.src;
      let el = actorsEl.querySelector(`.vn-actor[data-actor-id="${a.id}"]`);
      const isNewOrSwapped = !el || el.dataset.baseSrc !== a.src || isGifUrl(a.src);
      const layoutChanged =
        !el ||
        el.dataset.currentSize !== nextSize ||
        el.dataset.currentPos !== nextPos ||
        (el.dataset.currentVpos || '') !== nextVpos;

      if (!el) {
        el = document.createElement('img');
        el.className = 'vn-actor';
        el.dataset.actorId = a.id;
        el.alt = '';
        actorsEl.appendChild(el);
      }

      if (isNewOrSwapped || layoutChanged) {
        el.src = nextSrc;
        el.dataset.baseSrc = a.src;
        el.dataset.currentSrc = a.src;
        el.dataset.currentSize = nextSize;
        el.dataset.currentPos = nextPos;
        el.dataset.currentVpos = nextVpos;
        el.className = `vn-actor pos-${nextPos} size-${nextSize}${nextVpos ? ` pos-${nextVpos}` : ''}`;
        if (a.width) el.style.width = a.width;
        else el.style.removeProperty('width');
        if (a.bottom) el.style.bottom = a.bottom;
        else el.style.removeProperty('bottom');

        if (isNewOrSwapped && a.anim) {
          void el.offsetWidth;
          el.classList.add(`anim-${a.anim}`);
        }
      }
    });
  }

  const baseTheme =
    story.theme ||
    String(story.world || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  if (bgEl && baseTheme) {
    bgEl.dataset.worldTheme = baseTheme;
  }

  let idx = 0;
  let finished = false;

  function renderLine() {
    const line = story.lines[idx];
    finished = false;
    choicesEl.hidden = true;
    choicesEl.innerHTML = '';

    setCelestial(sunEl, line.sun, 'is-rising');
    setCelestial(moonEl, line.moon, 'is-rising');

    const bgUrl = line.bg || null;
    const bgCss = line.bgStyle || (!bgUrl && !bgEl.style.backgroundImage ? story.bgStyle : null);

    if (bgEl) {
      bgEl.classList.remove('is-pan-slow', 'is-drift-dark', 'is-pulse-light');
      if (line.bgClass) bgEl.classList.add(line.bgClass);

      if (bgUrl) {
        const finalBgUrl = isGifUrl(bgUrl)
          ? `${bgUrl}${bgUrl.includes('?') ? '&' : '?'}play=${idx}`
          : bgUrl;
        bgEl.style.background = '';
        bgEl.style.backgroundImage = `url("${finalBgUrl}")`;
      } else if (bgCss) {
        bgEl.style.backgroundImage = '';
        bgEl.style.background = bgCss;
      }

      const activeTheme = line.boxTheme || baseTheme;
      if (activeTheme) bgEl.dataset.worldTheme = activeTheme;
      else delete bgEl.dataset.worldTheme;
    }

    if (spriteEl) {
      if (line.sprite) {
        const finalSpriteUrl = isGifUrl(line.sprite)
          ? `${line.sprite}${line.sprite.includes('?') ? '&' : '?'}play=${idx}`
          : line.sprite;
        spriteEl.hidden = false;
        spriteEl.src = finalSpriteUrl;
      } else {
        spriteEl.hidden = true;
        spriteEl.removeAttribute('src');
      }
    }

    syncActors(line.actors || []);

    speakerEl.textContent = line.speaker || '';
    textEl.classList.toggle('is-glitch-line', Boolean(line.glitchLine));
    textEl.innerHTML = formatVnText(line.text || '');
    startGlitchCycle();
    if (line.sfx) playSfx(line.sfx);
  }

function showChoices() {
    stopGlitchCycle();
    finished = true;
    choicesEl.hidden = false;

    const isChapterEnd = Boolean(story.chapterEnd);
    choicesEl.classList.toggle('is-chapter-end', isChapterEnd);

    const titleHtml = isChapterEnd
      ? `<div class="vn-chapter-end-title">${escapeHtml(story.chapterEnd)}</div>`
      : '';

    const buttonsHtml = (story.choices || []).map((c, i) => (
      `<button class="filter-pill" type="button" data-choice="${i}">${escapeHtml(c.label)}</button>`
    )).join('');

    choicesEl.innerHTML = titleHtml + buttonsHtml;

    choicesEl.querySelectorAll('button[data-choice]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const choice = story.choices[Number(btn.dataset.choice)];
        if (!choice) return;
        if (choice.nextStory) {
          const url = new URL(window.location.href);
          url.searchParams.set('story', choice.nextStory);
          window.location.href = url.toString();
          return;
        }
        if (choice.sfx) playSfx(choice.sfx);
        speakerEl.textContent = story.speaker || 'Konstantinos';
        textEl.textContent = choice.reply;
        choicesEl.classList.remove('is-chapter-end');
        choicesEl.hidden = true;
      });
    });
  }

  function advance() {
    if (finished) return;
    if (idx + 1 < story.lines.length) {
      idx += 1;
      renderLine();
    } else {
      showChoices();
    }
  }

  boxEl?.addEventListener('click', advance);
  boxEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      advance();
    }
  });
  restartBtn?.addEventListener('click', () => {
    stopGlitchCycle();
    idx = 0;
    if (actorsEl) actorsEl.innerHTML = '';
    [sunEl, moonEl].forEach((el) => {
      if (!el) return;
      delete el.dataset.currentSrc;
      el.classList.remove('is-rising');
    });
    renderLine();
  });

  renderLine();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}