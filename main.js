/* ==========================================================================
   AMUL COOL EXOTIC - MAIN JS ENGINE
   ========================================================================== */

const FOLDER_PATH = './ezgif-821bc68a0f827449-jpg';
const FIRST_FRAME_NUMBER = 29;
const LAST_FRAME_NUMBER = 240;
const FRAME_COUNT = LAST_FRAME_NUMBER - FIRST_FRAME_NUMBER + 1;

const frames = [];
let targetFrameIndex = 0;
let currentFrameIndex = 0;

const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');

// Format frame URL for the available 3D sequence (ezgif-frame-029.jpg onwards)
function getFrameUrl(index) {
  const frameNumber = FIRST_FRAME_NUMBER + index;
  const paddedIndex = String(frameNumber).padStart(3, '0');
  return `${FOLDER_PATH}/ezgif-frame-${paddedIndex}.jpg`;
}

// Preload the available frames
function preloadFrames() {
  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.src = getFrameUrl(i);
    img.onload = () => {
      renderFrame();
    };
    frames.push(img);
  }
}

// High-DPI Canvas Resizing & Crisp HD Scaling
function resizeCanvas() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.max(window.devicePixelRatio || 1, 2);

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  renderFrame();
}

function renderFrame() {
  if (!frames.length) return;

  const frameIdx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(currentFrameIndex)));
  const frameImg = frames[frameIdx];
  if (!frameImg || !frameImg.complete || !frameImg.naturalWidth) return;

  const canvasWidth = window.innerWidth;
  const canvasHeight = window.innerHeight;
  const imgWidth = frameImg.naturalWidth;
  const imgHeight = frameImg.naturalHeight;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Aspect ratio cover fitting
  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth, drawHeight, offsetX, offsetY;

  if (canvasRatio > imgRatio) {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
  } else {
    drawWidth = canvasHeight * imgRatio;
    drawHeight = canvasHeight;
  }

  offsetX = (canvasWidth - drawWidth) / 2;
  offsetY = (canvasHeight - drawHeight) / 2;

  ctx.drawImage(frameImg, offsetX, offsetY, drawWidth, drawHeight);
}

// Render loop with lerp
function animationLoop() {
  const lerpFactor = 0.25;
  const diff = targetFrameIndex - currentFrameIndex;

  if (Math.abs(diff) > 0.01) {
    currentFrameIndex += diff * lerpFactor;
    renderFrame();
  } else if (currentFrameIndex !== targetFrameIndex) {
    currentFrameIndex = targetFrameIndex;
    renderFrame();
  }

  requestAnimationFrame(animationLoop);
}

// Map the full page scroll to the complete available frame sequence
function updateFrameFromScroll() {
  const scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  if (maxScroll > 0) {
    const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScroll));
    targetFrameIndex = Math.min(FRAME_COUNT - 1, Math.round(scrollFraction * (FRAME_COUNT - 1)));
  }
}

// Setup Accordion Interactivity
function setupAccordions() {
  const accordionHeaders = document.querySelectorAll('.accordion-header');
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isActive = item.classList.contains('active');

      // Close all accordion items
      document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));

      // Toggle current item
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

function setupRevealAnimations() {
  const revealItems = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    revealItems.forEach(item => item.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => observer.observe(item));
}

function setupPageEnhancements() {
  const navbar = document.querySelector('#navbar');
  const progress = document.querySelector('.scroll-progress span');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');

  const updatePageState = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollRange > 0 ? Math.min(100, (scrollTop / scrollRange) * 100) : 0}%`;
    navbar.classList.toggle('scrolled', scrollTop > 30);
  };

  window.addEventListener('scroll', updatePageState, { passive: true });
  updatePageState();

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu?.classList.toggle('open', isOpen);
  });

  document.querySelectorAll('.mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('open');
    });
  });

  document.querySelector('.nav-buy')?.addEventListener('click', () => {
    document.querySelector('#collection')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// Input Listeners (Scroll, Wheel, Touch)
function setupInputListeners() {
  window.addEventListener('scroll', updateFrameFromScroll, { passive: true });
  window.addEventListener('resize', resizeCanvas);
}

// Initialize
function init() {
  setupInputListeners();
  setupAccordions();
  setupRevealAnimations();
  setupPageEnhancements();
  preloadFrames();
  resizeCanvas();
  updateFrameFromScroll();
  animationLoop();
}

document.addEventListener('DOMContentLoaded', init);
