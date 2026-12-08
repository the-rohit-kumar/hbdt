/* ================================================================
   HBDT — shared shell for all four pages
   -----------------------------------------------------------
   What lives in this file:
     1. the blur fade between pages
     2. her little note (📝 button + paper, saved in localStorage)
     3. the background music (🎵 button)
     4. the letter typewriter + confetti (letter.html only)
     5. the page swapper that keeps the music playing

   MENGAPA MUSIK TIDAK BERHENTI / WHY THE MUSIC NEVER STOPS:
   Dulu tiap halaman itu dokumen baru, jadi browser mematikan <audio>
   lalu memutar lagunya dari awal lagi di halaman berikutnya.
   Sekarang klik link ditahan dulu: halaman tujuan diambil di latar
   belakang (fetch) dan hanya ISI halaman yang diganti. <audio>, tombol
   musik dan tombol catatan ada di luar bagian yang diganti, jadi lagu
   jalan terus tanpa putus. Berhenti cuma kalau tombol 🎵 ditekan.
================================================================= */

window.HBDT = window.HBDT || {};
const HBDT = window.HBDT;

/* ----------------------------------------------------------------
   1. BLUR FADE
---------------------------------------------------------------- */
function fadeInBody(){
  document.body.classList.add('blur-in-start');
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      document.body.classList.remove('blur-in-start');
    });
  });
}

fadeInBody();

/* ================================================================
   2. HER LITTLE NOTE — tombol catatan kecil yang bisa diedit
   -----------------------------------------------------------
   Jalan di SEMUA halaman. Disimpan pakai localStorage (BUKAN
   sessionStorage), jadi tetap ada walau browser ditutup total.
   Dibuat sekali saja, jadi tidak ikut hilang saat ganti halaman.
================================================================= */
const NOTE_STORAGE_KEY = 'gfNoteContent';

let noteBtn = document.getElementById('noteBtn');
if (!noteBtn){
  noteBtn = document.createElement('button');
  noteBtn.id = 'noteBtn';
  noteBtn.className = 'note-btn';
  noteBtn.setAttribute('aria-label', 'write a little note');
  noteBtn.title = 'write a little note';
  noteBtn.innerHTML = '<span class="note-icon">📝</span>';
  document.body.appendChild(noteBtn);
}

let noteOverlay = document.getElementById('noteOverlay');
if (!noteOverlay){
  noteOverlay = document.createElement('div');
  noteOverlay.id = 'noteOverlay';
  noteOverlay.className = 'note-overlay';
  noteOverlay.innerHTML = `
    <div class="note-paper" id="notePaper">
      <button class="note-close" id="noteClose" aria-label="close note">✕</button>
      <h3 class="note-title">just for you to fill in 💌</h3>
      <p class="note-hint">write anything you want to tell me, or our wishlist for the future~</p>
      <textarea id="noteTextarea" class="note-textarea" placeholder="dear... i want to tell you..."></textarea>
      <span class="note-saved" id="noteSaved">saved ✓</span>
    </div>
  `;
  document.body.appendChild(noteOverlay);
}

const noteTextarea = document.getElementById('noteTextarea');
const noteClose    = document.getElementById('noteClose');
const noteSavedTag = document.getElementById('noteSaved');

noteTextarea.value = localStorage.getItem(NOTE_STORAGE_KEY) || '';

function openNote(){
  noteOverlay.classList.add('open');
  setTimeout(function(){ noteTextarea.focus(); }, 200);
}

function closeNote(){
  noteOverlay.classList.remove('open');
}

noteBtn.addEventListener('click', openNote);
noteClose.addEventListener('click', closeNote);

noteOverlay.addEventListener('click', function(e){
  if (e.target === noteOverlay) closeNote();
});

document.addEventListener('keydown', function(e){
  if (e.key === 'Escape' && noteOverlay.classList.contains('open')) closeNote();
});

let noteSaveTimeout = null;
noteTextarea.addEventListener('input', function(){
  clearTimeout(noteSaveTimeout);
  noteSavedTag.classList.remove('show');
  noteSaveTimeout = setTimeout(function(){
    localStorage.setItem(NOTE_STORAGE_KEY, noteTextarea.value);
    noteSavedTag.classList.add('show');
    setTimeout(function(){ noteSavedTag.classList.remove('show'); }, 1400);
  }, 500);
});

