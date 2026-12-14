const sections = document.querySelectorAll('.page-section');
const navLinks = document.querySelectorAll('nav a[data-tab]');
const scrollArea = document.getElementById('scroll-area');
const tabOrder = ['home', 'shop', 'art', 'diary'];

const showAndClownQuotes = [
    { text: "“Here, have guns. I don't care anymore.”", cite: "— Caine (TADC)" },
    { text: "“Kris Get The Banana.”", cite: "— Queen (DR)" },
    { text: "“WHO KEEPS SPINNING THE WORLD AROUND?”", cite: "— Jevil (DR)" },
    { text: "“Aw yeeeah! My dad's a CASTLE now!”", cite: "— Bowser Jr. (SMWonder)" }
];

const quoteTextEl = document.getElementById('show-clown-quote-text');
const quoteCiteEl = document.getElementById('show-clown-quote-cite');
const quotePrevBtn = document.getElementById('quote-prev');
const quoteNextBtn = document.getElementById('quote-next');
let quoteIndex = 0;

function renderShowClownQuote(idx) {
    if (!showAndClownQuotes.length) return;
    quoteIndex = (idx + showAndClownQuotes.length) % showAndClownQuotes.length;
    const q = showAndClownQuotes[quoteIndex];
    if (quoteTextEl) quoteTextEl.textContent = q.text;
    if (quoteCiteEl) quoteCiteEl.textContent = q.cite;
}

if (quotePrevBtn) quotePrevBtn.addEventListener('click', () => renderShowClownQuote(quoteIndex - 1));
if (quoteNextBtn) quoteNextBtn.addEventListener('click', () => renderShowClownQuote(quoteIndex + 1));

let combo = 1;
let sugarLevel = 88;
let beatStep = 0;
const beatPips = document.querySelectorAll('#rhythm-beats .beat-pip');
const sugarPctEl = document.getElementById('sugar-pct');
const sugarFillEl = document.getElementById('sugar-fill');

function bumpCombo(amount = 1, sugarDelta = 4) {
    combo += amount;
    sugarLevel = Math.min(100, Math.max(15, sugarLevel + sugarDelta));
    if (sugarPctEl) sugarPctEl.textContent = `${sugarLevel}%`;
    if (sugarFillEl) sugarFillEl.style.width = `${sugarLevel}%`;
}

function hitBeatPad(idx) {
    beatPips.forEach((pip, i) => pip.classList.toggle('lit', i === idx));
    bumpCombo(1, 3);
}

if (beatPips.length) {
    setInterval(() => {
        beatPips.forEach((pip, idx) => pip.classList.toggle('lit', idx === beatStep));
        beatStep = (beatStep + 1) % beatPips.length;
    }, 520);
}

// ==================== RIGHT SIDEBAR LATEST CAROUSEL ====================
const recentSlides = document.querySelectorAll('[data-recent-slide]');
const recentPrevBtn = document.getElementById('recent-prev');
const recentNextBtn = document.getElementById('recent-next');
let recentIndex = 0;

function showRecentSlide(idx) {
    if (!recentSlides.length) return;
    recentIndex = (idx + recentSlides.length) % recentSlides.length;
    recentSlides.forEach((slide, i) => slide.classList.toggle('active', i === recentIndex));
}

if (recentPrevBtn) recentPrevBtn.addEventListener('click', () => showRecentSlide(recentIndex - 1));
if (recentNextBtn) recentNextBtn.addEventListener('click', () => showRecentSlide(recentIndex + 1));

// ==================== START SCREEN + BG TOGGLE ====================
const startScreen = document.getElementById('start-screen');
const pressStartBtn = document.getElementById('press-start-btn');
const sugarBoostBtn = document.getElementById('sugar-boost-btn');
const heroSugarImg = document.getElementById('hero-sugar-img');

if (pressStartBtn && startScreen) {
    pressStartBtn.addEventListener('click', () => {
        startScreen.classList.add('hidden-screen');
        bumpCombo(2, 8);
    });
}

if (sugarBoostBtn) sugarBoostBtn.addEventListener('click', () => bumpCombo(3, 10));
if (heroSugarImg) heroSugarImg.addEventListener('click', () => bumpCombo(1, 5));

