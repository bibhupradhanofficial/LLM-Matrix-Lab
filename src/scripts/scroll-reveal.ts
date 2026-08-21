/**
 * scroll-reveal.ts
 * Lightweight, zero-dependency interactive motion and viewport reveal engine for LLM Matrix Lab.
 * Conforms to WCAG prefers-reduced-motion and Astro View Transitions lifecycle.
 */

function setupScrollReveal() {
  // Check if reduced motion is requested
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealElements = document.querySelectorAll(
    ".reveal-init, .reveal-scale-init, [data-reveal]"
  );

  if (prefersReduced) {
    revealElements.forEach((el) => {
      el.classList.add("reveal-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      rootMargin: "0px 0px -40px 0px",
      threshold: 0.08,
    }
  );

  revealElements.forEach((el) => {
    // If element is already above the viewport or in view initially
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add("reveal-visible");
    } else {
      observer.observe(el);
    }
  });
}

function setupLuminousCards() {
  const cards = document.querySelectorAll<HTMLElement>(".luminous-card, [data-luminous]");

  cards.forEach((card) => {
    card.addEventListener("pointermove", (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
      card.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
    });
  });
}

function setupNumericCounters() {
  const counters = document.querySelectorAll<HTMLElement>("[data-counter-target]");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  counters.forEach((counter) => {
    const targetStr = counter.getAttribute("data-counter-target");
    if (!targetStr) return;
    const target = parseFloat(targetStr);
    if (isNaN(target)) return;

    if (prefersReduced) {
      counter.textContent = target.toLocaleString();
      return;
    }

    let started = false;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started) {
            started = true;
            obs.unobserve(counter);
            animateCount(counter, target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(counter);
  });
}

function animateCount(element: HTMLElement, target: number, duration: number = 1000) {
  const startTime = performance.now();
  const startVal = 0;

  function update(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Smooth ease out cubic
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const currentVal = Math.round(startVal + (target - startVal) * easeProgress);

    element.textContent = currentVal.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = target.toLocaleString();
    }
  }

  requestAnimationFrame(update);
}

// Global initialization helper
export function initInteractiveMotion() {
  setupScrollReveal();
  setupLuminousCards();
  setupNumericCounters();
}

// Initialize on initial page load and Astro view transitions
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initInteractiveMotion);
  document.addEventListener("astro:page-load", initInteractiveMotion);
}
