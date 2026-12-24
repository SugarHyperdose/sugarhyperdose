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
      }, 420);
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
  const audio = document.getElementById('bgMusic');
  const discBtn = document.getElementById('discToggle');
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

  function setUI(isPlaying) {
    widget.classList.toggle('is-playing', isPlaying);
    discBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
    if (titleEl) titleEl.textContent = TRACKS[index].title;
    menu?.querySelectorAll('button[data-track]').forEach((b) => {
      b.classList.toggle('is-current', Number(b.dataset.track) === index);
    });
  }

  function loadTrack(i, { autoplay = false, seek = 0 } = {}) {
    index = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length;
    pendingSeek = seek;
    localStorage.setItem('shd_music_index', String(index));
    audio.src = TRACKS[index].src;
    audio.load();
    setUI(false);

    if (autoplay) {
      audio.play().then(() => setUI(true)).catch(() => {
        shouldPlay = false;
        localStorage.setItem('shd_music_playing', 'false');
        setUI(false);
      });
    }
  }

  // Build clickable track list inside #trackMenu
  if (menu) {
    menu.innerHTML = '';
    TRACKS.forEach((track, i) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.dataset.track = String(i);
      item.textContent = track.title;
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

  audio.addEventListener('ended', () => {
    loadTrack(index + 1, { autoplay: true, seek: 0 });
  });

  audio.addEventListener('error', () => {
    shouldPlay = false;
    localStorage.setItem('shd_music_playing', 'false');
    setUI(false);
    if (titleEl) titleEl.textContent = `missing: ${TRACKS[index].title}`;
  });

 let isOpen = localStorage.getItem('shd_music_open') === 'true';
  widget.classList.toggle('is-open', isOpen);

  discBtn.addEventListener('click', () => {
    const opening = !widget.classList.contains('is-open');
    widget.classList.toggle('is-open', opening);
    localStorage.setItem('shd_music_open', String(opening));

    if (opening && audio.paused) {
      if (!audio.getAttribute('src')) {
        loadTrack(index, { autoplay: true, seek: pendingSeek });
        return;
      }
      audio.play().then(() => {
        shouldPlay = true;
        localStorage.setItem('shd_music_playing', 'true');
        setUI(true);
      }).catch(() => setUI(false));
    }
  });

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
    bodyEl.innerHTML = '<h4>no logs yet</h4><p>post an entry in admin.html.</p>';
    return;
  }

  const latest = entries[0];
  if (dateEl) {
    dateEl.textContent = latest.date || 'recent';
    if (latest.isoDate) dateEl.setAttribute('datetime', latest.isoDate);
  }

  const recentThree = entries.slice(0, 3);
  bodyEl.innerHTML = `
    <h4>${escapeHtml(latest.title)}</h4>
    ${latest.note ? `<p>${escapeHtml(latest.note)}</p>` : ''}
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