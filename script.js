const sections = document.querySelectorAll('.page-section');
const navLinks = document.querySelectorAll('nav a[data-tab]');
const scrollArea = document.getElementById('scroll-area');
const tabOrder = ['home', 'shop', 'art', 'diary'];

function triggerCombo(amount, sugarDelta) {
    if (typeof bumpCombo === 'function') {
        bumpCombo(amount, sugarDelta);
    }
}

function showSection(id) {
    const targetId = id && document.getElementById(id) ? id : 'home';

    sections.forEach(sec => {
        sec.classList.toggle('active', sec.id === targetId);
    });

    document.body.classList.toggle('art-mode', targetId === 'art');

    if (targetId === 'home' && typeof typeRoomLine === 'function') {
        typeRoomLine(0);
    }

    triggerCombo(1, 2);
    if (scrollArea) scrollArea.scrollTop = 0;
}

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

window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    showSection(hash);
});

window.addEventListener('DOMContentLoaded', () => {
    const initialHash = window.location.hash.replace('#', '');
    showSection(initialHash);
});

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

const tracks = [
    {
        title: "Attack of the Killer Queen",
        artist: "Toby Fox",
        cover: "/assets/images/not-mine/dr.jpg",
        cardBg: "cyan",
        supportUrl: "https://tobyfox.bandcamp.com/",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Attack of the Killer Queen.mp3"
    },
    {
        title: "Circus",
        artist: "Britney Spears",
        cover: "/assets/images/not-mine/bs.png",
        cardBg: "red",
        supportUrl: "https://www.instagram.com/britneyspears/?hl=en",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Circus.mp3"
    },
    {
        title: "DOGWALK",
        artist: "Creep-P",
        cover: "/assets/images/not-mine/dogwalk.jpg",
        cardBg: "hotpink",
        supportUrl: "https://soundcloud.com/itscreepp",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/DOGWALK.mp3"
    },
    {
        title: "Evil Clown Music",
        artist: "Boogerman The Sequel",
        cover: "/assets/images/not-mine/ecmbts.jpg",
        cardBg: "red",
        supportUrl: "https://soundcloud.com/boogerman-sequel",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Evil Clown Music.mp3"
    },
    {
        title: "Go Kitty Go !",
        artist: "Jai Castellanos",
        cover: "/assets/images/not-mine/meow.jpg",
        cardBg: "lemonchiffon",
        supportUrl: "https://bolascriollas.bandcamp.com/",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Go Kitty Go !.mp3"
    },
    {
        title: "INTERNET ANGEL",
        artist: "Aiobahn",
        cover: "/assets/images/not-mine/ia.jpg",
        supportUrl: "https://www.aiobahn.net/",
        cardBg: "hotpink",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/INTERNET ANGEL.mp3"
    },
    {
        title: "JACKIE'S BOX",
        artist: "Aiobahn",
        cover: "/assets/images/not-mine/jb.jpg",
        supportUrl: "https://www.youtube.com/@XTRATUNAMUSIC",
        cardBg: "red",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/JACKIE'S BOX.mp3"
    },
    {
        title: "Jax Toy",
        artist: "Jakeneutron, Michael Kovach, and Amanda Hufford",
        cover: "/assets/images/not-mine/jt.jpg",
        supportUrl: "https://teamneutron.com/",
        cardBg: "mediumorchid",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/jax toy but its an actual (clean) song.mp3"
    },
    {
        title: "Let's Go Gambling!",
        artist: "FEM&M",
        cover: "/assets/images/not-mine/lgg.jpg",
        supportUrl: "https://linktr.ee/FEMNM",
        cardBg: "gold",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Let's Go Gambling!.mp3"
    },
    {
        title: "Peanut or Done？",
        artist: "Kubz Scouts",
        cover: "/assets/images/not-mine/pod.jpg",
        cardBg: "black",
        cardInk: "white",
        supportUrl: "https://www.youtube.com/@thekubzscouts",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Peanut or Done？.mp3"
    },
    {
        title: "Static ft. Hatsune Miku",
        artist: "FLAVOR FOLEY",
        cover: "/assets/images/not-mine/static.jpg",
        cardBg: "red",
        supportUrl: "https://flavorfoley.com/",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Static ft. Hatsune Miku.mp3"
    },
    {
        title: "Still My Call, Fools",
        artist: "vasalto",
        cover: "/assets/images/not-mine/smcf.jpg",
        cardBg: "gold",
        supportUrl: "https://www.youtube.com/@vasalto",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/Still My Call, Fools.mp3"
    },
    {
        title: "The Ringleader (Fizzarolli's Show)",
        artist: "Adelaide Smyth, CaptainDoofkin, and PARANOiD DJ",
        cover: "/assets/images/not-mine/trfs.jpg",
        cardBg: "lime",
        supportUrl: "https://www.youtube.com/@PARANOiDDJ1",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/The Ringleader (Fizzarolli's Show).mp3"
    },
    {
        title: "THE WORLD REVOLVING",
        artist: "Toby Fox",
        cover: "/assets/images/not-mine/drc1.jpg",
        cardBg: "mediumorchid",
        supportUrl: "https://tobyfox.bandcamp.com/",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/THE WORLD REVOLVING.mp3"
    },
    {
        title: "you are an idiot!",
        artist: "oniku1234",
        cover: "/assets/images/not-mine/yaai.jpg",
        supportUrl: "https://www.youtube.com/@oniku1234/videos",
        supportLabel: "support the artist ↗",
        src: "assets/audio/music/you are an idiot!.mp3"
    }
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

const monitorHotspot = document.getElementById('monitor-hotspot');
const monitorBackdrop = document.getElementById('monitor-backdrop');
const monitorCloseBtn = document.getElementById('monitor-close-btn');

const monitorBootImg = document.querySelector('.monitor-loading-gif');
let monitorBootTimer = null;

function openMonitorView() {
    if (!monitorHotspot) return;
    clearTimeout(monitorBootTimer);

    if (monitorBootImg) {
        const gifSrc = monitorBootImg.getAttribute('src');
        monitorBootImg.setAttribute('src', '');
        monitorBootImg.setAttribute('src', gifSrc);
    }

    monitorHotspot.classList.remove('is-booted');
    monitorHotspot.classList.add('zoomed');
    if (monitorBackdrop) monitorBackdrop.classList.add('open');

    // Change 1400 (ms) to match your loading GIF's length
    monitorBootTimer = setTimeout(() => {
        monitorHotspot.classList.add('is-booted');
    }, 1400);
}

function closeMonitorView() {
    if (!monitorHotspot) return;
    clearTimeout(monitorBootTimer);
    monitorHotspot.classList.remove('zoomed', 'is-booted');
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

const desktopGrid = document.getElementById('monitor-desktop-grid');

if (desktopGrid) {
    desktopGrid.addEventListener('click', (e) => {
        const iconBtn = e.target.closest('.desktop-icon');
        if (!iconBtn) return;

        e.stopPropagation();
        const app = iconBtn.dataset.app;

        if (app === 'art') {
            closeMonitorView();
            window.location.hash = 'art';
            showSection('art');
        } else if (app === 'settings') {
            // TODO: hook up settings window later
            return;
        }
    });
}

if (desktopGrid) {
    desktopGrid.addEventListener('click', (e) => {
        const iconBtn = e.target.closest('.desktop-icon');
        if (!iconBtn) return;

        e.stopPropagation();
        const app = iconBtn.dataset.app;

        if (app === 'art') {
            closeMonitorView();
            window.location.hash = 'art';
            showSection('art');
        } else if (app === 'music') {
            openMoosicWindow();
        } else if (app === 'settings') {
            return;
        }
    });
}

const roomDialogBox = document.getElementById('room-dialog');
const roomDialogText = document.getElementById('room-dialog-text');
const surprisedSpriteEl = document.getElementById('sugar-surprised-sprite');

const DAYTIME_IDLE_LINES = [
    "Sugar is locked in on the computer right now...",
    "Click the monitor if you wanna get up close and snoop around!",
    "Feel free to snoop around the room or click a toy block on the left! ★"
];

const VN_SPRITES = {
    happy: '/assets/images/art/2026-12-14_sugar-happy.png',
    surprised: '/assets/images/art/2026-12-13_sugar-surprised.png',
    worried: '/assets/images/art/2026-12-13_sugar-worried.png',
    contemplative: '/assets/images/art/2026-12-13_sugar-contemplative.png',
    excited: '/assets/images/art/2026-12-13_sugar-excited.gif'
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
    { text: "Ummm, there isn't much here right now... I literally JUST uploaded the first draft of my art page...", sprite: 'contemplative' },
    { text: "Which you can look at by clicking the green toy block with the palette on it!", sprite: 'excited' },
    { text: "But later on, there should be way more stuff, like a little shop, some of my favorite music...", sprite: 'contemplative' },
    { text: "Maybe... Give or take... Within a month?", sprite: 'worried' },
    { text: "Coding takes some time.", sprite: 'worried' },
    { text: "But feel free to bookmark my page on Neocities to keep up with all the new stuff coming in!", sprite: 'excited' },
    { text: "See ya later!", sprite: 'happy' }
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
            triggerCombo(1, 2);
            return;
        }

        if (!night && !vnHasPlayedThisVisit) {
            startDaytimeVn();
            triggerCombo(1, 3);
            return;
        }

        showIdleLine(idleLineIdx + 1);
        triggerCombo(1, 2);
    };

    roomDialogBox.addEventListener('click', handleDialogAdvance);
    roomDialogBox.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleDialogAdvance();
        }
    });
}