/* ================================================================
   3. PERSISTENT BACKGROUND MUSIC — jalan di SEMUA halaman
   -----------------------------------------------------------
   EDIT DI SINI kalau mau ganti file lagu: cukup timpa file
   assets/music.mp3 dengan lagu asli kamu (nama file sama persis).

   <audio> ini dibuat SEKALI dan ditaruh langsung di <body>, di luar
   isi halaman yang diganti-ganti. Jadi lagunya tidak pernah mati waktu
   pindah halaman. Yang menghentikan cuma tombol 🎵.
================================================================= */
const MUSIC_STORAGE_KEY = 'bgMusicState';

let bgMusic = document.getElementById('bgMusic');
if (!bgMusic){
  bgMusic = document.createElement('audio');
  bgMusic.id = 'bgMusic';
  bgMusic.loop = true;
  bgMusic.preload = 'auto';
  const source = document.createElement('source');
  source.src = 'assets/music.mp3';
  source.type = 'audio/mpeg';
  bgMusic.appendChild(source);
  document.body.appendChild(bgMusic);
}

let musicBtn = document.getElementById('musicBtn');
if (!musicBtn){
  musicBtn = document.createElement('button');
  musicBtn.id = 'musicBtn';
  musicBtn.className = 'music-btn';
  musicBtn.setAttribute('aria-label', 'play music');
  musicBtn.title = 'play our song';
  musicBtn.innerHTML = '<span class="music-icon">🎵</span>';
  document.body.appendChild(musicBtn);
}

const musicIcon = musicBtn.querySelector('.music-icon');
let noteInterval = null;

function spawnMusicNote(){
  const notes = ['🎵', '🎶', '💫'];
  const note = document.createElement('span');
  note.className = 'music-note';
  note.textContent = notes[Math.floor(Math.random() * notes.length)];
  note.style.setProperty('--drift', (Math.random() * 40 - 20) + 'px');
  musicBtn.appendChild(note);
  setTimeout(function(){ note.remove(); }, 1400);
}

function setMusicUI(isPlaying){
  musicBtn.classList.toggle('playing', isPlaying);
  musicIcon.textContent = isPlaying ? '🎶' : '🎵';
  clearInterval(noteInterval);
  if (isPlaying) noteInterval = setInterval(spawnMusicNote, 500);
}

/* Posisi lagu disimpan HANYA untuk jaga-jaga kalau halamannya
   benar-benar di-reload (F5) atau dibuka langsung dari link.
   Pindah halaman lewat tombol tidak perlu ini: lagunya memang tidak
   pernah berhenti. // Only needed for a genuine reload. */
function saveMusicState(){
  sessionStorage.setItem(MUSIC_STORAGE_KEY, JSON.stringify({
    playing: !bgMusic.paused,
    time: bgMusic.currentTime || 0
  }));
}

const savedMusicState = JSON.parse(sessionStorage.getItem(MUSIC_STORAGE_KEY) || 'null');

function resumeMusic(){
  bgMusic.currentTime = savedMusicState.time || 0;
  bgMusic.play().then(function(){
    setMusicUI(true);
  }).catch(function(){
    setMusicUI(false);
  });
}

if (savedMusicState && savedMusicState.playing){
  if (bgMusic.readyState >= 1){
    resumeMusic();
  } else {
    bgMusic.addEventListener('loadedmetadata', resumeMusic, { once: true });
  }
}

/* Satu-satunya tempat lagu berhenti: tombol 🎵 */
musicBtn.addEventListener('click', function(){
  if (bgMusic.paused){
    bgMusic.play().catch(function(){});
    setMusicUI(true);
  } else {
    bgMusic.pause();
    setMusicUI(false);
  }
  saveMusicState();
});

bgMusic.addEventListener('play', function(){ setMusicUI(true); });
bgMusic.addEventListener('pause', function(){ setMusicUI(false); });
bgMusic.addEventListener('timeupdate', function(){
  if (!bgMusic.paused) saveMusicState();
});

window.addEventListener('beforeunload', saveMusicState);

/* ================================================================
   4. FLOATING HEARTS & STARS BACKGROUND
   Jalan otomatis di SEMUA halaman selama ada
   <div id="floating-bg"></div> di HTML-nya.
   -----------------------------------------------------------
   Kontainernya dicari ulang tiap kali (tidak disimpan di variabel),
   karena elemen itu ikut terganti waktu pindah halaman.
================================================================= */
const floatEmojis = ['💖', '✨', '🩷', '💫', '💙', '💜'];