// ==================== CAROUSEL & SECTION SWITCHING ====================
function showSection(id) {
    const targetId = id && document.getElementById(id) ? id : 'home';

    sections.forEach(sec => {
        sec.classList.toggle('active', sec.id === targetId);
    });

    if (targetId === 'home' && typeof typeRoomLine === 'function') {
        typeRoomLine(0);
    }

    bumpCombo(1, 2);
    if (scrollArea) scrollArea.scrollTop = 0;
}

// Bind nav links once so switching sections never stacks duplicate listeners
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const tab = link.dataset.tab || (link.getAttribute('href') || '').replace('#', '');
        if (!tab) return;
        e.preventDefault();
        window.location.hash = tab;
        showSection(tab);
    });
});

function stepCarousel(delta) {
    const currentHash = window.location.hash.replace('#', '');
    const currentTab = document.getElementById(currentHash) ? currentHash : 'home';
    const idx = tabOrder.indexOf(currentTab);
    const safeIdx = idx === -1 ? 0 : idx;
    const nextTab = tabOrder[(safeIdx + delta + tabOrder.length) % tabOrder.length];
    window.location.hash = nextTab;
    showSection(nextTab);
}

const carouselPrevBtn = document.getElementById('carousel-prev');
const carouselNextBtn = document.getElementById('carousel-next');
if (carouselPrevBtn) carouselPrevBtn.addEventListener('click', () => stepCarousel(-1));
if (carouselNextBtn) carouselNextBtn.addEventListener('click', () => stepCarousel(1));

window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    showSection(hash);
});

window.addEventListener('DOMContentLoaded', () => {
    const initialHash = window.location.hash.replace('#', '');
    showSection(initialHash);
});

// ==================== ART JSON + AUTO-FILENAME PARSER + LIGHTBOX ====================
const artGrid = document.getElementById('art-grid');
const lightbox = document.getElementById('art-lightbox');
const lbImg = document.getElementById('lb-img');
const lbTitle = document.getElementById('lb-title');
const lbDate = document.getElementById('lb-date');
const lbDesc = document.getElementById('lb-desc');
const lbMusic = document.getElementById('lb-music');
const lbKofi = document.getElementById('lb-kofi');

let artData = [];
let currentIndex = 0;

function parseFilename(filename) {
    const clean = String(filename || '').replace(/\.[^/.]+$/, '');
    const [rawDate, rawName] = clean.split('_');
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

    let formattedDate = '';
    if (rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        const [y, m, d] = rawDate.split('-');
        const monthIdx = parseInt(m, 10) - 1;
        if (months[monthIdx]) {
            formattedDate = `${months[monthIdx]} ${d}, ${y}`;
        }
    }

    let formattedTitle = (rawName || clean)
        .replace(/-(\d+)$/, ' #$1')
        .replace(/-/g, ' ');

    return { title: formattedTitle, date: formattedDate };
}

function updateNewestArtCard() {
    const newestArtImg = document.getElementById('newest-art-img');
    const newestArtTitle = document.getElementById('newest-art-title');
    if (!newestArtImg || !artData.length) return;

    const latest = artData[0];
    const parsed = parseFilename(latest.file);
    const title = latest.title || parsed.title;

    newestArtImg.src = `assets/images/art/${latest.file}`;
    newestArtImg.alt = title;
    if (newestArtTitle) newestArtTitle.textContent = title;
}

function openLightbox(index) {
    if (!artData.length || !lightbox) return;
    currentIndex = (index + artData.length) % artData.length;
    const item = artData[currentIndex];
    const parsed = parseFilename(item.file);

    if (lbImg) {
        lbImg.src = `assets/images/art/${item.file}`;
        lbImg.alt = item.title || parsed.title;
    }
    if (lbTitle) lbTitle.textContent = item.title || parsed.title;
    if (lbDate) lbDate.textContent = item.date || parsed.date;
    if (lbDesc) lbDesc.textContent = item.desc || '';
    if (lbMusic) lbMusic.textContent = item.music ? `♪ listening to: ${item.music}` : '';
    if (lbKofi) lbKofi.hidden = !item.kofi;

    lightbox.classList.add('open');
}

function renderArtGrid() {
    if (!artGrid) return;
    artGrid.innerHTML = '';
    updateNewestArtCard();

    artData.forEach((item, idx) => {
        const parsed = parseFilename(item.file);
        const title = item.title || parsed.title;

        const card = document.createElement('div');
        card.className = 'art-item';

        const img = document.createElement('img');
        img.src = `assets/images/art/${item.file}`;
        img.alt = title;

        const span = document.createElement('span');
        span.className = 'art-label';
        span.textContent = title;

        card.appendChild(img);
        card.appendChild(span);
        card.addEventListener('click', () => openLightbox(idx));
        artGrid.appendChild(card);
    });
}

