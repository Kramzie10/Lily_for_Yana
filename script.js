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

function initCandles(total = 5) {
  let blownOut = 0;

  for (let i = 0; i < total; i++) {
    const candle = document.createElement("button");
    candle.className = "candle";
    candle.style.left = `${90 + i * 42}px`;
    candle.setAttribute("aria-label", `Candle ${i + 1}`);

    const flame = document.createElement("span");
    flame.className = "flame";
    candle.appendChild(flame);

    candle.addEventListener("click", () => {
      if (!flame.isConnected) return;

      flame.remove();
      createSmoke(candle);
      blownOut += 1;

      if (blownOut === total) {
        wishMessage.classList.add("show");
        launchConfetti(240);
      }
    });

    candlesContainer.appendChild(candle);
  }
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

function renderLilyGift() {
  giftDisplay.innerHTML = `
    <div class="lily-wrap">
      <h3>🌸 Lilium Flower Gift</h3>
      <svg viewBox="0 0 220 300" role="img" aria-label="Animated lilium flower">
        <path class="draw" d="M110 270 C108 220, 108 180, 110 120" stroke="#4d9a63" stroke-width="6" fill="none" />
        <ellipse class="petal" cx="110" cy="110" rx="20" ry="50" fill="#ff8bb8" style="animation-delay:0.2s" />
        <ellipse class="petal" cx="92" cy="116" rx="16" ry="42" fill="#ffa2c6" transform="rotate(-24 92 116)" style="animation-delay:0.4s" />
        <ellipse class="petal" cx="128" cy="116" rx="16" ry="42" fill="#ffa2c6" transform="rotate(24 128 116)" style="animation-delay:0.6s" />
        <circle class="petal" cx="110" cy="112" r="9" fill="#ffdb5d" style="animation-delay:0.8s" />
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