function spawnFloaty(){
  const floatingBg = document.getElementById('floating-bg');
  if (!floatingBg) return;

  const el = document.createElement('div');
  el.className = 'floaty';
  el.textContent = floatEmojis[Math.floor(Math.random() * floatEmojis.length)];
  el.style.left = Math.random() * 100 + 'vw';
  el.style.fontSize = (16 + Math.random() * 18) + 'px';
  const duration = 8 + Math.random() * 8;
  el.style.animationDuration = duration + 's';
  floatingBg.appendChild(el);
  setTimeout(function(){ el.remove(); }, duration * 1000);
}

setInterval(spawnFloaty, 700);

/* ================================================================
   5. TYPEWRITER EFFECT — hanya jalan di letter.html
   -----------------------------------------------------------
   EDIT DI SINI: ganti isi teks di bawah (letterMessage) untuk
   menulis surat ulang tahunmu sendiri. Pakai \n\n untuk ganti
   paragraf baru.
================================================================= */
const letterMessage =
`Tannu my love,

Happy birthday to the most wonderful person I know. I don't think words can fully capture how grateful I am to have you in my life, but I'm going to try anyways gussa mat hone please 😢.

You make every ordinary day feel special just by being in it. Your smile, your laugh, the way you care about everyone around you... it all makes me fall for you more every single day.

I hope this year brings you every single thing you've been hoping for, and so much more. I promise to be right beside you for all of it — the big moments and the tiny, quiet ones too.

Thank you for being exactly who you are. I love you more than words can say.

Happy birthday, my girl. Here's to you. 🎂`;

let typeIndex = 0;
let typeTimer = null;

function stopTypewriter(){
  clearTimeout(typeTimer);
  typeTimer = null;
  typeIndex = 0;
}

function typeWriter(){
  const letterEl = document.getElementById('letter-text');
  if (!letterEl){ typeTimer = null; return; }

  if (typeIndex < letterMessage.length){
    const chunk = letterMessage.slice(0, typeIndex + 1).replace(/\n/g, '<br>');
    letterEl.innerHTML = chunk + '<span class="cursor">&nbsp;</span>';
    typeIndex++;
    typeTimer = setTimeout(typeWriter, 22);
  } else {
    letterEl.innerHTML = letterMessage.replace(/\n/g, '<br>');
    typeTimer = null;
  }
}

function startTypewriter(){
  const letterEl = document.getElementById('letter-text');
  if (!letterEl) return;
  letterEl.innerHTML = '';
  typeTimer = setTimeout(typeWriter, 250);
}

/* ================================================================
   6. CONFETTI EXPLOSION — hanya jalan di letter.html
================================================================= */
const confettiColors = ['#ffd6e8', '#ff9fc7', '#d6ecff', '#a8d8ff', '#e6d9ff', '#c7a9ff', '#ffffff'];
const MAX_CONFETTI_FRAMES = 260;
const CONFETTI_COUNT = 140;

let confettiPieces = [];
let confettiFrames = 0;
let confettiActive = false;
let confettiRaf = null;

function getConfettiCanvas(){
  return document.getElementById('confetti-canvas');
}

function resizeConfettiCanvas(){
  const canvas = getConfettiCanvas();
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeConfettiCanvas);

function createConfetti(canvas){
  confettiPieces = [];
  for (let i = 0; i < CONFETTI_COUNT; i++){
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      size: 6 + Math.random() * 6,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      speedY: 2 + Math.random() * 3,
      speedX: (Math.random() - 0.5) * 2,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 8,
      shape: Math.random() > 0.5 ? 'circle' : 'rect'
    });
  }
}

