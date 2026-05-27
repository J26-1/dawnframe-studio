const loader = document.querySelector("[data-loader]");
const loaderCount = document.querySelector("[data-loader-count]");
const loaderFill = document.querySelector("[data-loader-fill]");
const cursor = document.querySelector(".cursor");
const cursorDot = document.querySelector(".cursor__dot");
const cursorRing = document.querySelector(".cursor__ring");
const transitionGrid = document.querySelector("[data-transition-grid]");
const header = document.querySelector("[data-header]");
const canvas = document.querySelector("[data-kinetic-canvas]");
const context = canvas?.getContext("2d");
const wordField = document.querySelector("[data-word-field]");
const words = wordField ? [...wordField.querySelectorAll("span")] : [];
const manifesto = document.querySelector("[data-manifesto]");
const manifestoLines = manifesto ? [...manifesto.querySelectorAll("h2")] : [];
const archive = document.querySelector("[data-archive]");
const archiveItems = archive ? [...archive.querySelectorAll(".archive-item")] : [];
const archivePreview = archive?.querySelector(".archive-preview");
const archiveImage = archive?.querySelector("[data-archive-image]");
const archiveType = archive?.querySelector("[data-archive-type]");
const archiveTitle = archive?.querySelector("[data-archive-title]");
const archiveMeta = archive?.querySelector("[data-archive-meta]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const pointer = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  ringX: window.innerWidth / 2,
  ringY: window.innerHeight / 2,
};

let wordTick = 0;
let particles = [];
let activeArchiveIndex = 0;

document.body.classList.add("is-loading");

if (transitionGrid) {
  for (let index = 0; index < 80; index += 1) {
    const block = document.createElement("span");
    block.style.setProperty("--i", index);
    transitionGrid.append(block);
  }
}

manifestoLines.forEach((line) => {
  const text = line.textContent.trim();
  line.textContent = "";
  [...text].forEach((letter) => {
    const span = document.createElement("span");
    span.textContent = letter === " " ? "\u00a0" : letter;
    line.append(span);
  });
});

window.addEventListener("load", () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  let progress = 0;
  const timer = window.setInterval(() => {
    progress += Math.ceil((100 - progress) * 0.12);
    progress = Math.min(progress, 100);
    loaderCount.textContent = String(progress).padStart(2, "0");
    loaderFill.style.width = `${progress}%`;

    if (progress === 100) {
      window.clearInterval(timer);
      triggerTransition();
      window.setTimeout(() => {
        loader.classList.add("is-hidden");
        document.body.classList.remove("is-loading");
      }, 340);
    }
  }, 44);
});

window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});

document.querySelectorAll("a, button, summary, .magnetic").forEach((target) => {
  target.addEventListener("mouseenter", () => cursor?.classList.add("is-active"));
  target.addEventListener("mouseleave", () => cursor?.classList.remove("is-active"));
});

function triggerTransition() {
  if (!transitionGrid) {
    return;
  }

  transitionGrid.classList.remove("is-active");
  void transitionGrid.offsetWidth;
  transitionGrid.classList.add("is-active");
  window.setTimeout(() => transitionGrid.classList.remove("is-active"), 900);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href");
    const target = id && id !== "#" ? document.querySelector(id) : null;
    if (!target) {
      return;
    }

    event.preventDefault();
    triggerTransition();
    window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 180);
  });
});

archiveItems.forEach((item, index) => {
  item.addEventListener("pointerenter", () => updateArchivePreview(index));
  item.addEventListener("focus", () => updateArchivePreview(index));
});

