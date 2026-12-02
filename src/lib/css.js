function toRgb(hex) {
  return {
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  };
}

function rgba(hex, alpha) {
  const { r, g, b } = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function renderCss(theme) {
  const { ink, paper, surface, accent } = theme;
  return `:root {
  --ink: ${ink};
  --paper: ${paper};
  --surface: ${surface};
  --accent: ${accent};
  --muted: ${rgba(ink, 0.68)};
  --faint: ${rgba(ink, 0.62)};
  --line: ${rgba(ink, 0.14)};
  --line-strong: ${rgba(ink, 0.3)};
  --grain: ${rgba(ink, 0.028)};
  --accent-soft: ${rgba(accent, 0.11)};
  --accent-line: ${rgba(accent, 0.42)};
  --display: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif;
  --sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  --ease: cubic-bezier(0.2, 0.7, 0.3, 1);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}

body {
  margin: 0;
  min-height: 100svh;
  color: var(--ink);
  background-color: var(--paper);
  background-image:
    radial-gradient(1100px 720px at 88% -8%, ${rgba(accent, 0.11)}, transparent 62%),
    radial-gradient(900px 680px at -12% 108%, ${rgba(ink, 0.055)}, transparent 58%);
  font-family: var(--sans);
  font-size: 16px;
  line-height: 1.55;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}

body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    0deg,
    var(--grain) 0,
    var(--grain) 1px,
    transparent 1px,
    transparent 4px
  );
  opacity: 0.55;
}

a {
  color: inherit;
}

svg {
  display: block;
  flex: none;
}

.copy-trap {
  position: fixed;
  top: -1000px;
  left: -1000px;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.skip {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 50;
  padding: 10px 16px;
  color: var(--surface);
  background: var(--ink);
  border-radius: 2px;
  text-decoration: none;
  transform: translateY(-180%);
  transition: transform 0.2s var(--ease);
}

.skip:focus-visible {
  transform: none;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.page {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  min-height: 100svh;
  padding: clamp(14px, 4vw, 56px);
}

.card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  column-gap: clamp(34px, 5vw, 72px);
  row-gap: clamp(28px, 4vw, 44px);
  width: min(1080px, 100%);
  padding: clamp(24px, 4.6vw, 58px);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 2px;
  box-shadow:
    inset 0 1px 0 ${rgba("#ffffff", 0.7)},
    0 1px 6px ${rgba(ink, 0.05)},
    0 42px 90px -64px ${rgba(ink, 0.75)};
}

.card::before {
  content: "";
  position: absolute;
  top: -1px;
  left: clamp(24px, 4.6vw, 58px);
  width: 76px;
  height: 3px;
  background: var(--accent);
}

.identity {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-right: clamp(62px, 8vw, 92px);
  animation: rise 0.6s var(--ease) both;
}

.monogram {
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: clamp(54px, 7vw, 76px);
  aspect-ratio: 1;
  color: var(--accent);
  font-family: var(--display);
  font-size: clamp(22px, 3vw, 32px);
  line-height: 1;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  background-image: radial-gradient(circle at 30% 26%, ${rgba("#ffffff", 0.75)}, transparent 64%);
  transform: rotate(-7deg);
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.eyebrow::before {
  content: "";
  width: 18px;
  height: 1px;
  background: var(--accent);
}

.name {
  max-width: 13ch;
  margin: 18px 0 0;
  font-family: var(--display);
  font-size: clamp(40px, 6.2vw, 72px);
  font-weight: 500;
  line-height: 0.98;
  letter-spacing: -0.025em;
  text-wrap: balance;
  overflow-wrap: break-word;
  hyphens: auto;
}

.tagline {
  margin: 16px 0 0;
  color: var(--accent);
  font-size: clamp(14px, 1.5vw, 17px);
  font-weight: 600;
  letter-spacing: 0.07em;
  line-height: 1.4;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.description {
  max-width: 44ch;
  margin: 22px 0 0;
  color: var(--muted);
  font-size: clamp(15px, 1.5vw, 16.5px);
  line-height: 1.62;
  overflow-wrap: anywhere;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: clamp(26px, 3.6vw, 38px);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 46px;
  padding: 0 18px;
  color: var(--ink);
  background: transparent;
  border: 1px solid var(--line-strong);
  border-radius: 2px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition:
    transform 0.18s var(--ease),
    background-color 0.18s var(--ease),
    border-color 0.18s var(--ease),
    color 0.18s var(--ease);
}

.btn:hover {
  transform: translateY(-1px);
  border-color: var(--accent-line);
  color: var(--accent);
}

.btn-primary {
  color: ${rgba("#ffffff", 0.98)};
  background: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 12px 24px -18px var(--accent);
}

.btn-primary:hover {
  color: ${rgba("#ffffff", 0.98)};
  background: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 16px 28px -16px var(--accent);
}

.details {
  min-width: 0;
  padding-left: clamp(20px, 3vw, 38px);
  border-left: 1px solid var(--line);
  animation: rise 0.6s 0.08s var(--ease) both;
}

.section-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin: 0 0 14px;
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.section-title span:last-child {
  color: var(--faint);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.12em;
}

.contact-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.contact-row {
  padding: 14px 0;
  border-top: 1px solid var(--line);
}

.contact-row:first-child {
  padding-top: 0;
  border-top: 0;
}

.row-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.row-label {
  color: var(--muted);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.row-note {
  color: var(--faint);
  font-size: 11.5px;
  text-align: right;
  overflow-wrap: anywhere;
}

.row-value {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 5px;
}

.row-value a,
.row-value .value {
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  color: var(--ink);
  font-size: clamp(17px, 1.6vw, 20px);
  line-height: 1.35;
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: color 0.18s var(--ease);
}

.row-value a {
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}

.row-value a:hover {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-color: var(--accent-line);
}

.copy-btn {
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  color: var(--muted);
  background: transparent;
  border: 1px solid transparent;
  border-radius: 50%;
  cursor: pointer;
  transition:
    color 0.18s var(--ease),
    background-color 0.18s var(--ease),
    border-color 0.18s var(--ease);
}

.copy-btn:hover {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: var(--accent-line);
}

.copy-btn[data-copied="true"] {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: var(--accent-line);
}

.copy-btn .icon-check,
.copy-btn[data-copied="true"] .icon-copy {
  display: none;
}

.copy-btn[data-copied="true"] .icon-check {
  display: block;
}

.hours {
  margin-top: clamp(24px, 3vw, 32px);
}

.hours-title {
  margin: 0 0 8px;
  color: var(--muted);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.hours-list {
  margin: 0;
}

.hours-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 7px 0;
  font-size: 14px;
}

.hours-row .days {
  flex: none;
  min-width: 62px;
  color: var(--muted);
}

.hours-row .dots {
  flex: 1;
  min-width: 16px;
  border-bottom: 1px dotted var(--line-strong);
  transform: translateY(-3px);
}

.hours-row .time {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.hours-note {
  margin: 8px 0 0;
  color: var(--faint);
  font-size: 12.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.address-block {
  margin-top: clamp(24px, 3vw, 32px);
  padding-top: clamp(18px, 2.4vw, 26px);
  border-top: 1px solid var(--line-strong);
}

.address-label {
  display: block;
  color: var(--muted);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.address {
  display: block;
  margin-top: 7px;
  font-size: 14.5px;
  font-style: normal;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.map-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 10px;
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  text-decoration: none;
}

.map-link svg {
  transition: transform 0.18s var(--ease);
}

.map-link:hover svg {
  transform: translate(2px, -2px);
}

.card-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  grid-column: 1 / -1;
  margin-top: clamp(4px, 1vw, 10px);
  padding-top: clamp(18px, 2.6vw, 26px);
  border-top: 1px solid var(--line-strong);
}

.vcard {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 10px 15px;
  color: var(--ink);
  background: ${rgba("#ffffff", 0.35)};
  border: 1px solid var(--line-strong);
  border-radius: 2px;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  transition:
    color 0.18s var(--ease),
    border-color 0.18s var(--ease),
    background-color 0.18s var(--ease);
}

.vcard:hover {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: var(--accent-line);
}

.vcard .ext {
  color: var(--faint);
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.04em;
}

.foot-note {
  margin: 0;
  color: var(--faint);
  font-size: 12px;
  overflow-wrap: anywhere;
}

.sticky-call {
  display: none;
}

.copy-status {
  margin: 0;
  height: 0;
  overflow: hidden;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (max-width: 760px) {
  .page {
    align-items: start;
    padding: 12px 12px 92px;
  }

  .card {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 26px;
    padding: 28px 20px 30px;
    box-shadow:
      inset 0 1px 0 ${rgba("#ffffff", 0.7)},
      0 1px 4px ${rgba(ink, 0.06)};
  }

  .card::before {
    left: 20px;
  }

  .identity {
    padding-right: 64px;
  }

  .monogram {
    width: 52px;
    font-size: 21px;
  }

  .details {
    padding-top: 24px;
    padding-left: 0;
    border-top: 1px solid var(--line);
    border-left: 0;
  }

  .name {
    max-width: 14ch;
  }

  .actions .btn {
    flex: 1 1 150px;
  }

  .sticky-call {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 20;
    display: block;
    padding: 10px 14px calc(10px + env(safe-area-inset-bottom));
    background: ${rgba(surface, 0.94)};
    border-top: 1px solid var(--line);
    -webkit-backdrop-filter: blur(12px) saturate(1.2);
    backdrop-filter: blur(12px) saturate(1.2);
  }

  .sticky-call a {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 48px;
    color: ${rgba("#ffffff", 0.98)};
    background: var(--accent);
    border-radius: 2px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.03em;
    text-decoration: none;
  }
}

@media (max-width: 430px) {
  .card {
    padding: 26px 18px 28px;
  }

  .name {
    font-size: clamp(32px, 10vw, 42px);
  }

  .actions {
    flex-direction: column;
  }

  .actions .btn {
    flex: none;
    width: 100%;
  }

  .row-note {
    display: none;
  }

  .card-foot {
    align-items: stretch;
    flex-direction: column;
  }

  .vcard {
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }

  .btn:hover,
  .map-link:hover svg {
    transform: none;
  }
}

@media print {
  body {
    background: #fff;
  }

  body::before,
  .sticky-call,
  .actions,
  .copy-btn,
  .copy-status,
  .skip {
    display: none !important;
  }

  .page {
    display: block;
    min-height: auto;
    padding: 0;
  }

  .card {
    width: 100%;
    border-color: #bbb;
    box-shadow: none;
  }

  .card::before {
    background: #555;
  }

  a {
    color: inherit;
    text-decoration: none;
  }
}`;
}
