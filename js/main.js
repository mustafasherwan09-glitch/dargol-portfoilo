/**
 * DARGOL LOGISTICS — Main JavaScript
 * Handles: Navbar, Side Menu, Counters, Scroll Reveal, Testimonials,
 * Interactive Network Map (Dubai, Erbil, Baghdad + Gateways), Survey, WhatsApp Quote
 */

'use strict';

/* ═══════════════════════════════════════════════
   NAVBAR SCROLL BEHAVIOR
   ═══════════════════════════════════════════════ */
const navbar = document.getElementById('mainNavbar');

function handleNavbarScroll() {
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll();

/* ═══════════════════════════════════════════════
   SIDE MENU
   ═══════════════════════════════════════════════ */
const sideMenu = document.getElementById('sideMenu');
const sideOverlay = document.getElementById('sideOverlay');

function openSideMenu() {
  sideMenu?.classList.add('is-open');
  sideOverlay?.classList.add('is-active');
  document.body.style.overflow = 'hidden';
}

function closeSideMenu() {
  sideMenu?.classList.remove('is-open');
  sideOverlay?.classList.remove('is-active');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSideMenu();
});

/* ═══════════════════════════════════════════════
   BACK TO TOP
   ═══════════════════════════════════════════════ */
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (backToTopBtn) {
    backToTopBtn.classList.toggle('is-visible', window.scrollY > 400);
  }
}, { passive: true });

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ═══════════════════════════════════════════════
   TOAST NOTIFICATION (CLEAN TEXT, NO ICONS)
   ═══════════════════════════════════════════════ */
let toastEl = null;
let toastTimer = null;

function showToast(message) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3400);
}

/* ═══════════════════════════════════════════════
   ANIMATED COUNTER
   ═══════════════════════════════════════════════ */
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target'), 10);
  if (Number.isNaN(target)) return;
  const suffix = el.getAttribute('data-suffix') || (target === 98 ? '%' : '+');
  const duration = 1400;
  const step = target / (duration / 16);
  let current = 0;

  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current).toLocaleString() + suffix;
    if (current >= target) clearInterval(timer);
  }, 16);
}

/* ═══════════════════════════════════════════════
   SCROLL REVEAL (Intersection Observer)
   ═══════════════════════════════════════════════ */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    revealEls.forEach(el => revealObs.observe(el));

    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const numEl = entry.target.querySelector('[data-target]');
          if (numEl) animateCounter(numEl);
          counterObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    document.querySelectorAll('.stat-card').forEach(el => counterObs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }
}

/* ═══════════════════════════════════════════════
   TESTIMONIAL CAROUSEL
   ═══════════════════════════════════════════════ */
let currentTestimonial = 0;
const testimonialCards = document.querySelectorAll('.testimonial-card');
const dotsContainer = document.getElementById('testDots');

function initTestimonials() {
  if (!testimonialCards.length || !dotsContainer) return;

  const isMobile = () => window.innerWidth < 768;
  const isTablet = () => window.innerWidth < 1024;

  function getVisible() {
    if (isMobile()) return 1;
    if (isTablet()) return 2;
    return 4;
  }

  const totalDots = Math.ceil(testimonialCards.length / getVisible());
  dotsContainer.innerHTML = '';
  for (let i = 0; i < totalDots; i++) {
    const dot = document.createElement('span');
    dot.className = 'test-dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => goToTestimonial(i);
    dotsContainer.appendChild(dot);
  }

  if (!isMobile() && !isTablet()) {
    testimonialCards.forEach(card => { card.style.display = 'flex'; });
    return;
  }

  const visible = getVisible();
  testimonialCards.forEach((card, idx) => {
    const show = idx >= currentTestimonial * visible && idx < (currentTestimonial + 1) * visible;
    card.style.display = show ? 'flex' : 'none';
  });
}