const lbPrevBtn = document.getElementById('lb-prev');
const lbNextBtn = document.getElementById('lb-next');
const lbCloseBtn = document.getElementById('lb-close');

if (lbPrevBtn) lbPrevBtn.addEventListener('click', () => openLightbox(currentIndex - 1));
if (lbNextBtn) lbNextBtn.addEventListener('click', () => openLightbox(currentIndex + 1));
if (lbCloseBtn && lightbox) lbCloseBtn.addEventListener('click', () => lightbox.classList.remove('open'));

if (lightbox) {
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.classList.remove('open');
    });
}

function updateNewestShopCard(items) {
    const newestShopCard = document.querySelector('.newest-grid .box-blue');
    if (!newestShopCard || !Array.isArray(items) || !items.length) return;

    const latest = items[0];
    let imgEl = newestShopCard.querySelector('img');
    if (!imgEl) {
        imgEl = document.createElement('img');
        imgEl.style.cssText = 'width: 100%; object-fit: cover; border-radius: 12px; border: 2px solid #fff;';
        newestShopCard.appendChild(imgEl);
    }

    imgEl.src = latest.img || '';

    let titleEl = newestShopCard.querySelector('.card-title');
    if (!titleEl) {
        titleEl = document.createElement('div');
        titleEl.className = 'card-title';
        titleEl.style.cssText = 'margin-top: 4px;';
    }
}

// ==================== RAINBOW JUKEBOX PLAYER ====================
const tracks = [
    { title: "Attack of the Killer Queen", src: "assets/audio/music/Attack of the Killer Queen.mp3" },
    { title: "Circus", src: "assets/audio/music/Circus.mp3" },
    { title: "DOGWALK", src: "assets/audio/music/DOGWALK.mp3" },
    { title: "Evil Clown Music", src: "assets/audio/music/Evil Clown Music.mp3" },
    { title: "The Ringleader (Fizzarolli's Show)", src: "assets/audio/music/The Ringleader (Fizzarolli's Show).mp3" },
    { title: "glitter ✩‧₊˚", src: "assets/audio/music/glitter ✩‧₊˚.mp3" },
    { title: "Go Kitty Go !", src: "assets/audio/music/Go Kitty Go !.mp3" },
    { title: "INTERNET ANGEL", src: "assets/audio/music/INTERNET ANGEL.mp3" },
    { title: "JACKIE'S BOX", src: "assets/audio/music/JACKIE'S BOX.mp3" },
    { title: "jax toy but its an actual (clean) song", src: "assets/audio/music/jax toy but its an actual (clean) song.mp3" },
    { title: "Let's Go Gambling!", src: "assets/audio/music/Let's Go Gambling!.mp3" },
    { title: "Paparazzi Murder Party", src: "assets/audio/music/Paparazzi Murder Party.mp3" },
    { title: "Peanut or Done？", src: "assets/audio/music/Peanut or Done？.mp3" },
    { title: "Static ft. Hatsune Miku", src: "assets/audio/music/Static ft. Hatsune Miku.mp3" },
    { title: "Still My Call, Fools", src: "assets/audio/music/Still My Call, Fools.mp3" },
    { title: "you are an idiot!", src: "assets/audio/music/you are an idiot!.mp3" },
];

const audio = document.getElementById('mp-audio');
const playBtn = document.getElementById('mp-play');
const prevBtn = document.getElementById('mp-prev');
const nextBtn = document.getElementById('mp-next');
const titleEl = document.getElementById('mp-title');
const timeEl = document.getElementById('mp-time');
const seekEl = document.getElementById('mp-seek');
const drawerEl = document.getElementById('mp-drawer');
const tracklistEl = document.getElementById('mp-tracklist');

let trackIndex = 0;
let isSeeking = false;

function formatTrackLabel(track, index) {
    const cleanTitle = (track.title || '').replace(/^\d+\.\s*/, '');
    return `${index + 1}. ${cleanTitle}`;
}