function updateArchivePreview(index) {
  const item = archiveItems[index];
  if (!item || index === activeArchiveIndex) {
    return;
  }

  activeArchiveIndex = index;
  archiveItems.forEach((entry, entryIndex) => entry.classList.toggle("is-active", entryIndex === index));

  if (!archiveImage || !archiveTitle || !archiveType || !archiveMeta) {
    return;
  }

  archivePreview?.classList.add("is-switching");
  window.setTimeout(() => {
    archiveImage.src = item.dataset.image || archiveImage.src;
    archiveType.textContent = item.dataset.type || "";
    archiveTitle.textContent = item.dataset.title || item.querySelector("strong")?.textContent || "";
    archiveMeta.textContent = item.dataset.meta || "";
    archivePreview?.classList.remove("is-switching");
  }, 140);
}

function animateCursor() {
  pointer.ringX += (pointer.x - pointer.ringX) * 0.14;
  pointer.ringY += (pointer.y - pointer.ringY) * 0.14;

  if (cursorDot && cursorRing) {
    cursorDot.style.transform = `translate(${pointer.x}px, ${pointer.y}px) translate(-50%, -50%)`;
    cursorRing.style.transform = `translate(${pointer.ringX}px, ${pointer.ringY}px) translate(-50%, -50%)`;
  }

  window.requestAnimationFrame(animateCursor);
}

function resizeCanvas() {
  if (!canvas || !context) {
    return;
  }

  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * scale);
  canvas.height = Math.floor(window.innerHeight * scale);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(scale, 0, 0, scale, 0, 0);

  const count = Math.round(Math.min(Math.max(window.innerWidth / 24, 36), 76));
  particles = Array.from({ length: count }, (_, index) => ({
    x: (index * 149) % window.innerWidth,
    y: (index * 83) % window.innerHeight,
    vx: Math.sin(index) * 0.16,
    vy: Math.cos(index * 1.7) * 0.16,
    r: 0.6 + (index % 3) * 0.35,
  }));
}

function drawCanvas() {
  if (!context || !canvas) {
    return;
  }

  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  context.fillStyle = "rgba(40, 40, 36, 0.55)";
  context.strokeStyle = "rgba(40, 40, 36, 0.15)";
  context.lineWidth = 1;

  particles.forEach((particle, index) => {
    particle.x += particle.vx + (pointer.x / window.innerWidth - 0.5) * 0.035;
    particle.y += particle.vy + (pointer.y / window.innerHeight - 0.5) * 0.035;

    if (particle.x < -12) particle.x = window.innerWidth + 12;
    if (particle.x > window.innerWidth + 12) particle.x = -12;
    if (particle.y < -12) particle.y = window.innerHeight + 12;
    if (particle.y > window.innerHeight + 12) particle.y = -12;

    context.beginPath();
    context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    context.fill();

    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const dx = particle.x - other.x;
      const dy = particle.y - other.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 110) {
        context.globalAlpha = (110 - distance) / 360;
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.stroke();
        context.globalAlpha = 1;
      }
    }
  });

  window.requestAnimationFrame(drawCanvas);
}