const roomBgImg = document.getElementById('room-bg');

const DAY_BG = '/assets/images/art/2026-12-13_home-bg.png';
const NIGHT_BG = '/assets/images/art/2026-12-13_home-bg-night.png';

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

function getItemYear(item) {
    if (item && item.date) {
        const dateMatch = String(item.date).trim().match(/(\d{4})/);
        if (dateMatch) return dateMatch[1];
    }
    if (item && item.file) {
        const fileMatch = String(item.file).match(/(\d{4})[-_]/);
        if (fileMatch) return fileMatch[1];

        const compactMatch = String(item.file).match(/(20\d{2}|19\d{2})\d{4}/);
        if (compactMatch) return compactMatch[1];
    }
    return 'misc';
}

const BOOK_CONFIG = {
    red: { year: '2026', title: '2026 sketchbook', note: 'drawings & doodles from 2026!' },
    cyan: { year: '2025', title: '2025 sketchbook', note: 'drawings & doodles from 2025!' },
    purple: { year: 'misc', title: 'misc sketchbook', note: 'random extras & unsorted pieces!' },
    pink: { year: 'all', title: 'all art', note: 'everything in the archive!' }
};

let artByYear = {};

fetch(`art.json?t=${Date.now()}`)
    .then(res => (res.ok ? res.json() : []))
    .then(data => {
        artData = Array.isArray(data) ? data : [];
        artByYear = artData.reduce((groups, item) => {
            const yearKey = getItemYear(item);
            if (!groups[yearKey]) groups[yearKey] = [];
            groups[yearKey].push(item);
            return groups;
        }, {});
        updateNewestArtCard();
    })
    .catch(err => console.error('Failed to load art.json:', err));

