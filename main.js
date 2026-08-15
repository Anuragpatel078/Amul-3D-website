/* ==========================================================================
   AMUL COOL EXOTIC - MAIN JS ENGINE
   ========================================================================== */

const FRAME_COUNT = 240;
const FOLDER_PATH = './ezgif-821bc68a0f827449-jpg';

const frames = [];
let targetFrameIndex = 0;
let currentFrameIndex = 0;

const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');

// Format frame URL (ezgif-frame-001.jpg)
function getFrameUrl(index) {
  const paddedIndex = String(index + 1).padStart(3, '0');
  return `${FOLDER_PATH}/ezgif-frame-${paddedIndex}.jpg`;
}

// Preload 240 frames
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

// Calculate target frame ensuring 100% complete sequence (frame 0 to 239)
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

// Input Listeners (Scroll, Wheel, Touch)
function setupInputListeners() {
  window.addEventListener('scroll', updateFrameFromScroll, { passive: true });
  window.addEventListener('resize', resizeCanvas);
}

// Initialize
function init() {
  setupInputListeners();
  setupAccordions();
  preloadFrames();
  resizeCanvas();
  updateFrameFromScroll();
  animationLoop();
}

document.addEventListener('DOMContentLoaded', init);