function animateConfetti(){
  const canvas = getConfettiCanvas();

  if (!canvas || !confettiActive){
    confettiActive = false;
    confettiRaf = null;
    return;
  }

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confettiPieces.forEach(function(p){
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += p.rotationSpeed;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation * Math.PI / 180);
    ctx.fillStyle = p.color;

    if (p.shape === 'circle'){
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    }
    ctx.restore();
  });

  confettiFrames++;
  if (confettiFrames < MAX_CONFETTI_FRAMES){
    confettiRaf = requestAnimationFrame(animateConfetti);
  } else {
    confettiActive = false;
    confettiRaf = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function stopConfetti(){
  confettiActive = false;
  if (confettiRaf !== null){
    cancelAnimationFrame(confettiRaf);
    confettiRaf = null;
  }
}

function fireConfetti(){
  const canvas = getConfettiCanvas();
  if (!canvas) return;

  stopConfetti();
  resizeConfettiCanvas();
  createConfetti(canvas);
  confettiActive = true;
  confettiFrames = 0;
  animateConfetti();
}

/* Dipanggil tiap kali isi halaman dipasang. Kalau bukan halaman surat,
   semua animasi surat dimatikan lalu fungsi ini berhenti. */
HBDT.initLetter = function(){
  stopTypewriter();
  stopConfetti();

  const isLetterPage = getConfettiCanvas() || document.getElementById('letter-text');
  if (!isLetterPage) return;

  fireConfetti();
  startTypewriter();
};

/* ================================================================
   7. PAGE SWAPPER — ini yang bikin lagunya nyambung terus
   -----------------------------------------------------------
   CARA KERJA:
   Klik link internal ditahan dulu. Halaman tujuan diambil lewat
   fetch, lalu hanya ISI <body> yang diganti. Elemen di
   PERSISTENT_IDS tidak pernah ikut dibuang, jadi <audio> tetap hidup
   dan lagunya jalan terus tanpa putus.

   Kalau fetch gagal — atau situsnya dibuka dengan dobel klik
   (file://) — otomatis balik ke cara lama: pindah halaman biasa.
================================================================= */
const PERSISTENT_IDS = ['bgMusic', 'musicBtn', 'noteBtn', 'noteOverlay'];
const FADE_OUT_MS = 470;   // selaras dengan transisi CSS 0.65s
const CAN_SWAP_PAGES = (window.location.protocol === 'http:' || window.location.protocol === 'https:');

let isSwappingPage = false;

function isPageLink(link){
  if (link.target && link.target !== '_self') return false;

  const href = link.getAttribute('href');
  if (!href) return false;
  if (href.charAt(0) === '#') return false;
  if (href.indexOf('http') === 0 || href.indexOf('//') === 0) return false;
  if (href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return false;

  return /\.html(\?.*|#.*)?$/.test(href);
}

function isSamePage(url){
  try {
    return new URL(url, window.location.href).pathname === window.location.pathname;
  } catch (err){
    return false;
  }
}

function initVisiblePage(){
  if (typeof HBDT.initGallery === 'function') HBDT.initGallery();
  if (typeof HBDT.initReasons === 'function') HBDT.initReasons();
  HBDT.initLetter();
}

function replacePageContent(doc){
  Array.prototype.slice.call(document.body.children).forEach(function(node){
    if (PERSISTENT_IDS.indexOf(node.id) !== -1) return;   // jangan sentuh musik & tombolnya
    node.remove();
  });

  Array.prototype.slice.call(doc.body.children).forEach(function(node){
    if (node.tagName === 'SCRIPT') return;                // script sudah dimuat
    document.body.appendChild(document.importNode(node, true));
  });

  if (doc.title) document.title = doc.title;
}

function swapToPage(url, addHistoryEntry){
  if (isSwappingPage) return;
  if (addHistoryEntry !== false && isSamePage(url)) return;

  isSwappingPage = true;

  const bodyClass = document.body.classList;
  bodyClass.add('blur-out');

  fetch(url, { credentials: 'same-origin' })
    .then(function(response){
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.text();
    })
    .then(function(html){
      const doc = new DOMParser().parseFromString(html, 'text/html');

      // tunggu fade-out selesai dulu, biar perpindahannya halus
      return new Promise(function(resolve){
        setTimeout(function(){ resolve(doc); }, FADE_OUT_MS);
      });
    })
    .then(function(doc){
      replacePageContent(doc);

      if (addHistoryEntry !== false) history.pushState({ url: url }, '', url);

      window.scrollTo(0, 0);
      bodyClass.remove('blur-out');
      fadeInBody();
      initVisiblePage();
      isSwappingPage = false;
    })
    .catch(function(){
      window.location.href = url;   // gagal: pindah halaman seperti biasa
    });
}

document.body.addEventListener('click', function(e){
  const link = e.target.closest('a');
  if (!link) return;

  const href = link.getAttribute('href');
  if (!href || href.charAt(0) === '#' || href.indexOf('http') === 0) return;

  e.preventDefault();

  if (CAN_SWAP_PAGES && isPageLink(link)){
    swapToPage(href, true);       // <-- lagu tetap jalan, tanpa jeda
    return;
  }

  // situs dibuka lewat file:// atau link-nya tidak biasa: cara lama
  document.body.classList.add('blur-out');
  saveMusicState();
  setTimeout(function(){ window.location.href = href; }, 550);
});

window.addEventListener('popstate', function(){
  if (!CAN_SWAP_PAGES) return;
  swapToPage(window.location.href, false);
});

/* ----------------------------------------------------------------
   START UP
   script.js hanya menyalakan bagian surat; gallery.js & reasons.js
   menyalakan dirinya sendiri di file masing-masing.
---------------------------------------------------------------- */
HBDT.initLetter();