function formatTime(sec) {
    if (!isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function renderTracklist() {
    if (!tracklistEl) return;
    tracklistEl.innerHTML = '';
    tracks.forEach((t, i) => {
        const li = document.createElement('li');
        li.className = i === trackIndex ? 'playing' : '';
        const label = formatTrackLabel(t, i);
        li.innerHTML = `<span>${i === trackIndex ? '▶ ' : ''}${label}</span>`;
        li.addEventListener('click', () => {
            loadTrack(i, true);
            if (drawerEl) drawerEl.classList.remove('open');
        });
        tracklistEl.appendChild(li);
    });
}

function loadTrack(index, autoplay = false) {
    if (!tracks.length || !audio) return;
    trackIndex = (index + tracks.length) % tracks.length;
    audio.src = tracks[trackIndex].src;
    if (titleEl) titleEl.textContent = formatTrackLabel(tracks[trackIndex], trackIndex);
    if (seekEl) seekEl.value = 0;
    if (timeEl) timeEl.textContent = '0:00 / 0:00';
    renderTracklist();

    if (autoplay) {
        audio.play().then(() => {
            if (playBtn) playBtn.textContent = '⏸';
        }).catch(() => {
            if (playBtn) playBtn.textContent = '▶';
        });
    }
}

if (playBtn && audio) {
    playBtn.addEventListener('click', () => {
        if (audio.paused) {
            audio.play();
            playBtn.textContent = '⏸';
        } else {
            audio.pause();
            playBtn.textContent = '▶';
        }
    });
}

if (prevBtn && audio) prevBtn.addEventListener('click', () => loadTrack(trackIndex - 1, !audio.paused));
if (nextBtn && audio) nextBtn.addEventListener('click', () => loadTrack(trackIndex + 1, !audio.paused));

if (audio) {
    audio.addEventListener('ended', () => loadTrack(trackIndex + 1, true));

    audio.addEventListener('timeupdate', () => {
        if (!isSeeking && audio.duration && seekEl) {
            seekEl.value = (audio.currentTime / audio.duration) * 100;
        }
        if (timeEl) timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    });

    audio.addEventListener('loadedmetadata', () => {
        if (timeEl) timeEl.textContent = `0:00 / ${formatTime(audio.duration)}`;
    });
}

if (seekEl && audio) {
    seekEl.addEventListener('input', () => { isSeeking = true; });
    seekEl.addEventListener('change', () => {
        if (audio.duration) {
            audio.currentTime = (seekEl.value / 100) * audio.duration;
        }
        isSeeking = false;
    });
}

loadTrack(0, false);

// ==================== DIARY JSON + TICKET STUB READER ====================
const diaryBoard = document.getElementById('diary-board');
const diaryModal = document.getElementById('diary-modal');
const dmTag = document.getElementById('dm-tag');
const dmDate = document.getElementById('dm-date');
const dmTitle = document.getElementById('dm-title');
const dmBody = document.getElementById('dm-body');
const dmCloseBtn = document.getElementById('dm-close');

const diaryTagLabels = {
    update: '★ UPDATE',
    ramble: '✎ RAMBLE',
    vent: '⚡ VENT',
    latenight: '☾ 3AM THOUGHTS'
};

function updateNewestDiaryCard(entries) {
    const newestDiaryTitle = document.getElementById('newest-diary-title');
    const newestDiaryDesc = document.getElementById('newest-diary-desc');
    if (!newestDiaryTitle || !newestDiaryDesc || !entries.length) return;

    const latest = entries[0];
    const firstPara = Array.isArray(latest.body) ? (latest.body[0] || '') : (latest.body || '');
    const previewText = latest.preview || (firstPara.length > 70 ? firstPara.slice(0, 70).trim() + '...' : firstPara);

    newestDiaryTitle.textContent = latest.title || '';
    newestDiaryDesc.textContent = previewText;
}

function openDiaryModal(entry) {
    if (!diaryModal) return;
    const type = entry.type || 'ramble';
    if (dmTag) dmTag.textContent = entry.tag || diaryTagLabels[type] || '★ ENTRY';
    if (dmDate) dmDate.textContent = entry.date || '';
    if (dmTitle) dmTitle.textContent = entry.title || '';

    if (dmBody) {
        dmBody.innerHTML = '';
        const paragraphs = Array.isArray(entry.body) ? entry.body : [entry.body || ''];
        paragraphs.forEach(text => {
            const p = document.createElement('p');
            p.textContent = text;
            dmBody.appendChild(p);
        });
    }

    diaryModal.classList.add('open');
}

function renderDiaryBoard(entries) {
    if (!diaryBoard) return;
    diaryBoard.innerHTML = '';
    updateNewestDiaryCard(entries);

    entries.forEach((entry, idx) => {
        const type = entry.type || 'ramble';
        const tagText = entry.tag || diaryTagLabels[type] || '★ ENTRY';
        const numText = entry.num || `NO. ${String(entries.length - idx).padStart(3, '0')}`;

        const firstPara = Array.isArray(entry.body) ? (entry.body[0] || '') : (entry.body || '');
        const previewText = entry.preview || (firstPara.length > 85 ? firstPara.slice(0, 85).trim() + '...' : firstPara);

        const stub = document.createElement('article');
        stub.className = 'diary-stub';
        stub.dataset.type = type;

        stub.innerHTML = `
          <div class="stub-top">
            <span class="stub-tag">${tagText}</span>
            <span class="stub-num">${numText}</span>
          </div>
          <div class="stub-title">${entry.title || ''}</div>
          <div class="stub-date">${entry.date || ''}</div>
          <p class="stub-preview">${previewText}</p>
          <div class="stub-footer">
            <span>ADMIT ONE</span>
            <span class="stub-open">READ →</span>
          </div>
        `;

        stub.addEventListener('click', () => openDiaryModal(entry));
        diaryBoard.appendChild(stub);
    });
}

if (dmCloseBtn && diaryModal) {
    dmCloseBtn.addEventListener('click', () => {
        diaryModal.classList.remove('open');
    });
}

if (diaryModal) {
    diaryModal.addEventListener('click', (e) => {
        if (e.target === diaryModal) diaryModal.classList.remove('open');
    });
}

// ==================== GLOBAL KEYBOARD NAVIGATION ====================
window.addEventListener('keydown', (e) => {
    const lbOpen = lightbox && lightbox.classList.contains('open');
    const dmOpen = diaryModal && diaryModal.classList.contains('open');

    if (lbOpen) {
        if (e.key === 'Escape') lightbox.classList.remove('open');
        if (e.key === 'ArrowLeft') openLightbox(currentIndex - 1);
        if (e.key === 'ArrowRight') openLightbox(currentIndex + 1);
        return;
    }

    if (dmOpen) {
        if (e.key === 'Escape') diaryModal.classList.remove('open');
        return;
    }

    if (e.key === 'ArrowLeft') stepCarousel(-1);
    if (e.key === 'ArrowRight') stepCarousel(1);
});

// ==================== SHOP JSON + CATEGORY TABS ====================
const shopGrid = document.getElementById('shop-grid');
const shopCatButtons = document.querySelectorAll('.shop-cat-btn');

let shopData = [];
let activeShopCategory = 'all';

function renderShopGrid() {
    if (!shopGrid) return;
    shopGrid.innerHTML = '';

    const filtered = activeShopCategory === 'all'
        ? shopData
        : shopData.filter(item => item.category === activeShopCategory);

    if (!filtered.length) {
        shopGrid.innerHTML = `<p class="shop-empty">nothing in this bin yet. Check back soon! ★</p>`;
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement('article');
        card.className = 'shop-card';

        const tableCode = (item.table || '').trim().toUpperCase();
        const badgeHtml = tableCode
            ? `<span class="shop-table-badge" title="Artist Alley Table ${tableCode}">${tableCode}</span>`
            : '';

        card.innerHTML = `
          <div class="shop-img-wrap">
            ${badgeHtml}
            <img class="shop-img" src="${item.img}" alt="${item.name}">
          </div>
          <div class="shop-title">${item.name}</div>
          <div class="shop-price">${item.price || ''}</div>
          ${item.desc ? `<p class="shop-desc">${item.desc}</p>` : ''}
          <a class="shop-btn" href="${item.url || 'https://ko-fi.com/sugarhyperdose/shop'}" target="_blank" rel="noopener noreferrer">GET IT →</a>
        `;

        shopGrid.appendChild(card);
    });
}

shopCatButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        activeShopCategory = btn.dataset.category;
        shopCatButtons.forEach(b => b.classList.toggle('active', b === btn));
        renderShopGrid();
    });
});