const shelfStage = document.getElementById('shelf-stage');
const bookViewer = document.getElementById('book-viewer');
const bookViewerClose = document.getElementById('book-viewer-close');

const journalSpread = document.getElementById('journal-spread');
const journalArtImg = document.getElementById('journal-art-img');
const journalEntryTitle = document.getElementById('journal-entry-title');
const journalEntryDate = document.getElementById('journal-entry-date');
const journalEntryDesc = document.getElementById('journal-entry-desc');
const journalEntryMusic = document.getElementById('journal-entry-music');
const journalEntryKofi = document.getElementById('journal-entry-kofi');
const journalPrevBtn = document.getElementById('journal-prev');
const journalNextBtn = document.getElementById('journal-next');
const journalCounter = document.getElementById('journal-counter');

let activeBookPages = [];
let activePageIndex = 0;
let pickedUpBookBtn = null;
let turnTimeout = null;

function applyJournalContent(index) {
    if (!journalSpread) return;

    if (!activeBookPages.length) {
        journalSpread.classList.remove('is-flipped');
        if (journalArtImg) {
            journalArtImg.removeAttribute('src');
            journalArtImg.style.display = 'none';
        }
        if (journalEntryTitle) journalEntryTitle.textContent = 'empty sketchbook!';
        if (journalEntryDate) journalEntryDate.textContent = '';
        if (journalEntryDesc) journalEntryDesc.textContent = 'no pages added to this book yet.';
        if (journalEntryMusic) journalEntryMusic.textContent = '';
        if (journalEntryKofi) journalEntryKofi.textContent = '';
        if (journalCounter) journalCounter.textContent = '0 / 0';
        if (journalPrevBtn) journalPrevBtn.disabled = true;
        if (journalNextBtn) journalNextBtn.disabled = true;
        return;
    }

    activePageIndex = Math.max(0, Math.min(index, activeBookPages.length - 1));
    const piece = activeBookPages[activePageIndex];
    const parsed = parseFilename(piece.file);
    const title = piece.title || parsed.title || 'untitled';
    const dateText = piece.date || parsed.date || '';

    journalSpread.classList.toggle('is-flipped', activePageIndex % 2 === 1);

    if (journalArtImg) {
        journalArtImg.style.display = 'block';
        journalArtImg.src = `/assets/images/art/${piece.file}`;
        journalArtImg.alt = title;
    }
    if (journalEntryTitle) journalEntryTitle.textContent = title;
    if (journalEntryDate) journalEntryDate.textContent = dateText;
    if (journalEntryDesc) {
        journalEntryDesc.textContent = piece.desc || 'no notes written for this one!';
    }
    if (journalEntryMusic) {
        journalEntryMusic.textContent = piece.music ? `♪ listening to: ${piece.music}` : '';
    }
    if (journalEntryKofi) {
        journalEntryKofi.textContent = piece.kofi ? '★ Full art available on ko-fi!' : '';
    }

    if (journalCounter) {
        journalCounter.textContent = `${activePageIndex + 1} / ${activeBookPages.length}`;
    }
    if (journalPrevBtn) journalPrevBtn.disabled = activePageIndex === 0;
    if (journalNextBtn) journalNextBtn.disabled = activePageIndex >= activeBookPages.length - 1;
}

