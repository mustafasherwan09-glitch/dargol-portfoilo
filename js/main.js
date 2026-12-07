/**
 * DARGOL LOGISTICS — Main JavaScript
 * Clean Light-Mode Interactive Network Map (Esri Light Gray — Zero Watermarks),
 * Non-Overlapping Hub & Gateway Pins, Counters, Scroll Reveal, Survey, WhatsApp Quote
 */

'use strict';

/* ═══════════════════════════════════════════════
   NAVBAR & BACK TO TOP
   ═══════════════════════════════════════════════ */
const navbar = document.getElementById('mainNavbar');
const backToTopBtn = document.getElementById('backToTop');

function handleScroll() {
  const y = window.scrollY;
  navbar?.classList.toggle('scrolled', y > 36);
  backToTopBtn?.classList.toggle('is-visible', y > 400);
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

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
   TOAST NOTIFICATION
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
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3200);
}

/* ═══════════════════════════════════════════════
   ANIMATED COUNTERS & SCROLL REVEAL
   ═══════════════════════════════════════════════ */
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target'), 10);
  if (Number.isNaN(target)) return;
  const suffix = el.hasAttribute('data-suffix')
    ? el.getAttribute('data-suffix')
    : (target === 98 ? '%' : '+');
  const duration = 1100;
  const step = Math.max(target / (duration / 16), 0.25);
  let current = 0;

  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current).toLocaleString() + suffix;
    if (current >= target) {
      el.textContent = target.toLocaleString() + suffix;
      clearInterval(timer);
    }
  }, 16);
}

function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    revealEls.forEach(el => revealObs.observe(el));

    const counterObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const numEl = entry.target.querySelector('[data-target]');
          if (numEl) animateCounter(numEl);
          counterObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    document.querySelectorAll('.stat-card').forEach(el => counterObs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }
}

/* ═══════════════════════════════════════════════
   INTERACTIVE REGIONAL NETWORK MAP (ESRI LIGHT GRAY)
   Hubs: Dubai, Erbil, Baghdad (click pin -> Open in Google Maps)
   Gateways: Erbil Airport, Baghdad Airport, Arar Crossing, Zaxo Crossing
   ═══════════════════════════════════════════════ */
const DARGOL_HUBS = {
  dubai: {
    code: 'DXB',
    tag: 'Hub 01 · UAE Origin',
    name: 'Dubai, UAE',
    coords: [25.2594, 55.3577],
    align: 'left',
    desc: 'Origin consolidation warehouse, DXB air cargo dispatch, Jebel Ali sea freight, and GCC road departures.',
    mapsUrl: 'https://maps.app.goo.gl/whkS1Bkoqwfq3Xjy7'
  },
  erbil: {
    code: 'EBL',
    tag: 'Hub 02 · Kurdistan Region',
    name: 'Erbil, Iraq',
    coords: [36.2599, 44.0079],
    align: 'right',
    desc: 'Northern Iraq hub managing Erbil Airport & Zaxo border clearance and same-day last-mile dispatch.',
    mapsUrl: 'https://maps.app.goo.gl/tRUMcHjYDeW3NMdX7'
  },
  baghdad: {
    code: 'BGW',
    tag: 'Hub 03 · Central & Federal Iraq',
    name: 'Baghdad, Iraq',
    coords: [33.2572, 44.4460],
    align: 'right',
    desc: 'Al-Dora / Al-Mamoon hub coordinating Baghdad Airport & Arar crossing clearance and last-mile delivery.',
    mapsUrl: 'https://maps.app.goo.gl/duDwcBXe2q1AGfbj8'
  }
};