function goToTestimonial(index) {
  const isMobile = window.innerWidth < 768;
  const isTablet = window.innerWidth < 1024;
  if (!isMobile && !isTablet) return;

  const visible = isMobile ? 1 : 2;
  const max = Math.ceil(testimonialCards.length / visible) - 1;
  currentTestimonial = Math.max(0, Math.min(index, max));

  testimonialCards.forEach((card, idx) => {
    const show = idx >= currentTestimonial * visible && idx < (currentTestimonial + 1) * visible;
    card.style.display = show ? 'flex' : 'none';
  });
  document.querySelectorAll('.test-dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentTestimonial);
  });
}

function prevTestimonial() { goToTestimonial(currentTestimonial - 1); }
function nextTestimonial() { goToTestimonial(currentTestimonial + 1); }

/* ═══════════════════════════════════════════════
   INTERACTIVE REGIONAL NETWORK MAP (LEAFLET)
   Hubs: Dubai, Erbil, Baghdad (each clickable to Google Maps)
   Gateways: Erbil Airport, Baghdad Airport, Arar, Zaxo (Turkey)
   ═══════════════════════════════════════════════ */
const DARGOL_HUBS = {
  dubai: {
    code: 'DXB',
    tag: 'Hub 01 · UAE Origin',
    name: 'Dubai, UAE',
    coords: [25.2594, 55.3577],
    desc: 'Consolidation warehouse, air cargo dispatch, Jebel Ali sea freight, and GCC land departure.',
    mapsUrl: 'https://maps.app.goo.gl/whkS1Bkoqwfq3Xjy7'
  },
  erbil: {
    code: 'EBL',
    tag: 'Hub 02 · Kurdistan Region',
    name: 'Erbil, Iraq',
    coords: [36.2599, 44.0079],
    desc: 'Northern Iraq distribution hub, airport & Zaxo clearance coordination, and same-day last mile.',
    mapsUrl: 'https://maps.app.goo.gl/tRUMcHjYDeW3NMdX7'
  },
  baghdad: {
    code: 'BGW',
    tag: 'Hub 03 · Central & Federal Iraq',
    name: 'Baghdad, Iraq',
    coords: [33.2572, 44.4460],
    desc: 'Al-Dora / Al-Mamoon logistics hub handling Baghdad Airport clearance, Arar transit, and last mile.',
    mapsUrl: 'https://maps.app.goo.gl/duDwcBXe2q1AGfbj8'
  }
};

const DARGOL_GATEWAYS = [
  {
    code: 'EBL Airport',
    tag: 'Air Customs Clearance',
    name: 'Erbil International Airport',
    coords: [36.2376, 43.9632],
    desc: 'Pre-arrival air manifest filing, KRG customs clearance, and express release to Erbil last mile.'
  },
  {
    code: 'BGW Airport',
    tag: 'Air Customs Clearance',
    name: 'Baghdad International Airport',
    coords: [33.2625, 44.2346],
    desc: 'Federal air cargo brokerage, HS classification, and direct handover to Baghdad last-mile fleet.'
  },
  {
    code: 'Arar Crossing',
    tag: 'GCC ↔ Iraq Land Border',
    name: 'Arar Cross-Border Port',
    coords: [31.3667, 41.4480],
    desc: 'Overland customs clearance connecting Dubai & Saudi Arabia road corridors into Baghdad and Iraq.'
  },
  {
    code: 'Zaxo Crossing',
    tag: 'Turkey ↔ Iraq Land Border',
    name: 'Zaxo / Ibrahim Khalil Border',
    coords: [37.1436, 42.5678],
    desc: 'Two-way Turkey–Iraq cross-border customs brokerage feeding Erbil and nationwide distribution.'
  }
];

let corridorMapInstance = null;
const hubMarkers = {};