function renderJournalPage(index, direction = 0) {
    if (!journalSpread || direction === 0) {
        applyJournalContent(index);
        return;
    }

    clearTimeout(turnTimeout);
    const turnClass = direction > 0 ? 'is-turning-next' : 'is-turning-prev';
    journalSpread.classList.remove('is-turning-next', 'is-turning-prev');
    journalSpread.classList.add(turnClass);

    turnTimeout = setTimeout(() => {
        applyJournalContent(index);
        journalSpread.classList.remove(turnClass);
    }, 130);
}

function openBookFromShelf(bookBtn) {
    if (!bookBtn || !bookViewer) return;
    const key = bookBtn.dataset.book;
    const config = BOOK_CONFIG[key];
    if (!config) return;

    if (pickedUpBookBtn && pickedUpBookBtn !== bookBtn) {
        pickedUpBookBtn.classList.remove('is-picked-up');
    }
    pickedUpBookBtn = bookBtn;
    pickedUpBookBtn.classList.add('is-picked-up');

    activeBookPages = config.year === 'all'
        ? artData
        : (artByYear[config.year] || []);

    bookViewer.dataset.theme = key;

    applyJournalContent(0);
    bookViewer.hidden = false;
    requestAnimationFrame(() => {
        bookViewer.classList.add('is-open');
    });
}

function closeBookToShelf() {
    if (!bookViewer) return;
    bookViewer.classList.remove('is-open');
    if (pickedUpBookBtn) {
        pickedUpBookBtn.classList.remove('is-picked-up');
        pickedUpBookBtn = null;
    }
    setTimeout(() => {
        if (!bookViewer.classList.contains('is-open')) {
            bookViewer.hidden = true;
        }
    }, 220);
}