const cacheBust = `?t=${Date.now()}`;

fetch(`art.json${cacheBust}`)
    .then(res => res.json())
    .then(data => {
        artData = Array.isArray(data) ? data : [];
        updateNewestArtCard();
        renderArtGrid();
    })
    .catch(err => console.error('Failed to load art.json:', err));

fetch(`diary.json${cacheBust}`)
    .then(res => res.json())
    .then(data => {
        const entries = Array.isArray(data) ? data : [];
        updateNewestDiaryCard(entries);
        renderDiaryBoard(entries);
    })
    .catch(err => console.error('Failed to load diary.json:', err));

fetch(`shop.json${cacheBust}`)
    .then(res => (res.ok ? res.json() : []))
    .then(data => {
        shopData = Array.isArray(data) ? data : [];
        updateNewestShopCard(shopData);
        renderShopGrid();
    })
    .catch(err => {
        console.error('Failed to load shop.json:', err);
        renderShopGrid();
    });

    // ==================== PLAIN MONITOR CLICK-TO-ZOOM ====================
const monitorHotspot = document.getElementById('monitor-hotspot');
const monitorBackdrop = document.getElementById('monitor-backdrop');
const monitorCloseBtn = document.getElementById('monitor-close-btn');

function openMonitorView() {
  if (!monitorHotspot) return;
  monitorHotspot.classList.add('zoomed');
  if (monitorBackdrop) monitorBackdrop.classList.add('open');
}