function initCorridorMap() {
  const mapEl = document.getElementById('corridorMap');
  if (!mapEl) return;

  if (typeof L === 'undefined') {
    mapEl.innerHTML = `
      <div style="padding:32px; display:grid; gap:12px;">
        <strong style="color:#0a2540;">Dargol Regional Network</strong>
        <p style="color:#425466; font-size:0.9rem;">Select any hub below to open directly in Google Maps:</p>
        <div style="display:flex; gap:12px; flex-wrap:wrap;">
          ${Object.values(DARGOL_HUBS).map(h => `<a class="btn btn--outline btn--sm" href="${h.mapsUrl}" target="_blank" rel="noopener noreferrer">${h.name} — Open in Google Maps ↗</a>`).join('')}
        </div>
      </div>`;
    return;
  }

  corridorMapInstance = L.map(mapEl, {
    scrollWheelZoom: false,
    zoomControl: true
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 18
  }).addTo(corridorMapInstance);

  // Corridor lines linking Dubai -> Arar -> Baghdad -> Erbil -> Zaxo
  const roadCorridor = [
    DARGOL_HUBS.dubai.coords,
    DARGOL_GATEWAYS[2].coords, // Arar
    DARGOL_HUBS.baghdad.coords,
    DARGOL_HUBS.erbil.coords,
    DARGOL_GATEWAYS[3].coords  // Zaxo
  ];
  L.polyline(roadCorridor, {
    color: '#0073e6',
    weight: 2.2,
    opacity: 0.72,
    dashArray: '6, 6'
  }).addTo(corridorMapInstance);

  // Direct air corridor Dubai -> Baghdad & Dubai -> Erbil
  L.polyline([DARGOL_HUBS.dubai.coords, DARGOL_HUBS.erbil.coords], {
    color: '#0a2540',
    weight: 1.5,
    opacity: 0.35
  }).addTo(corridorMapInstance);

  // Add 3 Primary Hubs
  Object.entries(DARGOL_HUBS).forEach(([key, hub]) => {
    const icon = L.divIcon({
      className: 'dargol-pin-wrap',
      html: `<div class="dargol-pin">${hub.code} · ${hub.name.split(',')[0]}</div>`,
      iconSize: null,
      iconAnchor: [48, 16]
    });

    const popupHtml = `
      <div class="map-popup">
        <div class="map-popup__tag">${hub.tag}</div>
        <div class="map-popup__title">${hub.name}</div>
        <div class="map-popup__desc">${hub.desc}</div>
        <a class="map-popup__link" href="${hub.mapsUrl}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
      </div>`;

    const marker = L.marker(hub.coords, { icon })
      .addTo(corridorMapInstance)
      .bindPopup(popupHtml, { maxWidth: 260 });

    hubMarkers[key] = marker;
  });

  // Add 4 Customs & Cross-Border Gateways
  DARGOL_GATEWAYS.forEach(gw => {
    const icon = L.divIcon({
      className: 'dargol-pin-wrap',
      html: `<div class="dargol-pin dargol-pin--gateway">${gw.code}</div>`,
      iconSize: null,
      iconAnchor: [40, 12]
    });

    const popupHtml = `
      <div class="map-popup">
        <div class="map-popup__tag">${gw.tag}</div>
        <div class="map-popup__title">${gw.name}</div>
        <div class="map-popup__desc">${gw.desc}</div>
      </div>`;

    L.marker(gw.coords, { icon })
      .addTo(corridorMapInstance)
      .bindPopup(popupHtml, { maxWidth: 250 });
  });

  fitAllCorridorBounds();

  // Bind toolbar filter buttons
  document.querySelectorAll('[data-map-focus]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-map-focus');
      focusHub(target);
    });
  });
}

function fitAllCorridorBounds() {
  if (!corridorMapInstance) return;
  const pts = [
    ...Object.values(DARGOL_HUBS).map(h => h.coords),
    ...DARGOL_GATEWAYS.map(g => g.coords)
  ];
  corridorMapInstance.fitBounds(L.latLngBounds(pts), { padding: [45, 45] });
}

function focusHub(target) {
  document.querySelectorAll('[data-map-focus]').forEach(b => {
    b.classList.toggle('is-active', b.getAttribute('data-map-focus') === target);
  });

  if (!corridorMapInstance) return;

  if (target === 'all') {
    corridorMapInstance.closePopup();
    fitAllCorridorBounds();
    return;
  }

  const hub = DARGOL_HUBS[target];
  const marker = hubMarkers[target];
  if (hub && marker) {
    const mapSection = document.getElementById('corridorMap');
    if (mapSection) {
      const rect = mapSection.getBoundingClientRect();
      if (rect.top < 70 || rect.bottom > window.innerHeight) {
        mapSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    corridorMapInstance.flyTo(hub.coords, 12, { duration: 0.75 });
    setTimeout(() => marker.openPopup(), 450);
  }
}

/* ═══════════════════════════════════════════════
   ACTIVE NAV LINK & SMOOTH ANCHORS
   ═══════════════════════════════════════════════ */
function setActiveNavLinks() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .side-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === path || (path === '' && href === 'index.html'))) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ═══════════════════════════════════════════════
   SURVEY MULTI-STEP FORM
   ═══════════════════════════════════════════════ */