shelfStage?.addEventListener('click', (event) => {
    const bookBtn = event.target.closest('.shelf-book');
    if (!bookBtn) return;
    openBookFromShelf(bookBtn);
});

journalPrevBtn?.addEventListener('click', () => {
    renderJournalPage(activePageIndex - 1, -1);
});

journalNextBtn?.addEventListener('click', () => {
    renderJournalPage(activePageIndex + 1, 1);
});

bookViewerClose?.addEventListener('click', closeBookToShelf);

window.addEventListener('keydown', (e) => {
    if (!bookViewer || bookViewer.hidden) return;
    if (e.key === 'Escape') {
        closeBookToShelf();
    } else if (e.key === 'ArrowLeft' && activePageIndex > 0) {
        renderJournalPage(activePageIndex - 1, -1);
    } else if (e.key === 'ArrowRight' && activePageIndex < activeBookPages.length - 1) {
        renderJournalPage(activePageIndex + 1, 1);
    }
});
const moosicWindow = document.getElementById('moosic-window');
const moosicTitlebar = document.getElementById('moosic-titlebar');
const moosicCloseBtn = document.getElementById('moosic-close-btn');
const screenOverlay = document.getElementById('monitor-screen-overlay');

const moosicCardGridEl = document.getElementById('moosic-card-grid');
const moosicPlayBtn = document.getElementById('moosic-play');
const moosicPrevBtn = document.getElementById('moosic-prev');
const moosicNextBtn = document.getElementById('moosic-next');
const moosicTitleEl = document.getElementById('moosic-title');
const moosicArtistEl = document.getElementById('moosic-artist');
const moosicSupportEl = document.getElementById('moosic-support');
const moosicSeekEl = document.getElementById('moosic-seek');
const moosicTimeCurEl = document.getElementById('moosic-time-cur');
const moosicTimeDurEl = document.getElementById('moosic-time-dur');

function renderMoosicCards() {
    if (!moosicCardGridEl) return;
    moosicCardGridEl.innerHTML = '';

    tracks.forEach((t, i) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `moosic-card${i === trackIndex ? ' is-active' : ''}`;
        if (t.cardBg) {
            card.style.setProperty('--card-bg', t.cardBg);
        }
        if (t.cardInk) {
            card.style.setProperty('--card-ink', t.cardInk);
        }

        const img = document.createElement('img');
        img.className = 'moosic-card-art';
        img.src = t.cover || '/assets/images/art/2026-12-16_moosic-disc.png';
        img.alt = t.title || 'Track cover';
        img.addEventListener('error', () => {
            img.src = '/assets/images/art/2026-12-16_moosic-disc.png';
        }, { once: true });

        const title = document.createElement('span');
        title.className = 'moosic-card-title';
        title.textContent = t.title || `Track ${i + 1}`;

        const artist = document.createElement('span');
        artist.className = 'moosic-card-artist';
        artist.textContent = t.artist || 'unknown artist';

        card.append(img, title, artist);
        card.addEventListener('click', (e) => {
            e.stopPropagation();
            if (audio) {
                loadTrack(i, true);
            } else {
                trackIndex = i;
            }
            syncMoosicUi();
        });

        moosicCardGridEl.appendChild(card);
    });
}

function syncMoosicUi() {
    const current = tracks[trackIndex];
    const playing = Boolean(audio && !audio.paused);

    if (moosicWindow) {
        moosicWindow.classList.toggle('is-playing', playing);
    }

    if (current) {
        if (moosicTitleEl) {
            moosicTitleEl.textContent = formatTrackLabel(current, trackIndex);
        }
        if (moosicArtistEl) {
            moosicArtistEl.textContent = current.artist || 'unknown artist';
        }
        if (moosicSupportEl) {
            if (current.supportUrl) {
                moosicSupportEl.href = current.supportUrl;
                moosicSupportEl.textContent = current.supportLabel || 'support ↗';
                moosicSupportEl.setAttribute('aria-disabled', 'false');
            } else {
                moosicSupportEl.href = '#';
                moosicSupportEl.textContent = 'no link yet';
                moosicSupportEl.setAttribute('aria-disabled', 'true');
            }
        }
    }

    if (moosicPlayBtn) {
        moosicPlayBtn.textContent = playing ? '⏸' : '▶';
    }

    renderMoosicCards();
}

