const root = document.documentElement;
const themeButtons = document.querySelectorAll('[data-theme]');
function setTheme(dark) {
  root.dataset.color = dark ? 'dark' : 'light';
  themeButtons.forEach(button => button.setAttribute('aria-pressed', String(dark)));
}
try {
  setTheme(localStorage.getItem('portfolio-theme') === 'dark');
} catch {
  setTheme(false);
}
themeButtons.forEach(button => button.addEventListener('click', () => {
  const dark = root.dataset.color !== 'dark';
  setTheme(dark);
  try {
    localStorage.setItem('portfolio-theme', root.dataset.color);
  } catch {
    // The current page still supports switching themes without storage.
  }
}));

const menu = document.getElementById('menu');
const menuClose = menu.querySelector('[data-close]');
menuClose.autofocus = true;
const menuTrigger = document.querySelector('[data-open]');
const mobile = matchMedia('(max-width: 1050px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let menuAnimation;

menuTrigger.addEventListener('click', () => {
  menu.showModal();
  menuTrigger.setAttribute('aria-expanded', 'true');
  if (!reduceMotion.matches) {
    menuAnimation = menu.animate([
      { opacity: 0, transform: 'translateY(-8px)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 230, easing: 'ease-out' });
  }
});

function closeMenu() {
  const opacity = getComputedStyle(menu).opacity;
  const transform = getComputedStyle(menu).transform;
  menuAnimation?.cancel();
  if (reduceMotion.matches || !mobile.matches) {
    menu.close();
    return;
  }
  menuAnimation = menu.animate([
    { opacity, transform },
    { opacity: 0, transform: 'translateY(-8px)' }
  ], { duration: 170, easing: 'ease-in', fill: 'forwards' });
  menuAnimation.onfinish = () => menu.close();
}

menuClose.addEventListener('click', closeMenu);
menu.addEventListener('cancel', event => {
  event.preventDefault();
  closeMenu();
});
menu.addEventListener('close', () => {
  menuAnimation?.cancel();
  menuTrigger.setAttribute('aria-expanded', 'false');
});
mobile.addEventListener('change', () => {
  if (!mobile.matches && menu.open) menu.close();
});

const catalog = document.querySelector('[data-catalog]');
if (catalog) {
  const previous = document.querySelector('[data-prev]');
  const next = document.querySelector('[data-next]');
  const updateControls = () => {
    previous.disabled = catalog.scrollLeft < 2;
    next.disabled = catalog.scrollLeft + catalog.clientWidth >= catalog.scrollWidth - 2;
  };
  const scroll = direction => {
    const gap = parseFloat(getComputedStyle(catalog).columnGap);
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    catalog.scrollBy({left: direction * (catalog.clientWidth + gap), behavior});
  };
  previous.addEventListener('click', () => scroll(-1));
  next.addEventListener('click', () => scroll(1));
  catalog.addEventListener('scroll', updateControls, {passive: true});
  new ResizeObserver(updateControls).observe(catalog);
  updateControls();
}

const projectDialog = document.querySelector('.project-dialog');
if (projectDialog) {
  document.querySelectorAll('[data-project]').forEach(button => {
    button.addEventListener('click', () => projectDialog.showModal());
  });
  projectDialog.querySelector('[data-project-close]').addEventListener('click', () => projectDialog.close());
}

if (catalog) {
  new ResizeObserver(() => {
    catalog.parentElement.style.setProperty('--catalog-height', catalog.offsetHeight + 'px');
  }).observe(catalog);
}

const consentBanner = document.querySelector('.cookie-banner');
const consentKey = 'portfolio-analytics-consent-v6';
let consent;
try {
  consent = localStorage.getItem(consentKey);
} catch {
  // The banner can still be dismissed for the current page.
}

consentBanner.hidden = consent === 'on' || consent === 'off';

const settings = document.querySelector('[data-cookie-settings]');
settings?.addEventListener('click', () => {
  consentBanner.hidden = false;
  consentBanner.querySelector('[data-consent]').focus();
});
consentBanner.querySelectorAll('[data-consent]').forEach(button => button.addEventListener('click', () => {
  try {
    localStorage.setItem(consentKey, button.dataset.consent);
  } catch {
    // When storage is unavailable, the choice applies to this page only.
  }
  consentBanner.hidden = true;
  settings?.focus();
}));


if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const blocks = document.querySelectorAll(
    '.project-card, .showcase .tile, .about-photo, .about-exp, .about-end, ' +
    '.review, .feedback-photo, .case-screen section, .case-figure, .case-hero, .privacy-layout section'
  );
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      if (!reduceMotion.matches && !target.matches(':focus-within')) {
        target.animate([
          { opacity: .35, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 440, easing: 'cubic-bezier(.2,.7,.25,1)' });
      }
      reveal.unobserve(target);
    });
  });
  blocks.forEach(block => {
    if (block.getBoundingClientRect().top >= window.innerHeight) reveal.observe(block);
  });
}

const caseNav = document.querySelector('.case-nav');
if (caseNav) {
  function updateCaseLocation() {
    const current = location.hash || '#case-overview';
    caseNav.querySelectorAll('a').forEach(link => {
      if (link.hash === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', updateCaseLocation);
  updateCaseLocation();
}

const caseTrack = document.querySelector('.case-nav-track');
if (caseTrack) {
  const previousSection = document.querySelector('.case-nav-scroll[data-direction="left"]');
  const nextSection = document.querySelector('.case-nav-scroll[data-direction="right"]');

  function updateCaseScroll() {
    const remaining = caseTrack.scrollWidth - caseTrack.clientWidth - caseTrack.scrollLeft;
    previousSection.hidden = caseTrack.scrollLeft <= 2;
    nextSection.hidden = caseTrack.scrollWidth <= caseTrack.clientWidth + 2;
    nextSection.disabled = remaining <= 2;
  }

  function scrollCaseTrack(direction) {
    const behavior = reduceMotion.matches ? 'instant' : 'smooth';
    caseTrack.scrollBy({left:direction * Math.max(80, caseTrack.parentElement.clientWidth - 88), behavior});
  }

  previousSection.addEventListener('click', () => scrollCaseTrack(-1));
  nextSection.addEventListener('click', () => scrollCaseTrack(1));
  caseTrack.addEventListener('scroll', updateCaseScroll, {passive:true});
  new ResizeObserver(updateCaseScroll).observe(caseTrack);
  updateCaseScroll();
}