function closeMonitorView() {
  if (!monitorHotspot) return;
  monitorHotspot.classList.remove('zoomed');
  if (monitorBackdrop) monitorBackdrop.classList.remove('open');
}

if (monitorHotspot) {
  monitorHotspot.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!monitorHotspot.classList.contains('zoomed')) {
      openMonitorView();
    }
  });

  monitorHotspot.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !monitorHotspot.classList.contains('zoomed')) {
      e.preventDefault();
      openMonitorView();
    }
  });
}

if (monitorCloseBtn) {
  monitorCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMonitorView();
  });
}

if (monitorBackdrop) {
  monitorBackdrop.addEventListener('click', closeMonitorView);
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && monitorHotspot && monitorHotspot.classList.contains('zoomed')) {
    closeMonitorView();
  }
});
// ==================== RPG ROOM DIALOG (DAYTIME VN + NIGHTTIME) ====================
const roomDialogBox = document.getElementById('room-dialog');
const roomDialogText = document.getElementById('room-dialog-text');
const surprisedSpriteEl = document.getElementById('sugar-surprised-sprite');

const DAYTIME_IDLE_LINES = [
  "Sugar is locked in on the computer right now...",
  "Click the monitor if you wanna get up close and snoop around!",
  "Feel free to snoop around the room or click a toy block on the left! ★"
];

const VN_SPRITES = {
  surprised: '/assets/images/art/sugar-surprised.png',
  worried: '/assets/images/art/sugar-worried.png',
  contemplative: '/assets/images/art/sugar-contemplative.png',
  excited: '/assets/images/art/sugar-excited.gif'
};

Object.values(VN_SPRITES).forEach((src) => {
  const preloader = new Image();
  preloader.src = src;
});

const SUGAR_VN_STEPS = [
  { text: "?! ...oh! shit!!", sprite: null },
  { text: "Hi! Oh my gosh, this place isn't done yet and I don't even have my makeup or my nails on...", sprite: 'surprised' },
  { text: "I'm so sorry, I'm currently working on getting this place fixed up as fast as possible! I didn't think I'd have any visitors for a while.", sprite: 'worried' },
  { text: "Well, since you're already here...", sprite: 'contemplative' },
  { text: "Welcome to ★ SugarHyperdose! ★", sprite: 'excited' },
  { text: "Ummm, there isn't much here right now... I'm, uh, drafting up the gallery and shop...", sprite: 'contemplative' },
  { text: "But since my final exams recently finished, I am hauling ass to work on some personal projects. Like this website!", sprite: 'contemplative' },
  { text: "Later on, there should be way more stuff, like my art, a little shop, some of my favorite music...", sprite: 'contemplative' },
  { text: "Maybe... Give or take... Within the month?", sprite: 'worried' },
  { text: "Coding takes some time.", sprite: 'worried' },
  { text: "But feel free to bookmark my page on Neocities to keep up with all the new stuff coming in!", sprite: 'excited' },
  { text: "See ya later!", sprite: 'contemplative' }
];

const NIGHTTIME_ROOM_LINES = [
  "Sugar doesn't seem to be here right now...",
  "They're most likely sleeping. Couldn't imagine them going outside!",
  "Feel free to snoop around the room or click a toy block on the left! ★"
];

