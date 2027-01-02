// Hero Carousel
const carouselEl = document.getElementById('heroCarousel');
const carouselInstance = bootstrap.Carousel.getOrCreateInstance(carouselEl, {
  interval: 5000,
  ride: false,
  pause: false
});

const deskVideo = document.getElementById('heroVideoDesktop');
const mobVideo = document.getElementById('heroVideoMobile');
const toggleBtn = document.getElementById('carouselToggleBtn');
const prevBtn = document.getElementById('prevSlideBtn');
const nextBtn = document.getElementById('nextSlideBtn');

let isPaused = false;
let autoTimer = null;

function isPhoneView() {
  return window.innerWidth < 768;
}

function pauseBothVideos() {
  deskVideo?.pause();
  mobVideo?.pause();
}

function syncHeroVideos() {
  const activeSlide = carouselEl.querySelector('.carousel-item.active');
  const isVideoSlide = Boolean(activeSlide && activeSlide.hasAttribute('data-has-video'));

  if (!isVideoSlide || isPaused) {
    pauseBothVideos();
    return;
  }

  if (isPhoneView()) {
    deskVideo?.pause();
    if (mobVideo) {
      if (!mobVideo.dataset.loaded) {
        mobVideo.load();
        mobVideo.dataset.loaded = '1';
      }
      mobVideo.play().catch(() => {});
    }
  } else {
    mobVideo?.pause();
    if (deskVideo) {
      deskVideo.play().catch(() => {});
    }
  }
}

function startAutoSlide() {
  clearInterval(autoTimer);
  if (isPaused) return;
  autoTimer = setInterval(() => {
    carouselInstance.next();
  }, 5000);
}

prevBtn.addEventListener('click', (e) => {
  e.preventDefault();
  carouselInstance.prev();
  startAutoSlide();
});

nextBtn.addEventListener('click', (e) => {
  e.preventDefault();
  carouselInstance.next();
  startAutoSlide();
});

carouselEl.addEventListener('slid.bs.carousel', syncHeroVideos);
window.addEventListener('resize', syncHeroVideos);

toggleBtn.addEventListener('click', () => {
  if (isPaused) {
    isPaused = false;
    toggleBtn.innerHTML = '&#10074;&#10074;';
    toggleBtn.setAttribute('aria-label', 'Pause slideshow');
    syncHeroVideos();
    startAutoSlide();
  } else {
    isPaused = true;
    clearInterval(autoTimer);
    pauseBothVideos();
    toggleBtn.innerHTML = '&#9658;';
    toggleBtn.setAttribute('aria-label', 'Play slideshow');
  }
});

syncHeroVideos();
startAutoSlide();