const DARGOL_GATEWAYS = [
  {
    id: 'ebl-airport',
    label: 'Erbil Airport (EBL)',
    tag: 'Air Customs Clearance',
    name: 'Erbil International Airport',
    coords: [36.2376, 43.9632],
    align: 'right',
    showOnOverview: false,
    desc: 'Pre-arrival AWB filing, KRG customs clearance, and same-day release to Erbil hub.'
  },
  {
    id: 'bgw-airport',
    label: 'Baghdad Airport (BGW)',
    tag: 'Air Customs Clearance',
    name: 'Baghdad International Airport',
    coords: [33.2625, 44.2346],
    align: 'right',
    showOnOverview: false,
    desc: 'Federal Iraqi air cargo brokerage and direct handover to Baghdad last-mile fleet.'
  },
  {
    id: 'arar',
    label: 'Arar Crossing',
    tag: 'Saudi Arabia ↔ Iraq Border',
    name: 'Arar Cross-Border Port',
    coords: [31.3667, 41.4480],
    align: 'left',
    showOnOverview: true,
    desc: 'Overland customs clearance linking Dubai & Saudi road corridors into Baghdad and central Iraq.'
  },
  {
    id: 'zaxo',
    label: 'Turkey – Zaxo Crossing',
    tag: 'Turkey ↔ Iraq Border',
    name: 'Zaxo / Ibrahim Khalil Crossing',
    coords: [37.1436, 42.5678],
    align: 'left',
    showOnOverview: true,
    desc: 'Two-way Turkey–Iraq cross-border customs brokerage feeding Erbil and nationwide routes.'
  }
];

let corridorMapInstance = null;
let hubsLayer = null;
let overviewGatewaysLayer = null;
let allGatewaysLayer = null;
const hubMarkers = {};

function makeHubPin(hub) {
  const cls = hub.align === 'left' ? 'hub-pin hub-pin--left' : 'hub-pin';
  return L.divIcon({
    className: 'hub-marker-wrap',
    html: `<div class="${cls}"><span class="hub-pin__dot"></span><span class="hub-pin__label">${hub.name} ↗</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });
}

function makeGatewayPin(gw) {
  const cls = gw.align === 'left' ? 'gw-pin gw-pin--left' : 'gw-pin';
  return L.divIcon({
    className: 'gw-marker-wrap',
    html: `<div class="${cls}"><span class="gw-pin__dot"></span><span class="gw-pin__label">${gw.label}</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });
}

function initCorridorMap() {
  const mapEl = document.getElementById('corridorMap');
  if (!mapEl) return;

  if (typeof L === 'undefined') {
    mapEl.innerHTML = `<div style="padding:28px;"><strong>Dargol Locations</strong><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">${Object.values(DARGOL_HUBS).map(h => `<a class="btn btn--outline btn--sm" href="${h.mapsUrl}" target="_blank" rel="noopener noreferrer">${h.name} — Google Maps ↗</a>`).join('')}</div></div>`;
    return;
  }

  corridorMapInstance = L.map(mapEl, {
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: false,
    zoomSnap: 0.25
  });

  L.control.attribution({ prefix: false })
    .addAttribution('Tiles &copy; Esri')
    .addTo(corridorMapInstance);

  // Clean Stripe-like Esri World Light Gray Canvas (zero API key watermark)
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16
  }).addTo(corridorMapInstance);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16
  }).addTo(corridorMapInstance);

  // Overland corridor polyline: Dubai -> Arar -> Baghdad -> Erbil -> Zaxo
  const roadCorridor = [
    DARGOL_HUBS.dubai.coords,
    DARGOL_GATEWAYS[2].coords,
    DARGOL_HUBS.baghdad.coords,
    DARGOL_HUBS.erbil.coords,
    DARGOL_GATEWAYS[3].coords
  ];
  L.polyline(roadCorridor, {
    color: '#0073e6',
    weight: 2.2,
    opacity: 0.72,
    dashArray: '5, 6'
  }).addTo(corridorMapInstance);

  // Direct Air corridor: Dubai -> Baghdad & Dubai -> Erbil
  L.polyline([DARGOL_HUBS.dubai.coords, DARGOL_HUBS.erbil.coords], {
    color: '#0a2540',
    weight: 1.4,
    opacity: 0.3
  }).addTo(corridorMapInstance);

  hubsLayer = L.layerGroup().addTo(corridorMapInstance);
  overviewGatewaysLayer = L.layerGroup().addTo(corridorMapInstance);
  allGatewaysLayer = L.layerGroup();

  // Build 3 Primary Hub markers
  Object.entries(DARGOL_HUBS).forEach(([key, hub]) => {
    const popupHtml = `
      <div class="map-popup">
        <div class="map-popup__tag">${hub.tag}</div>
        <div class="map-popup__title">${hub.name}</div>
        <div class="map-popup__desc">${hub.desc}</div>
        <a class="map-popup__link" href="${hub.mapsUrl}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
      </div>`;
    const marker = L.marker(hub.coords, { icon: makeHubPin(hub), zIndexOffset: 1000 })
      .bindPopup(popupHtml, { maxWidth: 255 });
    marker.addTo(hubsLayer);
    hubMarkers[key] = marker;
  });

  // Build 4 Customs Gateways (Arar & Zaxo on overview without colliding; all 4 on Gateways tab)
  DARGOL_GATEWAYS.forEach(gw => {
    const popupHtml = `
      <div class="map-popup">
        <div class="map-popup__tag">${gw.tag}</div>
        <div class="map-popup__title">${gw.name}</div>
        <div class="map-popup__desc">${gw.desc}</div>
      </div>`;
    const mAll = L.marker(gw.coords, { icon: makeGatewayPin(gw), zIndexOffset: 500 })
      .bindPopup(popupHtml, { maxWidth: 245 });
    mAll.addTo(allGatewaysLayer);

    if (gw.showOnOverview && window.innerWidth >= 640) {
      L.marker(gw.coords, { icon: makeGatewayPin(gw), zIndexOffset: 400 })
        .bindPopup(popupHtml, { maxWidth: 245 })
        .addTo(overviewGatewaysLayer);
    }
  });

  fitCorridorBounds('all');

  document.querySelectorAll('[data-map-focus]').forEach(btn => {
    btn.addEventListener('click', () => focusHub(btn.getAttribute('data-map-focus')));
  });
}