let vnPlaying = false;
let vnHasPlayedThisVisit = false;
let vnLineIdx = 0;
let idleLineIdx = 0;
let typeTimer = null;
let isTyping = false;

function applyVnSprite(spriteKey) {
  const showSprite = Boolean(vnPlaying && !isNightTime() && spriteKey && VN_SPRITES[spriteKey]);
  document.body.classList.toggle('vn-surprised', showSprite);
  if (surprisedSpriteEl && showSprite) {
    surprisedSpriteEl.src = VN_SPRITES[spriteKey];
  }
}

function setVnMode(active) {
  vnPlaying = Boolean(active && !isNightTime());
  document.body.classList.toggle('vn-active', vnPlaying);
  if (!vnPlaying) {
    document.body.classList.remove('vn-surprised');
  }
}

function typeText(text, onDone) {
  if (!roomDialogText) return;
  clearInterval(typeTimer);

  let charIdx = 0;
  isTyping = true;
  roomDialogText.textContent = '';

  typeTimer = setInterval(() => {
    charIdx++;
    roomDialogText.textContent = text.slice(0, charIdx);
    if (charIdx >= text.length) {
      clearInterval(typeTimer);
      isTyping = false;
      if (typeof onDone === 'function') onDone();
    }
  }, 28);
}

function renderVnStep(stepIdx) {
  const step = SUGAR_VN_STEPS[stepIdx];
  if (!step) return;
  applyVnSprite(step.sprite);
  typeText(step.text);
}

function startDaytimeVn() {
  vnHasPlayedThisVisit = true;
  vnLineIdx = 0;
  setVnMode(true);
  renderVnStep(vnLineIdx);
}

function showIdleLine(index = 0) {
  setVnMode(false);
  const lines = isNightTime() ? NIGHTTIME_ROOM_LINES : DAYTIME_IDLE_LINES;
  idleLineIdx = ((index % lines.length) + lines.length) % lines.length;
  typeText(lines[idleLineIdx]);
}

if (roomDialogBox) {
  const handleDialogAdvance = () => {
    const night = isNightTime();

    if (isTyping) {
      clearInterval(typeTimer);
      if (vnPlaying && !night) {
        roomDialogText.textContent = SUGAR_VN_STEPS[vnLineIdx]?.text || '';
      } else {
        const lines = night ? NIGHTTIME_ROOM_LINES : DAYTIME_IDLE_LINES;
        roomDialogText.textContent = lines[idleLineIdx] || '';
      }
      isTyping = false;
      return;
    }

    if (!night && vnPlaying) {
      vnLineIdx++;
      if (vnLineIdx < SUGAR_VN_STEPS.length) {
        renderVnStep(vnLineIdx);
      } else {
        showIdleLine(0);
      }
      bumpCombo(1, 2);
      return;
    }

    if (!night && !vnHasPlayedThisVisit) {
      startDaytimeVn();
      bumpCombo(1, 3);
      return;
    }

    showIdleLine(idleLineIdx + 1);
    bumpCombo(1, 2);
  };

  roomDialogBox.addEventListener('click', handleDialogAdvance);
  roomDialogBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleDialogAdvance();
    }
  });
}

// ==================== DAY / NIGHT ROOM BACKGROUND ====================
const roomBgImg = document.getElementById('room-bg');

const DAY_BG = '/assets/images/art/bg.png';
const NIGHT_BG = '/assets/images/art/bg-night.png';

let lastNightState = null;

function isNightTime(date = new Date()) {
  const hour = date.getHours();
  return hour >= 19 || hour < 9;
}

function applyTimeOfDayBg() {
  const night = isNightTime();
  const modeChanged = lastNightState !== null && lastNightState !== night;
  lastNightState = night;

  document.body.classList.toggle('is-night', night);
  if (night) {
    setVnMode(false);
    vnHasPlayedThisVisit = false;
  }

  if (roomBgImg) {
    const nextSrc = night ? NIGHT_BG : DAY_BG;
    if (!roomBgImg.getAttribute('src')?.endsWith(nextSrc)) {
      roomBgImg.setAttribute('src', nextSrc);
    }
  }

  const isHomeActive = document.getElementById('home')?.classList.contains('active');
  if ((modeChanged || !roomDialogText?.textContent) && isHomeActive) {
    showIdleLine(0);
  }
}

applyTimeOfDayBg();
setInterval(applyTimeOfDayBg, 60 * 1000);