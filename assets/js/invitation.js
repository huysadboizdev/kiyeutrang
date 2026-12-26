import { INVITATION_CONFIG } from './config.js';
import { decodeInvitation } from './codec.js';
import { resolvePortraitInto } from './portrait.js';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
const SVG_NS = 'http://www.w3.org/2000/svg';

const RAINBOW_PALETTE = Object.freeze([
  { body: '#e25555', highlight: '#ffadad' }, // Đỏ
  { body: '#ef8c42', highlight: '#ffd1a9' }, // Cam
  { body: '#edc23b', highlight: '#fff0b3' }, // Vàng
  { body: '#52b770', highlight: '#b4ebc4' }, // Lục
  { body: '#4ca6dc', highlight: '#b5e3ff' }, // Lam
  { body: '#6377d8', highlight: '#bfcaff' }, // Chàm
  { body: '#a368de', highlight: '#e2c6ff' }, // Tím
]);

const PHOENIX_COLORS = Object.freeze([
  { outer: '#c92a2a', inner: '#f4a261' },
  { outer: '#e04632', inner: '#f6c25b' },
  { outer: '#d63b2f', inner: '#f2b857' },
]);

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, String(value));
  }
  return el;
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && typeof value === 'string') {
    el.textContent = value;
  }
}

function renderInvitationContent() {
  const invitation = decodeInvitation(window.location.search, {
    salutation: INVITATION_CONFIG.defaultSalutation,
    to: INVITATION_CONFIG.defaultFriendName,
    msg: INVITATION_CONFIG.defaultMessage,
    eventDateTime: INVITATION_CONFIG.eventDateTimeText,
  });

  if (invitation.isPersonalized) {
    document.title = `${INVITATION_CONFIG.eventTitle} — Gửi ${invitation.to}`;
  }

  setText('gate-school-year', INVITATION_CONFIG.schoolYear);
  setText('sheet-school-year', INVITATION_CONFIG.schoolYear);
  setText('wax-monogram', INVITATION_CONFIG.monogram);
  setText('envelope-recipient', invitation.to);
  setText('envelope-sender', `Từ ${INVITATION_CONFIG.ownerName} • ${INVITATION_CONFIG.classAndSchool}`);

  setText('portrait-owner-class', INVITATION_CONFIG.classAndSchool);
  setText('portrait-caption-text', INVITATION_CONFIG.portraitCaption);

  setText('event-subtitle', INVITATION_CONFIG.eventSubtitle);
  setText('invitation-heading', INVITATION_CONFIG.eventTitle);
  setText('invite-salutation', invitation.salutation);
  setText('invite-recipient', invitation.to);
  setText('invite-message', invitation.msg);
  setText('invite-signature', INVITATION_CONFIG.ownerName);
  setText('invite-owner-full', INVITATION_CONFIG.ownerFullName);

  setText('event-datetime', invitation.eventDateTime);
  setText('event-location-name', INVITATION_CONFIG.locationName);
  setText('event-location-address', INVITATION_CONFIG.locationAddress);
  setText('youth-quote', INVITATION_CONFIG.youthQuote);

  const mapLink = document.getElementById('event-map-link');
  if (mapLink) {
    const rawMapUrl = (INVITATION_CONFIG.locationMapUrl || '').trim();
    if (rawMapUrl && /^https?:\/\//i.test(rawMapUrl)) {
      mapLink.href = rawMapUrl;
      mapLink.hidden = false;
    } else {
      mapLink.hidden = true;
    }
  }

  const portraitImg = document.getElementById('portrait-image');
  if (portraitImg) {
    portraitImg.alt = INVITATION_CONFIG.portraitAlt;
    resolvePortraitInto(portraitImg, INVITATION_CONFIG);
  }
}

function createPhoenixPetalNode({ leftPct, sizePx, durationSec, delaySec, swayPx, driftPx, spinDeg, opacity, colorIndex, isBurst }) {
  const palette = PHOENIX_COLORS[colorIndex % PHOENIX_COLORS.length];
  const svg = svgEl('svg', {
    viewBox: '0 0 24 30',
    width: sizePx,
    height: Math.round(sizePx * 1.25),
    class: isBurst ? 'phoenix-petal phoenix-petal--burst' : 'phoenix-petal',
  });

  svg.append(
    svgEl('path', {
      d: 'M12 1.5C17.5 6.2 21 13.5 16.5 22.5C14.2 26.8 9.8 27.5 8 23.2C4.2 14.2 6.8 6.4 12 1.5Z',
      fill: palette.outer,
      opacity: '0.92',
    }),
    svgEl('path', {
      d: 'M12 6C14 11 14.3 17.5 12 24',
      stroke: palette.inner,
      'stroke-width': '1.4',
      'stroke-linecap': 'round',
      fill: 'none',
      opacity: '0.85',
    }),
  );

  svg.style.insetInlineStart = `${leftPct}%`;
  svg.style.setProperty('--fall-duration', `${durationSec}s`);
  svg.style.setProperty('--fall-delay', `${delaySec}s`);
  svg.style.setProperty('--sway-x', `${swayPx}px`);
  svg.style.setProperty('--drift-x', `${driftPx}px`);
  svg.style.setProperty('--mid-spin', `${Math.round(spinDeg * 0.45)}deg`);
  svg.style.setProperty('--spin-deg', `${spinDeg}deg`);
  svg.style.setProperty('--petal-opacity', String(opacity));
  return svg;
}