function fitCorridorBounds(mode) {
  if (!corridorMapInstance) return;
  const pts = mode === 'gateways'
    ? DARGOL_GATEWAYS.map(g => g.coords)
    : window.innerWidth < 640
      ? Object.values(DARGOL_HUBS).map(h => h.coords)
      : [...Object.values(DARGOL_HUBS).map(h => h.coords), DARGOL_GATEWAYS[2].coords, DARGOL_GATEWAYS[3].coords];
  if (window.innerWidth < 640) {
    corridorMapInstance.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [48, 36], paddingBottomRight: [96, 36] });
  } else {
    corridorMapInstance.fitBounds(L.latLngBounds(pts), { padding: [56, 72] });
  }
}

function focusHub(target) {
  document.querySelectorAll('[data-map-focus]').forEach(b => {
    b.classList.toggle('is-active', b.getAttribute('data-map-focus') === target);
  });

  if (!corridorMapInstance) return;
  corridorMapInstance.closePopup();

  if (target === 'gateways') {
    if (corridorMapInstance.hasLayer(hubsLayer)) corridorMapInstance.removeLayer(hubsLayer);
    if (corridorMapInstance.hasLayer(overviewGatewaysLayer)) corridorMapInstance.removeLayer(overviewGatewaysLayer);
    if (!corridorMapInstance.hasLayer(allGatewaysLayer)) allGatewaysLayer.addTo(corridorMapInstance);
    fitCorridorBounds('gateways');
    return;
  }

  // Restore hubs view
  if (corridorMapInstance.hasLayer(allGatewaysLayer)) corridorMapInstance.removeLayer(allGatewaysLayer);
  if (!corridorMapInstance.hasLayer(hubsLayer)) hubsLayer.addTo(corridorMapInstance);
  if (!corridorMapInstance.hasLayer(overviewGatewaysLayer)) overviewGatewaysLayer.addTo(corridorMapInstance);

  if (target === 'all') {
    fitCorridorBounds('all');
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
    corridorMapInstance.flyTo(hub.coords, 12, { duration: 0.7 });
    setTimeout(() => marker.openPopup(), 420);
  }
}

/* ═══════════════════════════════════════════════
   ACTIVE NAV & SMOOTH ANCHORS
   ═══════════════════════════════════════════════ */
function setActiveNavLinks() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .side-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && !href.startsWith('#') && !href.includes('#') && (href === path || (path === '' && href === 'index.html'))) {
      link.classList.add('active');
    } else if (!href?.includes('#')) {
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
      const top = target.getBoundingClientRect().top + window.scrollY - 82;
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
  document.getElementById(`surveyStep${step}`)?.classList.add('is-active');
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
  ].filter(Boolean).join('\n');

  const waURL = `https://api.whatsapp.com/send/?phone=9647513077900&text=${encodeURIComponent(lines)}&type=phone_number&app_absent=0`;
  window.open(waURL, '_blank', 'noopener,noreferrer');
  showToast('Opening WhatsApp with your quote details.');
}

/* ═══════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  setActiveNavLinks();
  initCorridorMap();
});
