// Nav: transparent over hero, solid after scroll
const navbar = document.getElementById('navbar');
const hero   = document.getElementById('hero');
function updateNav() {
  // Pages without a hero (e.g. the photos page) keep the solid nav
  if (!hero) { navbar.classList.remove('over-hero'); return; }
  const heroBottom = hero.offsetHeight - 80;
  if (window.scrollY > heroBottom) {
    navbar.classList.remove('over-hero');
  } else {
    navbar.classList.add('over-hero');
  }
}
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// Mobile nav
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('nav-menu');
let navOpen = false;

function openNav() {
  navOpen = true;
  navMenu.style.cssText = [
    'display:flex', 'position:fixed', 'top:68px', 'left:0', 'right:0',
    'background:oklch(97% 0.012 240)', 'flex-direction:column',
    'padding:28px 32px', 'gap:22px',
    'border-top:1px solid oklch(88% 0.02 240)',
    'z-index:998', 'box-shadow:0 8px 24px rgba(18,101,255,0.10)'
  ].join(';');
  navMenu.querySelectorAll('a').forEach(a => {
    a.style.color = 'oklch(47% 0.22 255)';
    a.style.fontSize = '16px';
  });
  navToggle.setAttribute('aria-expanded', 'true');
  navToggle.setAttribute('aria-label', 'Close navigation menu');
}
function closeNav() {
  navOpen = false;
  navMenu.style.cssText = '';
  navMenu.querySelectorAll('a').forEach(a => {
    a.style.color = '';
    a.style.fontSize = '';
  });
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open navigation menu');
}
navToggle.addEventListener('click', () => navOpen ? closeNav() : openNav());
navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
document.addEventListener('click', e => {
  if (navOpen && !navMenu.contains(e.target) && !navToggle.contains(e.target)) closeNav();
});

// Scroll reveal
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = `${(i % 3) * 0.07}s`;
      entry.target.classList.add('visible');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Estimate form (home page only)
const contactForm = document.getElementById('contactForm');
if (contactForm) contactForm.addEventListener('submit', handleSubmit);

// Lightbox — every .gi button on the page opens it; arrows step through them
const lightbox   = document.getElementById('lightbox');
const lbImg      = document.getElementById('lightboxImg');
const galleryBtns = [...document.querySelectorAll('.gi')];
let lbIndex = 0;
let lbReturnFocus = null;

function showPhoto(i) {
  lbIndex = (i + galleryBtns.length) % galleryBtns.length;
  const img = galleryBtns[lbIndex].querySelector('img');
  lbImg.src = img.currentSrc || img.src;
  lbImg.alt = img.alt || '';
}
function openLightbox(i) {
  lbReturnFocus = document.activeElement;
  showPhoto(i);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  lightbox.querySelector('.lb-close').focus();
}
function closeLightbox() {
  if (!lightbox.classList.contains('open')) return;
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  if (lbReturnFocus) lbReturnFocus.focus();
}
galleryBtns.forEach((btn, i) => btn.addEventListener('click', () => openLightbox(i)));
lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox);
lightbox.querySelector('.lb-prev').addEventListener('click', () => showPhoto(lbIndex - 1));
lightbox.querySelector('.lb-next').addEventListener('click', () => showPhoto(lbIndex + 1));
// Click the dark backdrop (not the photo or buttons) to close
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft')  showPhoto(lbIndex - 1);
  if (e.key === 'ArrowRight') showPhoto(lbIndex + 1);
  // Keep keyboard focus inside the viewer's buttons
  if (e.key === 'Tab') {
    const btns = [...lightbox.querySelectorAll('button')];
    const at = btns.indexOf(document.activeElement);
    e.preventDefault();
    btns[(at + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
  }
});

// Form submit — sends to Formsubmit.co, stays on page, shows success state
async function handleSubmit(e) {
  e.preventDefault();
  const form    = e.target;
  const btn     = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');

  // Basic client-side validation
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  btn.textContent = 'Sending…';
  btn.disabled    = true;

  try {
    const res = await fetch('https://formsubmit.co/ajax/Chase@victoryasphaltservices.com', {
      method:  'POST',
      headers: { 'Accept': 'application/json' },
      body:    new FormData(form)
    });

    if (res.ok) {
      form.style.display    = 'none';
      success.style.display = 'flex';
      success.classList.add('visible');
      success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      btn.textContent = 'Send My Estimate Request';
      btn.disabled    = false;
      alert('Something went wrong. Please call us at (719) 393-5654 or email Chase@victoryasphaltservices.com directly.');
    }
  } catch {
    btn.textContent = 'Send My Estimate Request';
    btn.disabled    = false;
    alert('Network error. Please call us at (719) 393-5654 or email Chase@victoryasphaltservices.com directly.');
  }
}
