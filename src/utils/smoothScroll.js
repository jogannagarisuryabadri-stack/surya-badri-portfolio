let lenis = null;
let lockCount = 0;

const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

export function registerLenis(instance) {
  lenis = instance;
  if (lenis && lockCount > 0) lenis.stop();
}

function resolveTop(target) {
  if (typeof target === 'number') return target;
  const element = typeof target === 'string' ? document.querySelector(target) : target;
  if (!element) return null;
  const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  // Measured against the real scroll position rather than Lenis's internal one, so the target
  // stays exact even if a native scroll (find-in-page, focus) happened mid-glide
  return element.getBoundingClientRect().top + window.scrollY - margin;
}

/**
 * Scrolls to a selector ("#work"), element, or pixel offset. Uses the Lenis
 * inertia engine when it is running, otherwise native smooth scrolling.
 */
export function scrollToTarget(target) {
  const top = resolveTop(target);
  if (top === null) return;

  if (lenis) {
    lenis.scrollTo(top, { duration: 1.5, easing: easeOutQuart });
    return;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
}

// Reference-counted so stacked overlays (preloader, drawer, modals) unlock in any order
export function lockScroll() {
  lockCount += 1;
  if (lockCount > 1) return;
  lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
}

export function unlockScroll() {
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount > 0) return;
  document.documentElement.style.overflow = '';
  lenis?.start();
}
