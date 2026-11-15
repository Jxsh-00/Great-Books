document.documentElement.classList.add('js');

const siteLoader = document.querySelector('#site-loader');
let loaderHidden = false;
function hideSiteLoader() {
  if (!siteLoader || loaderHidden) return;
  loaderHidden = true;
  siteLoader.classList.add('is-loaded');
  siteLoader.setAttribute('aria-hidden', 'true');
  window.setTimeout(() => siteLoader.remove(), 650);
}
if (siteLoader) {
  window.addEventListener('load', () => window.setTimeout(hideSiteLoader, 450), { once: true });
  window.setTimeout(hideSiteLoader, 4000);
  if (document.readyState === 'complete') window.setTimeout(hideSiteLoader, 450);
}

const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
const siteHeader = document.querySelector('.site-header');
const progressBar = document.querySelector('#reading-progress');
const progressLabel = document.querySelector('#scroll-percentage');
const story = document.querySelector('#story');
const storyBoat = document.querySelector('#story-boat');
const storyTrack = document.querySelector('.story-boat-track');
const storyRoute = document.querySelector('#story-route-path');
const navLinks = [...document.querySelectorAll('.desktop-nav a, .mobile-nav a, .header-cta')];

let scrollFrame = 0;

function updateWaterwayScroll() {
  scrollFrame = 0;
  const scrollY = window.pageYOffset || document.documentElement.scrollTop;
  const viewportHeight = window.innerHeight;
  const documentHeight = document.documentElement.scrollHeight - viewportHeight;
  const totalProgress = documentHeight > 0 ? Math.min(Math.max(scrollY / documentHeight, 0), 1) : 0;

  if (progressBar) progressBar.style.width = `${(totalProgress * 100).toFixed(1)}%`;
  if (progressLabel) {
    const percent = Math.round(totalProgress * 100);
    progressLabel.textContent = `${percent}%`;
    progressLabel.setAttribute('aria-valuenow', String(percent));
    progressLabel.setAttribute('aria-valuetext', `${percent} percent`);
  }
  siteHeader?.classList.toggle('is-scrolled', scrollY > 20);

  if (story && storyBoat) {
    const storyBounds = story.getBoundingClientRect();
    const storyTop = storyBounds.top + scrollY;
    const storyCenter = scrollY + viewportHeight * 0.5;
    const progress = Math.min(Math.max((storyCenter - storyTop) / Math.max(story.offsetHeight, 1), 0), 1);
    const motionProgress = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : progress;
    if (storyRoute && storyTrack) {
      const routeLength = storyRoute.getTotalLength();
      const point = storyRoute.getPointAtLength(routeLength * motionProgress);
      const width = storyTrack.clientWidth;
      const height = storyTrack.clientHeight;
      storyBoat.style.left = `${point.x / 140 * width}px`;
      storyBoat.style.top = `${point.y / 1000 * height}px`;
      const heading = 180 + Math.sin(motionProgress * Math.PI * 4) * 2;
      storyBoat.style.transform = `translate(-50%, -50%) rotate(${heading}deg)`;
    }
  }

  const readingSections = [...document.querySelectorAll('.waterway-card[id], #sources')];
  const currentSection = readingSections
    .filter((section) => section.getBoundingClientRect().top <= 150)
    .at(-1);
  const sectionLinks = {
    symbols: '#motifs',
    conventions: '#reading',
  };
  const currentHref = currentSection
    ? (sectionLinks[currentSection.id] || `#${currentSection.id}`)
    : '';

  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute('href') === currentHref;
    if (isCurrent) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function requestScrollUpdate() {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(updateWaterwayScroll);
}

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate, { passive: true });
window.addEventListener('load', updateWaterwayScroll, { once: true });
updateWaterwayScroll();

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  if (mobileNav) mobileNav.hidden = isOpen;
});

mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileNav.hidden = true;
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open menu');
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileNav && !mobileNav.hidden) {
    mobileNav.hidden = true;
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open menu');
    menuToggle?.focus();
  }
});

const revealTargets = document.querySelectorAll(
  '.intro-grid, .story-strip, .world-grid, .section-heading-row, .people-grid, .plotline, .plot-steps, .analysis-layout, .analysis-list, .motif-head, .motif-grid, .symbol-layout, .symbol-stack, .convention-grid, .convention-notes, .today-grid, .today-points, .conclusion, .source-list',
);

const staggerTargets = '.people-grid, .plot-steps, .analysis-list, .motif-grid, .symbol-stack, .convention-notes, .today-points, .source-list';

revealTargets.forEach((element) => {
  element.classList.add('reveal');
  if (element.matches(staggerTargets)) {
    element.classList.add('reveal-stagger');
    [...element.children].forEach((child, index) => child.style.setProperty('--reveal-index', index));
  }
});

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  revealTargets.forEach((element) => revealObserver.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add('is-visible'));
}
