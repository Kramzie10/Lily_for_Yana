// ------------------------------
// Birthday page behavior script
// ------------------------------

const celebrateBtn = document.getElementById("celebrate-btn");
const landing = document.getElementById("landing");
const mainContent = document.getElementById("main-content");
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");
const balloonsContainer = document.querySelector(".balloons");
const candlesContainer = document.getElementById("candles");
const wishMessage = document.getElementById("wish-message");
const awesomeYearsEl = document.getElementById("awesome-years");
const musicToggle = document.getElementById("music-toggle");
const bgMusic = document.getElementById("bg-music");
const giftRow = document.getElementById("gift-row");
const giftDisplay = document.getElementById("gift-display");
const letterModal = document.getElementById("letter-modal");
const closeLetter = document.getElementById("close-letter");
const letterLines = document.getElementById("letter-lines");

const galleryGrid = document.getElementById("gallery-grid");
const photoModal = document.getElementById("photo-modal");
const closePhotoModal = document.getElementById("close-photo-modal");
const photoModalTitle = document.getElementById("photo-modal-title");
const photoModalImage = document.getElementById("photo-modal-image");
const photoModalPlayBtn = document.getElementById("photo-modal-play");
const photoModalAudio = document.getElementById("photo-modal-audio");

let confettiPieces = [];
let confettiAnimationFrame;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function launchConfetti(count = 120) {
  const colors = ["#ff7eb6", "#ffcf6e", "#9f89ff", "#7de2d1", "#ffffff"];

  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.5,
      w: 6 + Math.random() * 8,
      h: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: -2 + Math.random() * 4,
      vy: 1 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vr: -0.1 + Math.random() * 0.2,
      life: 80 + Math.random() * 100,
    });
  }

  if (!confettiAnimationFrame) animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confettiPieces = confettiPieces.filter((p) => p.life > 0);
  confettiPieces.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 1;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });

  if (confettiPieces.length > 0) {
    confettiAnimationFrame = requestAnimationFrame(animateConfetti);
  } else {
    cancelAnimationFrame(confettiAnimationFrame);
    confettiAnimationFrame = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function initBalloons() {
  const palette = ["#ffd1e8", "#ffe1a8", "#c8b7ff", "#b8f1e0", "#ffb8c8"];
  for (let i = 0; i < 14; i++) {
    const b = document.createElement("span");
    b.className = "balloon";
    b.style.left = `${Math.random() * 100}%`;
    b.style.animationDelay = `${Math.random() * 8}s`;
    b.style.animationDuration = `${10 + Math.random() * 8}s`;
    b.style.background = palette[i % palette.length];
    balloonsContainer.appendChild(b);
  }
}

function revealMainContent() {
  landing.style.opacity = "0";
  landing.style.transform = "translateY(-16px)";
  landing.style.transition = "all 700ms ease";

  setTimeout(() => {
    landing.style.display = "none";
    mainContent.classList.remove("hidden");
  }, 680);
}

// ------------------------------
// "22" numeral candle
// ------------------------------
// Instead of many individual candles, the cake shows the age (22) as two
// digit-shaped candles, each topped with its own flickering flame. Blow
// out both flames to reveal the wish message.

function initCandles(age = "22") {
  const digits = String(age).split("");
  const total = digits.length;
  let blownOut = 0;

  digits.forEach((digit) => {
    const candle = document.createElement("button");
    candle.type = "button";
    candle.className = "candle-digit";
    candle.textContent = digit;
    candle.setAttribute("aria-label", `Candle showing digit ${digit}. Click to blow out.`);

    const flame = document.createElement("span");
    flame.className = "flame";
    candle.appendChild(flame);

    candle.addEventListener("click", () => {
      if (!flame.isConnected) return;

      flame.remove();
      candle.classList.add("blown-out");
      createSmoke(candle);
      blownOut += 1;

      if (blownOut === total) {
        wishMessage.classList.add("show");
        launchConfetti(240);
      }
    });

    candlesContainer.appendChild(candle);
  });
}

function createSmoke(candleEl) {
  const smoke = document.createElement("span");
  smoke.className = "smoke";
  candleEl.appendChild(smoke);
  setTimeout(() => smoke.remove(), 900);
}

function initAwesomeYears() {
  const birthYear = 2008; // TODO: personalize this
  const now = new Date();
  const years = now.getFullYear() - birthYear;
  awesomeYearsEl.textContent = years;
}

function initMusicToggle() {
  let isPlaying = false;

  musicToggle.addEventListener("click", async () => {
    try {
      if (!isPlaying) {
        stopPhotoAudio();
        await bgMusic.play();
        isPlaying = true;
        musicToggle.textContent = "❚❚";
        musicToggle.setAttribute("aria-label", "Pause background music");
      } else {
        bgMusic.pause();
        isPlaying = false;
        musicToggle.textContent = "♫";
        musicToggle.setAttribute("aria-label", "Play background music");
      }
    } catch {
      musicToggle.textContent = "⚠";
      musicToggle.setAttribute("aria-label", "Music unavailable");
    }
  });
}

// ------------------------------
// Per-photo music popup
// ------------------------------
// Tapping any photo in the gallery opens a popup with that photo and a
// dedicated "play music" button so each memory can have its own tune.

function initPhotoGallery() {
  if (!galleryGrid) return;

  galleryGrid.addEventListener("click", (event) => {
    const item = event.target.closest(".gallery-item");
    if (!item) return;

    openPhotoModal(item);
  });
}

function openPhotoModal(item) {
  const img = item.querySelector("img");
  const title = item.dataset.title || "Memory";
  const musicSrc = item.dataset.music || "";

  photoModalTitle.textContent = title;
  photoModalImage.src = img ? img.src : "";
  photoModalImage.alt = img ? img.alt : title;

  stopPhotoAudio();
  photoModalAudio.src = musicSrc;
  resetPhotoPlayButton();

  photoModal.classList.remove("hidden");
}

function resetPhotoPlayButton() {
  photoModalPlayBtn.textContent = "▶ Play music for this photo";
  photoModalPlayBtn.setAttribute("aria-label", "Play music for this photo");
}

function stopPhotoAudio() {
  photoModalAudio.pause();
  photoModalAudio.currentTime = 0;
  resetPhotoPlayButton();
}

function closePhotoModalHandler() {
  stopPhotoAudio();
  photoModal.classList.add("hidden");
}

function initPhotoModal() {
  photoModalPlayBtn.addEventListener("click", async () => {
    try {
      if (photoModalAudio.paused) {
        bgMusic.pause();
        await photoModalAudio.play();
        photoModalPlayBtn.textContent = "❚❚ Pause music";
        photoModalPlayBtn.setAttribute("aria-label", "Pause music for this photo");
      } else {
        photoModalAudio.pause();
        resetPhotoPlayButton();
      }
    } catch {
      photoModalPlayBtn.textContent = "⚠ Music unavailable";
    }
  });

  photoModalAudio.addEventListener("ended", resetPhotoPlayButton);

  closePhotoModal.addEventListener("click", closePhotoModalHandler);
  photoModal.addEventListener("click", (e) => {
    if (e.target === photoModal) closePhotoModalHandler();
  });
}

// ------------------------------
// Reusable gift rendering system
// ------------------------------

const giftRenderers = {
  lily: renderLilyGift,
  letter: renderLetterGift,
  wishjar: renderWishJarGift,
};

function initGiftGallery() {
  giftRow.addEventListener("click", (event) => {
    const box = event.target.closest(".gift-box");
    if (!box) return;

    box.classList.add("open");
    const giftName = box.dataset.gift;
    const render = giftRenderers[giftName];
    if (render) render();
  });
}

// The flower's core anchor point — every petal, the stem tip, and the
// center all meet here so blooming animations scale/rotate around a
// single shared origin instead of drifting apart.
const LILY_CENTER_X = 180;
const LILY_CENTER_Y = 214;

function renderLilyGift() {
  giftDisplay.innerHTML = `
    <div class="lily-wrap detailed-lily-wrap">
      <h3>🌸 Lilium Flower Gift</h3>
      <svg class="detailed-lily blooming" viewBox="0 0 360 420" role="img" aria-label="Detailed animated tiger lily flower blooming open">
        <defs>
          <linearGradient id="stemGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7fcf88" />
            <stop offset="100%" stop-color="#4d9a63" />
          </linearGradient>
          <radialGradient id="petalGradMain" cx="50%" cy="35%" r="72%">
            <stop offset="0%" stop-color="#ffd6e8" />
            <stop offset="42%" stop-color="#ff9bc5" />
            <stop offset="100%" stop-color="#f27daf" />
          </radialGradient>
          <radialGradient id="petalGradSoft" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#ffe4ee" />
            <stop offset="55%" stop-color="#ffb4d2" />
            <stop offset="100%" stop-color="#f79fc6" />
          </radialGradient>
          <linearGradient id="filamentGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f7e79b" />
            <stop offset="100%" stop-color="#d6b85d" />
          </linearGradient>
          <linearGradient id="antherGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b46a2c" />
            <stop offset="100%" stop-color="#7f3f11" />
          </linearGradient>
          <filter id="sparkleGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g class="lily-stem-group">
          <path class="lily-stem draw" d="M180 380 C176 320, 176 262, ${LILY_CENTER_X} ${LILY_CENTER_Y}" fill="none" stroke="url(#stemGrad)" stroke-width="10" stroke-linecap="round" />
          <path class="lily-leaf leaf-left" d="M178 312 C138 298, 112 267, 100 227 C133 241, 161 264, 181 298 Z" fill="#4f9d64" />
          <path class="lily-leaf leaf-right" d="M183 334 C221 322, 247 294, 265 256 C229 268, 203 294, 181 322 Z" fill="#5eb576" />
        </g>

        <g class="lily-flower-core">
          <g class="petal-group petal-back">
            <path class="petal-shape petal-b1" d="M180 214 C132 182, 112 130, 132 86 C167 98, 190 136, 188 198 Z" fill="url(#petalGradSoft)" />
            <path class="petal-shape petal-b2" d="M180 214 C226 182, 250 132, 232 88 C194 100, 172 138, 172 198 Z" fill="url(#petalGradSoft)" />
            <path class="petal-shape petal-b3" d="M180 214 C134 230, 96 222, 70 192 C103 166, 142 166, 176 196 Z" fill="url(#petalGradSoft)" />
          </g>

          <g class="petal-group petal-front">
            <path class="petal-shape petal-f1" d="M180 214 C122 250, 82 246, 56 214 C90 184, 132 184, 178 204 Z" fill="url(#petalGradMain)" />
            <path class="petal-shape petal-f2" d="M180 214 C238 252, 278 246, 302 214 C268 184, 226 184, 182 204 Z" fill="url(#petalGradMain)" />
            <path class="petal-shape petal-f3" d="M180 214 C174 275, 146 306, 114 304 C110 260, 132 232, 172 210 Z" fill="url(#petalGradMain)" />
          </g>

          <g class="freckles" fill="#c73f6f" opacity="0.75">
            <circle cx="152" cy="190" r="2.1" /> <circle cx="160" cy="184" r="1.8" /> <circle cx="168" cy="194" r="2.2" />
            <circle cx="142" cy="202" r="1.9" /> <circle cx="149" cy="210" r="1.7" /> <circle cx="159" cy="205" r="1.6" />
            <circle cx="205" cy="188" r="2.2" /> <circle cx="214" cy="196" r="2.0" /> <circle cx="221" cy="204" r="1.8" />
            <circle cx="195" cy="200" r="1.7" /> <circle cx="202" cy="209" r="1.5" /> <circle cx="210" cy="214" r="1.7" />
            <circle cx="176" cy="238" r="1.8" /> <circle cx="168" cy="246" r="1.5" /> <circle cx="186" cy="248" r="1.6" />
            <circle cx="142" cy="218" r="1.4" /> <circle cx="222" cy="220" r="1.4" />
          </g>

          <g class="stamen-group">
            <g class="stamen s1"><path d="M180 214 C186 196, 194 182, 204 170" stroke="url(#filamentGrad)" stroke-width="3.2" fill="none" /><ellipse cx="208" cy="168" rx="7" ry="4" fill="url(#antherGrad)" /></g>
            <g class="stamen s2"><path d="M180 214 C170 198, 161 184, 154 170" stroke="url(#filamentGrad)" stroke-width="3.2" fill="none" /><ellipse cx="150" cy="168" rx="7" ry="4" fill="url(#antherGrad)" /></g>
            <g class="stamen s3"><path d="M180 214 C183 194, 182 178, 180 164" stroke="url(#filamentGrad)" stroke-width="3.2" fill="none" /><ellipse cx="180" cy="160" rx="7" ry="4" fill="url(#antherGrad)" /></g>
            <g class="stamen s4"><path d="M180 214 C192 202, 206 193, 222 187" stroke="url(#filamentGrad)" stroke-width="3.2" fill="none" /><ellipse cx="226" cy="186" rx="7" ry="4" fill="url(#antherGrad)" /></g>
            <g class="stamen s5"><path d="M180 214 C168 204, 154 196, 138 190" stroke="url(#filamentGrad)" stroke-width="3.2" fill="none" /><ellipse cx="134" cy="188" rx="7" ry="4" fill="url(#antherGrad)" /></g>
          </g>

          <g class="lily-center" filter="url(#sparkleGlow)">
            <circle cx="180" cy="214" r="10" fill="#ffd772" />
            <circle cx="180" cy="214" r="5" fill="#ffe9a6" />
          </g>
        </g>

        <g class="sparkles">
          <circle class="sp sp1" cx="110" cy="142" r="2.2" />
          <circle class="sp sp2" cx="248" cy="160" r="1.8" />
          <circle class="sp sp3" cx="214" cy="262" r="2" />
          <circle class="sp sp4" cx="132" cy="252" r="1.7" />
        </g>
      </svg>
      <p>A lily for Averyiana — as graceful and rare as you.</p>
    </div>
  `;
}

function renderLetterGift() {
  giftDisplay.innerHTML = `
    <div>
      <h3>💌 Letter of Thankfulness Gift</h3>
      <button class="btn" id="open-letter">Open Letter</button>
    </div>
  `;

  const openLetterBtn = document.getElementById("open-letter");
  openLetterBtn.addEventListener("click", showLetterModal);
}

function showLetterModal() {
  letterModal.classList.remove("hidden");
  letterLines.innerHTML = "";

  const lines = [
    "Dear Averyiana,",
    "Thank you for your warmth, your laughter, and your beautiful heart.",
    "The world is better because you are in it.",
    "May this year wrap you in joy, wonder, and endless love.",
    "Happy Birthday, always. 💖",
  ];

  lines.forEach((line, index) => {
    setTimeout(() => {
      const p = document.createElement("p");
      p.textContent = line;
      p.style.opacity = "0";
      p.style.transform = "translateY(10px)";
      p.style.transition = "all 600ms ease";
      letterLines.appendChild(p);

      requestAnimationFrame(() => {
        p.style.opacity = "1";
        p.style.transform = "translateY(0)";
      });
    }, index * 750);
  });
}

function renderWishJarGift() {
  giftDisplay.innerHTML = `
    <div class="wish-jar">
      <h3>✨ Wish Jar</h3>
      <p>Tap the jar to release glowing wishes.</p>
      <svg id="wish-jar-svg" viewBox="0 0 240 280" role="img" aria-label="Wish jar with floating lights">
        <rect x="82" y="20" width="76" height="24" rx="8" fill="#d5c4ff" />
        <rect x="52" y="40" width="136" height="190" rx="28" fill="rgba(255,255,255,0.3)" stroke="#b89cff" stroke-width="4" />
      </svg>
    </div>
  `;

  const jar = document.getElementById("wish-jar-svg");
  jar.addEventListener("click", () => spawnJarLights(jar, 16));
}

function spawnJarLights(svg, count) {
  for (let i = 0; i < count; i++) {
    const orb = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    orb.setAttribute("cx", String(70 + Math.random() * 100));
    orb.setAttribute("cy", String(200 + Math.random() * 20));
    orb.setAttribute("r", String(2 + Math.random() * 4));
    orb.setAttribute("fill", "#fff5a5");
    orb.style.filter = "drop-shadow(0 0 6px #ffe98c)";

    svg.appendChild(orb);

    const rise = orb.animate(
      [
        { transform: "translateY(0)", opacity: 0.9 },
        { transform: `translateY(-${100 + Math.random() * 70}px)`, opacity: 0 },
      ],
      {
        duration: 1400 + Math.random() * 700,
        easing: "ease-out",
      }
    );

    rise.onfinish = () => orb.remove();
  }
}

closeLetter.addEventListener("click", () => letterModal.classList.add("hidden"));
letterModal.addEventListener("click", (e) => {
  if (e.target === letterModal) letterModal.classList.add("hidden");
});

celebrateBtn.addEventListener("click", () => {
  launchConfetti(180);
  revealMainContent();
});

initBalloons();
initCandles();
initAwesomeYears();
initMusicToggle();
initGiftGallery();
initPhotoGallery();
initPhotoModal();