function animateWords() {
  if (!wordField || !words.length) {
    return;
  }

  wordTick += 0.007;
  const rect = wordField.getBoundingClientRect();
  const centerX = rect.width * 0.5;
  const centerY = rect.height * 0.47;
  const heroProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);

  words.forEach((word, index) => {
    const angle = wordTick + index * 0.55;
    const radiusX = Math.min(rect.width * 0.36, 560) + (index % 4) * 18;
    const radiusY = Math.min(rect.height * 0.28, 280) + (index % 3) * 14;
    const pointerShiftX = (pointer.x - window.innerWidth / 2) * 0.018;
    const pointerShiftY = (pointer.y - window.innerHeight / 2) * 0.012;
    const x = centerX + Math.cos(angle) * radiusX + pointerShiftX;
    const y = centerY + Math.sin(angle * 1.22) * radiusY + pointerShiftY + heroProgress * 120;
    const rotate = Math.sin(angle) * 10;
    const opacity = Math.max(0, 1 - heroProgress * 1.4);
    word.style.opacity = opacity.toFixed(3);
    word.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rotate}deg)`;
  });
}

function animateManifesto() {
  manifestoLines.forEach((line, index) => {
    const rect = line.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const distance = (center - window.innerHeight / 2) / window.innerHeight;
    const direction = index % 2 === 0 ? -1 : 1;
    const x = distance * direction * window.innerWidth * 0.28;
    const opacity = Math.max(0.28, 1 - Math.abs(distance) * 1.2);
    const scale = 1 + Math.max(0, 0.18 - Math.abs(distance) * 0.18);
    line.style.opacity = opacity.toFixed(3);
    line.style.transform = `translate3d(${x}px, 0, 0) scale(${scale})`;

    [...line.children].forEach((letter, letterIndex) => {
      const wave = Math.sin(Date.now() * 0.0016 + letterIndex * 0.35 + index) * 5;
      const lift = Math.max(0, Math.abs(distance) - 0.14) * 26;
      letter.style.transform = `translateY(${wave + lift}px)`;
      letter.style.opacity = String(Math.max(0.42, 1 - Math.abs(distance) * 1.5));
    });
  });
}

function animateScrollEffects() {
  const scrollY = window.scrollY;
  const heroWordmark = document.querySelector("[data-hero-wordmark]");

  header?.classList.toggle("is-scrolled", scrollY > window.innerHeight * 0.65);

  if (heroWordmark) {
    const heroProgress = Math.min(scrollY / Math.max(window.innerHeight, 1), 1);
    heroWordmark.style.transform = `translateY(${heroProgress * -90}px) scale(${1 + heroProgress * 0.08})`;
    heroWordmark.style.opacity = String(Math.max(0.12, 1 - heroProgress * 1.1));
  }

  document.querySelectorAll("[data-parallax]").forEach((item) => {
    const speed = Number(item.dataset.parallax || 0);
    item.style.transform = `translateY(${scrollY * speed}px)`;
  });

  animateArchive();

  animateWords();
  animateManifesto();
}

function animateArchive() {
  if (!archiveItems.length) {
    return;
  }

  let closestIndex = activeArchiveIndex;
  let closestDistance = Number.POSITIVE_INFINITY;

  archiveItems.forEach((item, index) => {
    const rect = item.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const distance = Math.abs(center - window.innerHeight / 2);
    const direction = index % 2 === 0 ? -1 : 1;
    const progress = (center - window.innerHeight / 2) / window.innerHeight;
    const x = window.innerWidth > 640 ? Math.max(-40, Math.min(40, progress * direction * 80)) : 0;
    item.style.transform = `translateX(${x}px)`;

    if (distance < closestDistance && rect.bottom > 80 && rect.top < window.innerHeight - 80) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  if (closestIndex !== activeArchiveIndex && closestDistance < window.innerHeight * 0.42) {
    updateArchivePreview(closestIndex);
  }
}

function animateMagnetic() {
  document.querySelectorAll(".magnetic").forEach((item) => {
    const rect = item.getBoundingClientRect();
    const inside =
      pointer.x >= rect.left &&
      pointer.x <= rect.right &&
      pointer.y >= rect.top &&
      pointer.y <= rect.bottom;

    if (!inside) {
      item.style.setProperty("--mx", "0px");
      item.style.setProperty("--my", "0px");
      item.style.transform = "";
      return;
    }

    const mx = (pointer.x - (rect.left + rect.width / 2)) * 0.12;
    const my = (pointer.y - (rect.top + rect.height / 2)) * 0.12;
    item.style.transform = `translate(${mx}px, ${my}px)`;
  });
}

function rafLoop() {
  if (!prefersReducedMotion) {
    animateScrollEffects();
    animateMagnetic();
  }
  window.requestAnimationFrame(rafLoop);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

if (!prefersReducedMotion) {
  animateCursor();
  drawCanvas();
  rafLoop();
} else {
  header?.classList.toggle("is-scrolled", window.scrollY > window.innerHeight * 0.65);
}