function openMoosicWindow() {
    if (!moosicWindow) return;
    moosicWindow.hidden = false;
    syncMoosicUi();
}

function closeMoosicWindow() {
    if (!moosicWindow) return;
    moosicWindow.hidden = true;
}

moosicCloseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMoosicWindow();
});

moosicPlayBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!audio) return;
    if (audio.paused) {
        audio.play().catch(() => { });
    } else {
        audio.pause();
    }
    syncMoosicUi();
});

moosicPrevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio) {
        loadTrack(trackIndex - 1, !audio.paused);
    } else {
        trackIndex = (trackIndex - 1 + tracks.length) % tracks.length;
    }
    syncMoosicUi();
});

moosicNextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio) {
        loadTrack(trackIndex + 1, !audio.paused);
    } else {
        trackIndex = (trackIndex + 1) % tracks.length;
    }
    syncMoosicUi();
});

audio?.addEventListener('play', syncMoosicUi);
audio?.addEventListener('pause', syncMoosicUi);
audio?.addEventListener('loadedmetadata', syncMoosicUi);
audio?.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    if (moosicSeekEl) {
        moosicSeekEl.value = (audio.currentTime / audio.duration) * 100;
    }
    if (moosicTimeCurEl) moosicTimeCurEl.textContent = formatTime(audio.currentTime);
    if (moosicTimeDurEl) moosicTimeDurEl.textContent = formatTime(audio.duration);
});

moosicSeekEl?.addEventListener('input', (e) => {
    e.stopPropagation();
    if (audio && audio.duration) {
        audio.currentTime = (moosicSeekEl.value / 100) * audio.duration;
    }
});

let dragState = null;

moosicTitlebar?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.window-close-btn')) return;
    if (!moosicWindow || !screenOverlay) return;
    e.stopPropagation();

    const winRect = moosicWindow.getBoundingClientRect();
    const overlayRect = screenOverlay.getBoundingClientRect();

    dragState = {
        offsetX: e.clientX - winRect.left,
        offsetY: e.clientY - winRect.top,
        overlayLeft: overlayRect.left,
        overlayTop: overlayRect.top,
        maxLeft: Math.max(0, overlayRect.width - winRect.width),
        maxTop: Math.max(0, overlayRect.height - winRect.height - 48)
    };

    moosicTitlebar.setPointerCapture(e.pointerId);
});

moosicTitlebar?.addEventListener('pointermove', (e) => {
    if (!dragState || !moosicWindow) return;
    const rawLeft = e.clientX - dragState.overlayLeft - dragState.offsetX;
    const rawTop = e.clientY - dragState.overlayTop - dragState.offsetY;

    const clampedLeft = Math.max(0, Math.min(rawLeft, dragState.maxLeft));
    const clampedTop = Math.max(0, Math.min(rawTop, dragState.maxTop));

    moosicWindow.style.left = `${clampedLeft}px`;
    moosicWindow.style.top = `${clampedTop}px`;
});

const endDrag = () => {
    dragState = null;
};

moosicTitlebar?.addEventListener('pointerup', endDrag);
moosicTitlebar?.addEventListener('pointercancel', endDrag);

if (desktopGrid) {
    desktopGrid.addEventListener('click', (e) => {
        const iconBtn = e.target.closest('.desktop-icon');
        if (!iconBtn) return;

        e.stopPropagation();
        const app = iconBtn.dataset.app;

        if (app === 'art') {
            closeMonitorView();
            window.location.hash = 'art';
            showSection('art');
        } else if (app === 'music') {
            openMoosicWindow();
        } else if (app === 'settings') {
            return;
        }
    });
}

renderMoosicCards();