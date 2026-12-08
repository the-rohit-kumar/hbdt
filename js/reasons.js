/* ================================================================
   LIGHTBOX + AUTO-SCROLL — reasons.html only
   -----------------------------------------------------------
   Situs ini tidak reload halaman waktu pindah page (lihat
   js/script.js), jadi semua wiring-nya dibungkus dalam initReasons()
   dan dipanggil ulang tiap kali markup reasons dipasang.
   Auto-scroll yang lama dibatalkan dulu supaya tidak dobel.
================================================================= */
(function(){
  window.HBDT = window.HBDT || {};
  const HBDT = window.HBDT;

  // <!-- GANTI DI SINI --> kecepatan scroll (px per detik). Kecil = pelan.
  const SCROLL_SPEED_PX_PER_SEC = 22;
  // <!-- GANTI DI SINI --> jeda (ms) saat sampai bawah sebelum balik ke atas
  const END_PAUSE_MS = 2000;
  // <!-- GANTI DI SINI --> jeda (ms) sebelum lanjut scroll setelah user interaksi
  const RESUME_DELAY_MS = 2500;

  let rafId = null;
  let resumeTimeout = null;
  let escapeBound = false;

  function initLightbox(){
    const overlay      = document.getElementById('lightboxOverlay');
    const lightboxImg  = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');

    if (!overlay || !lightboxImg) return;

    document.querySelectorAll('.hang-photo img').forEach(function(img){
      img.addEventListener('click', function(){
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || 'reason photo';
        overlay.classList.add('open');
      });
    });

    if (lightboxClose){
      lightboxClose.addEventListener('click', function(){
        overlay.classList.remove('open');
      });
    }

    overlay.addEventListener('click', function(ev){
      if (ev.target === overlay) overlay.classList.remove('open');
    });

    if (!escapeBound){
      escapeBound = true;
      document.addEventListener('keydown', function(ev){
        if (ev.key !== 'Escape') return;
        const box = document.getElementById('lightboxOverlay');
        if (box && box.classList.contains('open')) box.classList.remove('open');
      });
    }
  }

  /* Auto-scroll pelan buat kontainer "10 reasons" (.reasons-list)
     // Slow, continuous auto-scroll (like movie credits).

     KENAPA PAKAI VARIABEL `pos` / WHY A FLOAT POSITION:
     Browser membulatkan `scrollTop`, jadi `scrollTop += 0.35` bisa
     dianggap +0 dan scroll-nya diam. Posisi disimpan desimal di `pos`
     lalu baru diterapkan ke scrollTop. Kecepatan pakai waktu (px per
     detik), jadi sama di layar 60Hz maupun 120Hz. */
  function initAutoScroll(){
    const reasonsBox = document.getElementById('reasonsBox');
    if (!reasonsBox) return;

    // Hormati pengaturan "reduce motion" dari perangkat
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let pos = reasonsBox.scrollTop;   // posisi desimal / float position
    let lastTime = null;              // timestamp frame sebelumnya
    let isPaused = false;             // lagi di-pause karena interaksi?
    let isHolding = false;            // lagi nahan di dasar (end pause)?

    // Pause saat user interaksi, lanjut lagi setelah dianggurin
    function pauseAutoScroll(){
      isPaused = true;
      clearTimeout(resumeTimeout);
      resumeTimeout = setTimeout(function(){
        pos = reasonsBox.scrollTop;   // sinkron ke posisi terakhir user
        lastTime = null;
        isPaused = false;
      }, RESUME_DELAY_MS);
    }

    ['mouseenter', 'touchstart', 'wheel', 'pointerdown', 'keydown'].forEach(function(evt){
      reasonsBox.addEventListener(evt, pauseAutoScroll, { passive: true });
    });

    // Kalau user drag scrollbar / scroll manual, ikuti posisinya
    reasonsBox.addEventListener('scroll', function(){
      if (isPaused) pos = reasonsBox.scrollTop;
    }, { passive: true });

    function autoScrollStep(now){
      // halaman sudah diganti? hentikan loop-nya
      if (!document.body.contains(reasonsBox)){
        rafId = null;
        return;
      }

      if (lastTime === null) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.1); // detik, dibatasi
      lastTime = now;

      if (!isPaused && !isHolding){
        const maxScroll = reasonsBox.scrollHeight - reasonsBox.clientHeight;

        pos += SCROLL_SPEED_PX_PER_SEC * dt;
        reasonsBox.scrollTop = pos;

        // Sampai dasar: tahan sebentar, lalu balik ke atas
        if (pos >= maxScroll - 1){
          isHolding = true;
          setTimeout(function(){
            pos = 0;
            reasonsBox.scrollTop = 0;
            lastTime = null;
            isHolding = false;
          }, END_PAUSE_MS);
        }
      }
      rafId = requestAnimationFrame(autoScrollStep);
    }

    rafId = requestAnimationFrame(autoScrollStep);
  }

  HBDT.initReasons = function initReasons(){
    // matikan dulu yang lama, biar tidak ada loop/animasi dobel
    if (rafId !== null){
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearTimeout(resumeTimeout);

    initLightbox();
    initAutoScroll();
  };

  HBDT.initReasons();
})();