function createRainbowBalloonNode({ leftPct, widthPx, durationSec, delaySec, swayPx, driftPx, opacity, colorIndex, isBurst }) {
  const color = RAINBOW_PALETTE[colorIndex % RAINBOW_PALETTE.length];
  const heightPx = Math.round(widthPx * 2.05);
  const svg = svgEl('svg', {
    viewBox: '0 0 48 98',
    width: widthPx,
    height: heightPx,
    class: isBurst ? 'rainbow-balloon rainbow-balloon--burst' : 'rainbow-balloon',
  });

  svg.append(
    svgEl('path', {
      d: 'M24 58 Q19 69 26 79 T23 96',
      fill: 'none',
      stroke: '#9a7a3e',
      'stroke-width': '1.25',
      'stroke-linecap': 'round',
      opacity: '0.78',
    }),
    svgEl('polygon', {
      points: '21,57 27,57 24,52',
      fill: color.body,
    }),
    svgEl('ellipse', {
      cx: '24',
      cy: '28',
      rx: '19',
      ry: '24',
      fill: color.body,
    }),
    svgEl('ellipse', {
      cx: '17',
      cy: '19',
      rx: '4.8',
      ry: '8.8',
      transform: 'rotate(-20 17 19)',
      fill: color.highlight,
      opacity: '0.68',
    }),
  );

  svg.style.insetInlineStart = `${leftPct}%`;
  svg.style.setProperty('--rise-duration', `${durationSec}s`);
  svg.style.setProperty('--rise-delay', `${delaySec}s`);
  svg.style.setProperty('--sway-x', `${swayPx}px`);
  svg.style.setProperty('--drift-x', `${driftPx}px`);
  svg.style.setProperty('--balloon-opacity', String(opacity));
  return svg;
}

function populateAmbientCelebrations() {
  if (REDUCED_MOTION.matches) return;
  const ambientLayer = document.getElementById('ambient-celebration');
  const edgeLayer = document.getElementById('edge-celebration');
  if (!ambientLayer || !edgeLayer) return;

  const ambientNodes = [];
  for (let i = 0; i < 18; i += 1) {
    ambientNodes.push(
      createPhoenixPetalNode({
        leftPct: 4 + ((i * 5.6) % 90),
        sizePx: 12 + (i % 5) * 2,
        durationSec: 7.5 + (i % 5) * 1.35,
        delaySec: -((i * 1.35) % 9),
        swayPx: (i % 2 === 0 ? 1 : -1) * (24 + (i % 3) * 12),
        driftPx: (i % 2 === 0 ? -1 : 1) * (14 + (i % 4) * 8),
        spinDeg: (i % 2 === 0 ? 1 : -1) * (220 + i * 18),
        opacity: 0.8,
        colorIndex: i,
        isBurst: false,
      }),
    );
  }

  for (let i = 0; i < 7; i += 1) {
    ambientNodes.push(
      createRainbowBalloonNode({
        leftPct: 7 + i * 13.5,
        widthPx: 34 + (i % 3) * 5,
        durationSec: 13.5 + (i % 4) * 2.2,
        delaySec: -((i * 2.4) % 14),
        swayPx: (i % 2 === 0 ? 1 : -1) * (16 + (i % 3) * 8),
        driftPx: (i % 2 === 0 ? -1 : 1) * (12 + (i % 3) * 6),
        opacity: 0.74,
        colorIndex: i,
        isBurst: false,
      }),
    );
  }
  ambientLayer.replaceChildren(...ambientNodes);

  const edgeNodes = [];
  const edgeLanes = [1.5, 92, 4, 89, 2.5, 94];
  for (let i = 0; i < 8; i += 1) {
    edgeNodes.push(
      createPhoenixPetalNode({
        leftPct: i % 2 === 0 ? 1 + (i % 3) * 1.8 : 91 + (i % 3) * 1.8,
        sizePx: 11 + (i % 3) * 2,
        durationSec: 8 + (i % 4) * 1.2,
        delaySec: -((i * 1.7) % 8),
        swayPx: i % 2 === 0 ? 12 : -12,
        driftPx: i % 2 === 0 ? 6 : -6,
        spinDeg: (i % 2 === 0 ? 1 : -1) * 260,
        opacity: 0.85,
        colorIndex: i,
        isBurst: false,
      }),
    );
  }

  for (let i = 0; i < 7; i += 1) {
    edgeNodes.push(
      createRainbowBalloonNode({
        leftPct: edgeLanes[i % edgeLanes.length],
        widthPx: 30 + (i % 2) * 5,
        durationSec: 15 + (i % 3) * 2.5,
        delaySec: -((i * 2.9) % 15),
        swayPx: i % 2 === 0 ? 10 : -10,
        driftPx: i % 2 === 0 ? 6 : -6,
        opacity: 0.76,
        colorIndex: i,
        isBurst: false,
      }),
    );
  }
  edgeLayer.replaceChildren(...edgeNodes);
}

