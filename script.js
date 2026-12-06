const welcomeScreen = document.querySelector("#welcome-screen");
const welcomeButton = document.querySelector("#welcome-button");
const celebration = document.querySelector("#celebration");
const canvas = document.querySelector("#confetti-canvas");
const context = canvas.getContext("2d");

const colors = ["#d8ac50", "#f1d58a", "#e16d5b", "#ffffff", "#5a71a6"];
const graduationTime = Date.parse("2026-12-11T00:00:00+03:00");
const graduationDayEnd = Date.parse("2026-12-12T00:00:00+03:00");
let particles = [];
let animationFrame = null;

function updateCountdown() {
  const now = Date.now();
  const remaining = Math.max(0, graduationTime - now);
  const totalSeconds = Math.floor(remaining / 1000);
  const values = {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
  const status = now < graduationTime
    ? "Graduation day · 11 December 2026"
    : now < graduationDayEnd
      ? "It's graduation day! Congratulations, Nobo!"
      : "Congratulations, graduate!";
  const surpriseAccessible = now >= graduationTime && now < graduationDayEnd;

  welcomeButton.disabled = !surpriseAccessible;
  welcomeButton.setAttribute(
    "aria-label",
    surpriseAccessible
      ? "Open your graduation surprise"
      : now < graduationTime
        ? "Your surprise opens on 11 December 2026"
        : "The surprise was only available on 11 December 2026"
  );
  welcomeButton.querySelector("[data-button-label]").textContent = surpriseAccessible
    ? "Open my surprise"
    : now < graduationTime
      ? "Opens on graduation day"
      : "Surprise day has passed";

  document.querySelectorAll("[data-countdown]").forEach((countdown) => {
    Object.entries(values).forEach(([unit, value]) => {
      const element = countdown.querySelector(`[data-unit="${unit}"]`);
      element.textContent = unit === "days" ? String(value) : String(value).padStart(2, "0");
    });

    countdown.querySelector("[data-countdown-status]").textContent = status;
  });
}

function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * scale;
  canvas.height = window.innerHeight * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
}

function createCannon(side) {
  const originX = side === "left" ? window.innerWidth * 0.12 : window.innerWidth * 0.88;
  const originY = window.innerHeight * 0.82;

  for (let index = 0; index < 150; index += 1) {
    const angle = side === "left"
      ? -Math.PI * (0.12 + Math.random() * 0.35)
      : -Math.PI * (0.65 + Math.random() * 0.35);
    const speed = 8 + Math.random() * 11;

    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 0.28 + Math.random() * 0.12,
      drag: 0.985,
      size: 5 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.25,
      shape: Math.random() > 0.72 ? "circle" : "rectangle",
      life: 180 + Math.random() * 70,
    });
  }
}

function animateConfetti() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((particle) => particle.life > 0);

  particles.forEach((particle) => {
    particle.vx *= particle.drag;
    particle.vy = particle.vy * particle.drag + particle.gravity;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.rotation += particle.rotationSpeed;
    particle.life -= 1;

    context.save();
    context.translate(particle.x, particle.y);
    context.rotate(particle.rotation);
    context.globalAlpha = Math.min(1, particle.life / 35);
    context.fillStyle = particle.color;

    if (particle.shape === "circle") {
      context.beginPath();
      context.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillRect(
        -particle.size / 2,
        -particle.size / 3,
        particle.size,
        particle.size * 0.66
      );
    }

    context.restore();
  });

  if (particles.length > 0) {
    animationFrame = requestAnimationFrame(animateConfetti);
  } else {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    animationFrame = null;
  }
}

function launchConfetti() {
  createCannon("left");
  createCannon("right");

  window.setTimeout(() => createCannon("left"), 180);
  window.setTimeout(() => createCannon("right"), 180);

  if (!animationFrame) {
    animateConfetti();
  }
}

welcomeButton.addEventListener("click", () => {
  const now = Date.now();
  if (now < graduationTime || now >= graduationDayEnd) {
    return;
  }

  welcomeScreen.classList.add("is-opening");
  celebration.classList.add("is-visible");
  celebration.setAttribute("aria-hidden", "false");
  launchConfetti();

  window.setTimeout(() => {
    welcomeScreen.hidden = true;
  }, 720);
});

document.querySelectorAll("[data-photo]").forEach((image) => {
  const placeholder = image.parentElement.querySelector(".portrait-placeholder");

  const showPhoto = () => {
    if (placeholder) {
      placeholder.hidden = true;
    }
  };

  const showPlaceholder = () => {
    image.style.display = "none";
    if (placeholder) {
      placeholder.hidden = false;
    }
  };

  image.addEventListener("load", showPhoto);
  image.addEventListener("error", showPlaceholder);

  if (image.complete) {
    if (image.naturalWidth === 0) {
      showPlaceholder();
    } else {
      showPhoto();
    }
  }
});

resizeCanvas();
updateCountdown();
window.setInterval(updateCountdown, 1000);
window.addEventListener("resize", resizeCanvas);