let surveyStep = 1;
const totalSurveySteps = 4;

function goToStep(step) {
  if (step < 1 || step > totalSurveySteps) return;

  document.querySelectorAll('.survey-panel').forEach(p => p.classList.remove('is-active'));
  const nextPanel = document.getElementById(`surveyStep${step}`);
  if (nextPanel) nextPanel.classList.add('is-active');

  document.querySelectorAll('.step-bubble').forEach((bubble, idx) => {
    bubble.classList.remove('active', 'done');
    if (idx + 1 < step) bubble.classList.add('done');
    if (idx + 1 === step) bubble.classList.add('active');
  });

  document.querySelectorAll('.step-line').forEach((line, idx) => {
    line.classList.toggle('done', idx + 1 < step);
  });

  surveyStep = step;
}

function nextStep() { if (surveyStep < totalSurveySteps) goToStep(surveyStep + 1); }
function prevStep() { if (surveyStep > 1) goToStep(surveyStep - 1); }

function submitSurvey() {
  const successEl = document.getElementById('surveySuccess');
  const containerEl = document.querySelector('.survey-container');
  if (successEl && containerEl) {
    containerEl.innerHTML = '';
    containerEl.appendChild(successEl);
    successEl.style.display = 'block';
  }
}

function selectRating(btn) {
  const group = btn.closest('.rating-group');
  if (!group) return;
  group.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

/* ═══════════════════════════════════════════════
   CONTACT FORM → WHATSAPP
   ═══════════════════════════════════════════════ */
function sendToWhatsApp(event) {
  event.preventDefault();

  const name    = (document.getElementById('contactName')?.value    || '').trim();
  const email   = (document.getElementById('contactEmail')?.value   || '').trim();
  const phone   = (document.getElementById('contactPhone')?.value   || '').trim();
  const service = (document.getElementById('contactService')?.value || '').trim();
  const message = (document.getElementById('contactMsg')?.value     || '').trim();

  if (!name || !message) {
    showToast('Please fill in your name and message before sending.');
    return;
  }

  const serviceLabels = {
    air:       'Air Freight — Dubai to Erbil / Baghdad',
    land:      'Land Freight — $1.25/kg Route',
    sea:       'Sea Freight / Container Shipping',
    clearance: 'Customs Clearance (EBL / BGW / Arar / Zaxo)',
    lastmile:  'Last-Mile Delivery across Iraq',
    shein:     'Shein Package Delivery',
    autoparts: 'Auto Parts Transport',
    general:   'General Inquiry',
  };
  const serviceLabel = serviceLabels[service] || service || 'Not specified';

  const lines = [
    '*New Quote Request — Dargol Logistics*',
    '',
    `Name: ${name}`,
    email   ? `Email: ${email}`        : null,
    phone   ? `Phone: ${phone}`        : null,
    service ? `Service: ${serviceLabel}` : null,
    '',
    'Message:',
    message,
    '',
    'Sent via dargollogistics.com',
  ].filter(l => l !== null).join('\n');

  const encoded = encodeURIComponent(lines);
  const waURL   = `https://api.whatsapp.com/send/?phone=9647513077900&text=${encoded}&type=phone_number&app_absent=0`;

  window.open(waURL, '_blank', 'noopener,noreferrer');
  showToast('Opening WhatsApp with your quote details.');
}

/* ═══════════════════════════════════════════════
   INITIALIZE ALL
   ═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initTestimonials();
  setActiveNavLinks();
  initCorridorMap();
});

window.addEventListener('resize', () => {
  initTestimonials();
}, { passive: true });