function launchOpenBurst() {
  if (REDUCED_MOTION.matches) return;
  const ambientLayer = document.getElementById('ambient-celebration');
  if (!ambientLayer) return;

  const burstNodes = [];
  for (let i = 0; i < 16; i += 1) {
    burstNodes.push(
      createPhoenixPetalNode({
        leftPct: 5 + ((i * 5.9) % 88),
        sizePx: 13 + (i % 4) * 2,
        durationSec: 3.4 + (i % 4) * 0.45,
        delaySec: (i % 5) * 0.14,
        swayPx: (i % 2 === 0 ? 1 : -1) * 26,
        driftPx: (i % 2 === 0 ? 1 : -1) * (20 + (i % 4) * 14),
        spinDeg: (i % 2 === 0 ? 1 : -1) * (200 + i * 22),
        opacity: 0.9,
        colorIndex: i,
        isBurst: true,
      }),
    );
  }

  for (let i = 0; i < 7; i += 1) {
    burstNodes.push(
      createRainbowBalloonNode({
        leftPct: 6 + i * 13.5,
        widthPx: 38 + (i % 3) * 4,
        durationSec: 4.8 + (i % 3) * 0.55,
        delaySec: (i % 4) * 0.16,
        swayPx: (i % 2 === 0 ? 1 : -1) * 18,
        driftPx: (i % 2 === 0 ? 1 : -1) * 16,
        opacity: 0.86,
        colorIndex: i,
        isBurst: true,
      }),
    );
  }

  ambientLayer.append(...burstNodes);
  window.setTimeout(() => {
    burstNodes.forEach((node) => node.remove());
  }, 6200);
}

function setupEnvelopeInteraction() {
  const gate = document.getElementById('envelope-gate');
  const envelopeCard = document.getElementById('envelope-card');
  const sheet = document.getElementById('invitation-sheet');
  const sealBtn = document.getElementById('open-seal-btn');
  const cueBtn = document.getElementById('open-text-btn');
  const replayBtn = document.getElementById('replay-envelope-btn');
  const heading = document.getElementById('invitation-heading');

  if (!gate || !envelopeCard || !sheet || !sealBtn || !cueBtn) return;

  let isAnimating = false;

  const revealSheet = () => {
    gate.hidden = true;
    gate.classList.remove('is-leaving');
    sheet.hidden = false;
    // Force reflow so unfolding animation restarts reliably on replays
    void sheet.offsetWidth;
    sheet.classList.add('is-revealed');
    isAnimating = false;
    heading?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth' });
  };

  const openEnvelope = () => {
    if (isAnimating || (!gate.hidden && envelopeCard.classList.contains('is-opened'))) return;
    isAnimating = true;

    if (REDUCED_MOTION.matches) {
      envelopeCard.classList.add('is-opened');
      revealSheet();
      return;
    }

    envelopeCard.classList.add('is-opened');
    launchOpenBurst();

    window.setTimeout(() => {
      gate.classList.add('is-leaving');
      window.setTimeout(revealSheet, 500);
    }, 820);
  };

  const replayEnvelope = () => {
    if (isAnimating) return;
    sheet.classList.remove('is-revealed');
    sheet.hidden = true;
    envelopeCard.classList.remove('is-opened');
    gate.classList.remove('is-leaving');
    gate.hidden = false;
    sealBtn.focus({ preventScroll: true });
  };

  sealBtn.addEventListener('click', openEnvelope);
  cueBtn.addEventListener('click', openEnvelope);
  replayBtn?.addEventListener('click', replayEnvelope);
}

renderInvitationContent();
populateAmbientCelebrations();
setupEnvelopeInteraction();
