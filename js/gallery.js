/* ================================================================
   INTERACTIVE PHOTO SLIDESHOW — gallery.html only
   -----------------------------------------------------------
   EDIT DI SINI: ganti "src" dan "caption" tiap foto di array
   `photos` di bawah ini.

   Kenapa semua wiring ada di dalam initGallery()?
   // Why is everything inside initGallery()?
   Situs ini tidak reload halaman waktu pindah page — isinya diganti
   (lihat js/script.js). Jadi initGallery() dipanggil ulang tiap kali
   markup slideshow dipasang, dan event-nya dipasang lagi ke elemen
   yang baru. Karena elemennya baru, listener lama otomatis hilang.
================================================================= */
const photos = [
  {
    src: "photos/photo1.jpg",
    caption: "Thank you for being a part of my life... every day with you feels like a gift."
  },
  {
    src: "photos/photo2.jpg",
    caption: "I hope that on this special day, you are surrounded by happiness and love."
  },
  {
    src: "photos/photo3.jpg",
    caption: "Every laugh, every hug, every little moment with you means the world to me."
  },
  {
    src: "photos/photo4.jpg",
    caption: "Here's to many more birthdays, adventures, and memories together, my love."
  }
];

(function(){
  window.HBDT = window.HBDT || {};
  const HBDT = window.HBDT;

  const tilts = ['-3deg', '2deg', '-1.5deg', '3deg'];

  let currentIndex = 0;
  let isAnimating  = false;
  let slideTimer   = null;
  let keysBound    = false;
  let touchStartX  = 0;

  function els(){
    return {
      photo:    document.getElementById('currentPhoto'),
      caption:  document.getElementById('currentCaption'),
      counter:  document.getElementById('counter'),
      polaroid: document.getElementById('polaroid'),
      dots:     document.getElementById('dots'),
      prev:     document.getElementById('prevBtn'),
      next:     document.getElementById('nextBtn'),
      stage:    document.getElementById('photoStage')
    };
  }

  /* Gambar slide tanpa animasi (dipakai saat baru masuk halaman). */
  function paint(index){
    const e = els();
    if (!e.photo || !photos[index]) return;

    const data = photos[index];
    e.photo.src = data.src;
    e.photo.alt = 'memory ' + (index + 1);

    if (e.caption) e.caption.textContent = data.caption;
    if (e.counter) e.counter.textContent = 'photo ' + (index + 1) + ' of ' + photos.length;
    if (e.polaroid) e.polaroid.style.setProperty('--tilt', tilts[index % tilts.length]);

    if (e.dots){
      e.dots.querySelectorAll('.dot').forEach(function(dot, i){
        dot.classList.toggle('active', i === index);
      });
    }
  }

  function renderSlide(newIndex){
    const e = els();
    if (!e.photo || !photos[newIndex] || isAnimating || newIndex === currentIndex) return;

    isAnimating = true;
    e.photo.classList.add('is-transitioning');
    if (e.caption) e.caption.classList.add('is-transitioning');

    clearTimeout(slideTimer);
    slideTimer = setTimeout(function(){
      currentIndex = newIndex;
      paint(currentIndex);

      const now = els();
      if (now.photo) now.photo.classList.remove('is-transitioning');
      if (now.caption) now.caption.classList.remove('is-transitioning');
      isAnimating = false;
    }, 400);
  }

  function goNext(){
    renderSlide((currentIndex + 1) % photos.length);
  }

  function goPrev(){
    renderSlide((currentIndex - 1 + photos.length) % photos.length);
  }

  HBDT.initGallery = function initGallery(){
    clearTimeout(slideTimer);
    isAnimating = false;

    const e = els();
    if (!e.photo) return;                 // bukan halaman gallery

    if (currentIndex >= photos.length) currentIndex = 0;
    paint(currentIndex);                  // tampilkan slide terakhir yang dilihat

    if (e.next) e.next.addEventListener('click', goNext);
    if (e.prev) e.prev.addEventListener('click', goPrev);

    if (e.dots){
      e.dots.querySelectorAll('.dot').forEach(function(dot){
        dot.addEventListener('click', function(){
          renderSlide(parseInt(dot.dataset.index, 10));
        });
      });
    }

    if (e.stage){
      e.stage.addEventListener('touchstart', function(ev){
        touchStartX = ev.changedTouches[0].screenX;
      }, { passive: true });

      e.stage.addEventListener('touchend', function(ev){
        const delta = ev.changedTouches[0].screenX - touchStartX;
        if (Math.abs(delta) > 40){
          if (delta < 0) goNext();
          else goPrev();
        }
      }, { passive: true });
    }

    if (e.polaroid){
      e.polaroid.addEventListener('click', function(ev){
        const rect = e.polaroid.getBoundingClientRect();

        const heart = document.createElement('span');
        heart.className = 'mini-heart';
        heart.textContent = ['💖', '💕', '✨', '🩷'][Math.floor(Math.random() * 4)];
        heart.style.left = (ev.clientX - rect.left) + 'px';
        heart.style.top  = (ev.clientY - rect.top) + 'px';
        e.polaroid.appendChild(heart);

        setTimeout(function(){ heart.remove(); }, 1000);
      });
    }

    // keyboard: dipasang sekali saja, aktif hanya kalau slideshow ada
    if (!keysBound){
      keysBound = true;
      document.addEventListener('keydown', function(ev){
        if (!document.getElementById('polaroid')) return;
        if (ev.key === 'ArrowRight') goNext();
        if (ev.key === 'ArrowLeft')  goPrev();
      });
    }
  };

  HBDT.initGallery();
})();
