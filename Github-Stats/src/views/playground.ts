import { themes } from '../themes/index.js';

export function renderPlaygroundHtml(): string {
  const themeList = Object.entries(themes);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#08080C">
  <title>GitHub Stats Studio &amp; Profile Cards</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none'%3E%3Crect x='1' y='1' width='30' height='30' rx='7' fill='%2308080C' stroke='%233A3752' stroke-width='1.5'/%3E%3Ccircle cx='9' cy='9' r='2.3' stroke='%23FAF8F5' stroke-width='1.7'/%3E%3Cpath d='M9 11.5V20.5' stroke='%236B6782' stroke-width='1.6' stroke-linecap='round'/%3E%3Crect x='6.5' y='20.5' width='5' height='5' rx='1.2' fill='%2306D6A0'/%3E%3Crect x='13.5' y='20.5' width='5' height='5' rx='1.2' fill='%2306D6A0'/%3E%3Crect x='20.5' y='20.5' width='5' height='5' rx='1.2' fill='%23FFD166'/%3E%3Crect x='13.5' y='13.5' width='5' height='5' rx='1.2' fill='%23FF4D6D'/%3E%3Crect x='20.5' y='13.5' width='5' height='5' rx='1.2' fill='%23FF4D6D'/%3E%3Crect x='20.5' y='6.5' width='5' height='5' rx='1.2' fill='%23FFD166'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,600;1,700&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@400;500;600&family=Syne:wght@600;700;800&display=swap" rel="stylesheet">
  <script>
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  </script>
  <script defer src="/_vercel/insights/script.js"></script>

  <style>
    :root {
      color-scheme: dark;
      --bg: #08080C;
      --surface: #12121A;
      --surface-2: #1A1826;
      --surface-hover: #211F30;
      --border: #252338;
      --border-strong: #3E3A59;
      --ink: #FAF8F5;
      --muted: #A6A3B8;

      /* Coolors 3-Color High-Contrast Trio */
      --accent: #FFD166;
      --accent-strong: #F4BE42;
      --accent-ink: #08080C;
      --accent-2: #FF4D6D;
      --accent-3: #06D6A0;

      --font-display: 'Syne', system-ui, -apple-system, sans-serif;
      --font-serif: 'Cormorant Garamond', Georgia, serif;
      --font-body: 'Outfit', system-ui, -apple-system, sans-serif;
      --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;

      --margin: clamp(1rem, 2.5vw, 2.25rem);
      --radius: 10px;
      --radius-sm: 6px;
      --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    html {
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-body);
      font-size: 16px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      overflow-x: clip;
    }

    body {
      margin: 0;
      min-height: 100vh;
      max-width: 100%;
      background: var(--bg);
      color: var(--ink);
      overflow-x: clip;
    }

    ::selection {
      background: var(--accent);
      color: var(--accent-ink);
    }

    :focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    a {
      color: inherit;
    }

    button,
    input,
    select {
      font: inherit;
      color: inherit;
    }

    .tabular {
      font-variant-numeric: tabular-nums;
    }

    .mono {
      font-family: var(--font-mono);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      border: 0;
    }

    /* Subtle architectural bit-grid texture in hero background */
    .page-grid-bg {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      background-image:
        radial-gradient(rgba(255, 209, 102, 0.08) 1px, transparent 1px),
        radial-gradient(rgba(255, 77, 109, 0.06) 1px, transparent 1px);
      background-size: 30px 30px, 60px 60px;
      background-position: 0 0, 15px 15px;
      mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.2) 55%, transparent 100%);
      -webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.2) 55%, transparent 100%);
    }

    /* Unified Header */
    .site-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(8, 8, 12, 0.92);
      border-bottom: 1px solid var(--border);
    }

    .header-inner {
      padding-inline: var(--margin);
      max-width: 1480px;
      margin-inline: auto;
      min-height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-block: 10px;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 1.05rem;
      letter-spacing: -0.02em;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .brand-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      flex-shrink: 0;
      transition: transform 180ms var(--ease-expo);
    }

    .brand:hover .brand-icon {
      transform: translateY(-1px);
    }

    .header-nav {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .nav-pill-group {
      display: inline-flex;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 3px;
      gap: 2px;
    }

    .nav-tab {
      border: 0;
      background: transparent;
      color: var(--muted);
      padding: 6px 12px;
      border-radius: 3px;
      font-size: 0.85rem;
      font-weight: 500;
      text-decoration: none;
      white-space: nowrap;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .nav-tab:hover {
      color: var(--ink);
    }

    .nav-tab.is-active {
      background: var(--surface-2);
      color: var(--accent);
      border-bottom: 2px solid var(--accent-2);
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink);
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 100ms ease;
    }

    .btn:hover:not(:disabled) {
      background: var(--surface-2);
      border-color: var(--border-strong);
    }

    .btn:active:not(:disabled) {
      transform: translateY(1px);
    }

    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-ink);
      font-weight: 600;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--accent-strong);
      border-color: var(--accent-strong);
    }

    .btn-sm {
      padding: 6px 11px;
      font-size: 0.82rem;
    }

    .btn.is-copied {
      border-color: var(--accent-3);
      background: rgba(6, 214, 160, 0.12);
      color: var(--accent-3);
    }

    /* Main Shell */
    .page-shell {
      position: relative;
      z-index: 1;
      padding-inline: var(--margin);
      max-width: 1480px;
      margin-inline: auto;
      padding-block: clamp(1.75rem, 3.2vw, 3rem) 4.5rem;
    }

    /* Hero + Studio Workbench Header */
    .hero-band {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      gap: clamp(1.75rem, 4vw, 4rem);
      align-items: end;
      padding-top: clamp(0.75rem, 2vw, 1.5rem);
      padding-bottom: clamp(2.25rem, 4vw, 3.5rem);
      border-bottom: 1px solid var(--border);
      margin-bottom: clamp(2.25rem, 4vw, 3.25rem);
      overflow: hidden;
    }

    .hero-watermark {
      position: absolute;
      top: -14px;
      left: -6px;
      font-family: var(--font-serif);
      font-style: italic;
      font-weight: 700;
      font-size: clamp(4.5rem, 11vw, 9.5rem);
      line-height: 0.85;
      letter-spacing: -0.02em;
      color: var(--ink);
      opacity: 0.045;
      pointer-events: none;
      user-select: none;
      white-space: nowrap;
      z-index: 0;
    }

    .hero-copy {
      position: relative;
      z-index: 1;
    }

    .hero-kicker {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent-2);
      margin-bottom: 14px;
    }

    .hero-kicker::before {
      content: '';
      width: 18px;
      height: 2px;
      background: var(--accent-2);
    }

    .hero-title {
      font-family: var(--font-display);
      font-size: clamp(2.25rem, 4.6vw, 3.85rem);
      line-height: 0.98;
      letter-spacing: -0.03em;
      font-weight: 800;
      margin: 0 0 18px;
      max-width: 15ch;
      color: var(--ink);
    }

    .serif-accent {
      font-family: var(--font-serif);
      font-style: italic;
      font-weight: 700;
      font-size: 1.12em;
      color: var(--accent);
      letter-spacing: -0.01em;
    }

    .hero-lead {
      font-size: clamp(1rem, 1.25vw, 1.15rem);
      line-height: 1.6;
      color: var(--muted);
      max-width: 50ch;
      margin: 0;
    }

    .lookup-panel {
      position: relative;
      z-index: 1;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-top: 2px solid var(--accent);
      border-radius: var(--radius);
      padding: 20px;
    }

    .lookup-form-row {
      display: flex;
      gap: 8px;
    }

    .input-wrap {
      flex: 1;
      min-width: 0;
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-prefix {
      position: absolute;
      left: 12px;
      color: var(--muted);
      font-family: var(--font-mono);
      font-size: 0.92rem;
      pointer-events: none;
    }

    .text-input,
    .select-input {
      width: 100%;
      background: var(--bg);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      padding: 10px 12px;
      font-size: 0.92rem;
      color: var(--ink);
      transition: border-color 140ms ease;
    }

    .text-input.has-prefix {
      padding-left: 28px;
      font-family: var(--font-mono);
    }

    .text-input:focus,
    .select-input:focus {
      outline: none;
      border-color: var(--accent);
    }

    .lookup-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 12px;
      flex-wrap: wrap;
    }

    .preset-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }

    .preset-chip {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 4px 10px;
      font-size: 0.8rem;
      font-family: var(--font-mono);
      color: var(--muted);
      cursor: pointer;
      transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
    }

    .preset-chip:hover,
    .preset-chip.is-active {
      border-color: var(--accent);
      color: var(--ink);
      background: var(--surface-2);
    }

    .wrapped-bridge-link {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--accent-3);
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
    }

    .wrapped-bridge-link:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    /* Controls Toolbar */
    .studio-controls {
      background: var(--surface);
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent-3);
      border-radius: var(--radius);
      padding: 22px 24px;
      margin-bottom: clamp(2.25rem, 4vw, 3.25rem);
      display: grid;
      gap: 20px;
    }

    .controls-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr);
      gap: 16px;
      align-items: end;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }

    .field-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--muted);
    }

    .field-inline {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .slider-row {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 41px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 0 12px;
    }

    .slider-input {
      flex: 1;
      accent-color: var(--accent);
      cursor: pointer;
    }

    .slider-val {
      font-family: var(--font-mono);
      font-size: 0.82rem;
      color: var(--ink);
      min-width: 38px;
      text-align: right;
    }

    .theme-strip {
      padding-top: 16px;
      border-top: 1px solid var(--border);
    }

    .theme-strip-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      gap: 10px;
      flex-wrap: wrap;
    }

    .theme-strip-title {
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--ink);
    }

    .theme-active-readout {
      font-family: var(--font-mono);
      font-size: 0.78rem;
      color: var(--accent-2);
    }

    .theme-swatches {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
      gap: 8px;
      max-height: 136px;
      overflow-y: auto;
      padding-right: 4px;
      scrollbar-color: var(--surface-hover) transparent;
    }

    .theme-card {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 7px 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      transition: border-color 140ms ease, background-color 140ms ease;
    }

    .theme-card:hover {
      border-color: var(--border-strong);
      background: var(--surface-hover);
    }

    .theme-card.active {
      border-color: var(--accent);
      background: var(--surface-2);
    }

    .theme-dots {
      display: flex;
      gap: 3px;
      flex-shrink: 0;
    }

    .theme-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .theme-name {
      font-size: 0.78rem;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Filter Tabs Bar */
    .showcase-toolbar {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 24px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border);
    }

    .section-heading {
      font-family: var(--font-display);
      font-size: clamp(1.35rem, 2vw, 1.65rem);
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0;
    }

    .section-sub {
      display: block;
      font-size: 0.86rem;
      color: var(--muted);
      margin-top: 4px;
      font-weight: 400;
    }

    .filter-tabs {
      display: flex;
      gap: 4px;
      background: var(--surface);
      border: 1px solid var(--border);
      padding: 4px;
      border-radius: var(--radius-sm);
      overflow-x: auto;
      max-width: 100%;
    }

    .filter-btn {
      background: transparent;
      border: 0;
      padding: 6px 12px;
      border-radius: 3px;
      color: var(--muted);
      font-size: 0.83rem;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .filter-btn:hover {
      color: var(--ink);
    }

    .filter-btn.active {
      background: var(--surface-2);
      color: var(--accent);
    }

    /* Cards Showcase */
    .spotlight-banner-wrapper {
      margin-bottom: 24px;
    }

    .spotlight-banner-wrapper .card-frame {
      border-color: var(--border-strong);
      border-top: 2px solid var(--accent-2);
    }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
      margin-bottom: clamp(2.5rem, 5vw, 4rem);
    }

    .card-item {
      min-width: 0;
    }

    .card-frame {
      position: relative;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      transition: border-color 160ms ease, transform 200ms var(--ease-expo);
    }

    .card-frame:hover {
      border-color: var(--accent-2);
      transform: translateY(-2px);
    }

    .card-badge-overlay {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent-2);
      background: rgba(255, 77, 109, 0.1);
      border: 1px solid rgba(255, 77, 109, 0.35);
      padding: 2px 8px;
      border-radius: 3px;
    }

    .card-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }

    .card-meta-title {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 600;
      color: var(--ink);
    }

    .card-spec {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      color: var(--muted);
      white-space: nowrap;
    }

    .card-img-container {
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 195px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 10px;
      overflow: hidden;
    }

    .spotlight-banner-wrapper .card-img-container {
      min-height: 220px;
    }

    .card-img-container img {
      max-width: 100%;
      height: auto;
      display: block;
      transition: opacity 180ms ease;
    }

    .card-img-container img.is-loading {
      opacity: 0.35;
    }

    .card-actions-bar {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
    }

    .card-tool-btn {
      background: var(--bg);
      border: 1px solid var(--border);
      color: var(--ink);
      font-size: 0.8rem;
      font-weight: 500;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      white-space: nowrap;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
    }

    .card-tool-btn:hover {
      background: var(--surface-2);
      border-color: var(--border-strong);
    }

    .card-tool-btn.is-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-ink);
      font-weight: 600;
    }

    .card-tool-btn.is-primary:hover {
      background: var(--accent-strong);
      border-color: var(--accent-strong);
    }

    .card-tool-btn.is-copied {
      border-color: var(--accent-3);
      background: rgba(6, 214, 160, 0.12);
      color: var(--accent-3);
    }

    /* Code Export Center */
    .export-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent-2);
      border-radius: var(--radius);
      padding: 24px;
    }

    .export-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      flex-wrap: wrap;
      gap: 12px;
    }

    .tab-pills {
      display: inline-flex;
      gap: 2px;
      background: var(--bg);
      border: 1px solid var(--border);
      padding: 3px;
      border-radius: var(--radius-sm);
      flex-wrap: wrap;
    }

    .tab-pill-btn {
      background: transparent;
      border: 0;
      padding: 6px 12px;
      border-radius: 3px;
      color: var(--muted);
      font-size: 0.84rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .tab-pill-btn:hover {
      color: var(--ink);
    }

    .tab-pill-btn.active {
      background: var(--surface-2);
      color: var(--ink);
    }

    .code-wrapper {
      position: relative;
    }

    pre {
      margin: 0;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 18px;
      padding-right: 160px;
      overflow-x: auto;
      font-family: var(--font-mono);
      font-size: 0.84rem;
      color: #cbd5e1;
      line-height: 1.6;
    }

    .copy-button {
      position: absolute;
      top: 12px;
      right: 12px;
    }

    /* Footer */
    .site-footer {
      border-top: 1px solid var(--border);
      padding: 20px var(--margin);
      font-size: 0.84rem;
      color: var(--muted);
    }

    .footer-inner {
      max-width: 1480px;
      margin-inline: auto;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    @media (prefers-reduced-motion: no-preference) {
      .hero-band {
        animation: panel-rise 420ms var(--ease-expo) both;
      }
      .studio-controls {
        animation: panel-rise 420ms var(--ease-expo) 60ms both;
      }
    }

    @keyframes panel-rise {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 1040px) {
      .hero-band {
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
      }
      .controls-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .cards-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    @media (max-width: 640px) {
      .header-inner {
        flex-wrap: wrap;
        gap: 10px;
      }
      .header-nav {
        width: 100%;
        justify-content: space-between;
      }
      .controls-grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      .lookup-form-row {
        flex-direction: column;
      }
      .theme-swatches {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .card-frame {
        padding: 14px;
      }
      .card-img-container,
      .spotlight-banner-wrapper .card-img-container {
        min-height: 0;
        padding: 8px;
      }
      .card-actions-bar {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .export-box {
        padding: 16px;
      }
      .copy-button {
        position: static;
        width: 100%;
        margin-bottom: 10px;
      }
      pre {
        padding: 14px;
        font-size: 0.78rem;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }
  </style>
</head>
<body>
  <div class="page-grid-bg" aria-hidden="true"></div>

  <header class="site-header">
    <div class="header-inner">
      <a href="/" class="brand">
        <span class="brand-icon" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.25" fill="#08080C" stroke="#3E3A59" stroke-width="1.5" />
            <circle cx="9" cy="9" r="2.3" stroke="#FAF8F5" stroke-width="1.7" />
            <path d="M9 11.5V20.5" stroke="#6B6782" stroke-width="1.6" stroke-linecap="round" />
            <rect x="6.5" y="20.5" width="5" height="5" rx="1.2" fill="#06D6A0" />
            <rect x="13.5" y="20.5" width="5" height="5" rx="1.2" fill="#06D6A0" />
            <rect x="20.5" y="20.5" width="5" height="5" rx="1.2" fill="#FFD166" />
            <rect x="13.5" y="13.5" width="5" height="5" rx="1.2" fill="#FF4D6D" />
            <rect x="20.5" y="13.5" width="5" height="5" rx="1.2" fill="#FF4D6D" />
            <rect x="20.5" y="6.5" width="5" height="5" rx="1.2" fill="#FFD166" />
          </svg>
        </span>
        <span>GitHub Stats</span>
      </a>

      <nav class="header-nav" aria-label="Primary navigation">
        <div class="nav-pill-group">
          <a href="/" class="nav-tab is-active" aria-current="page">Stats Cards</a>
          <a href="/wrapped/" class="nav-tab">Wrapped ’26</a>
        </div>
        <a href="https://github.com/13507-IN/Github-Trash" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/>
          </svg>
          <span>GitHub</span>
        </a>
      </nav>
    </div>
  </header>

  <main class="page-shell">
    <!-- Hero + Profile Lookup -->
    <section class="hero-band" aria-labelledby="heroHeading">
      <div class="hero-watermark" aria-hidden="true">Stats Studio</div>
      <div class="hero-copy">
        <span class="hero-kicker">Profile Telemetry &amp; README Engine</span>
        <h1 class="hero-title" id="heroHeading">README cards that never <em class="serif-accent">drop your streak.</em></h1>
        <p class="hero-lead">
          Timezone-accurate streak, stats, language, RPG, valuation, and trophy SVGs built for GitHub profiles—with instant Markdown, PNG export, and 2026 Wrapped.
        </p>
      </div>

      <form class="lookup-panel" id="profileLookupForm" autocomplete="off">
        <label for="username" class="field-label" style="margin-bottom: 8px;">
          <span>GitHub Username</span>
          <span class="mono" style="font-size: 0.75rem;">Public Profile</span>
        </label>
        <div class="lookup-form-row">
          <div class="input-wrap">
            <span class="input-prefix" aria-hidden="true">@</span>
            <input
              type="text"
              id="username"
              class="text-input has-prefix"
              value="13507-IN"
              placeholder="Enter GitHub username"
              spellcheck="false"
              autocapitalize="none"
            >
          </div>
          <button type="submit" class="btn btn-primary">Generate Cards</button>
        </div>

        <div class="lookup-footer">
          <div class="preset-row" aria-label="Sample GitHub usernames">
            <button type="button" class="preset-chip is-active" onclick="setUsername('13507-IN', this)">@13507-IN</button>
            <button type="button" class="preset-chip" onclick="setUsername('torvalds', this)">@torvalds</button>
            <button type="button" class="preset-chip" onclick="setUsername('shadcn', this)">@shadcn</button>
            <button type="button" class="preset-chip" onclick="setUsername('antfu', this)">@antfu</button>
          </div>
          <a href="/wrapped/?user=13507-IN" id="openWrappedLink" class="wrapped-bridge-link">
            Open in Wrapped ’26 &rarr;
          </a>
        </div>
      </form>
    </section>

    <!-- Studio Parameters & Theme Strip -->
    <section class="studio-controls" aria-label="Card customization options">
      <div class="controls-grid">
        <div class="field-group">
          <label for="timezone" class="field-label">
            <span>Timezone</span>
            <span class="mono" style="font-size: 0.74rem;">IANA</span>
          </label>
          <div class="field-inline">
            <input type="text" id="timezone" class="text-input mono" value="Asia/Kolkata" placeholder="e.g. Asia/Kolkata">
            <button type="button" class="btn btn-sm" onclick="detectUserTimezone()">Detect</button>
          </div>
        </div>

        <div class="field-group">
          <label for="graceDays" class="field-label">
            <span>Streak Grace Period</span>
          </label>
          <select id="graceDays" class="select-input">
            <option value="1" selected>1 Day Grace (Recommended)</option>
            <option value="2">2 Days Grace (Flexible)</option>
            <option value="0">0 Days (Strict Streak)</option>
          </select>
        </div>

        <div class="field-group">
          <label for="borderRadius" class="field-label">
            <span>Corner Radius</span>
          </label>
          <div class="slider-row">
            <input type="range" id="borderRadius" class="slider-input" min="0" max="25" value="12" oninput="updateRadius(this.value)">
            <span id="radiusValBadge" class="slider-val tabular">12px</span>
          </div>
        </div>
      </div>

      <div class="theme-strip">
        <div class="theme-strip-head">
          <span class="theme-strip-title">Theme Preset</span>
          <span id="activeThemeBadge" class="theme-active-readout">github-dark</span>
        </div>
        <div class="theme-swatches">
          ${themeList
            .map(([key, t]) => {
              const bg = t.background;
              const title = t.titleColor;
              const accent = t.accentColor;
              const isDefault = key === 'github-dark';
              return `
          <button type="button" class="theme-card ${isDefault ? 'active' : ''}" data-theme="${key}" onclick="setTheme('${key}', this)">
            <span class="theme-dots" aria-hidden="true">
              <span class="theme-dot" style="background: ${bg};"></span>
              <span class="theme-dot" style="background: ${title};"></span>
              <span class="theme-dot" style="background: ${accent};"></span>
            </span>
            <span class="theme-name">${key}</span>
          </button>`;
            })
            .join('')}
        </div>
      </div>
    </section>

    <!-- Filter Bar -->
    <div class="showcase-toolbar">
      <div>
        <h2 class="section-heading">Generated SVG Cards</h2>
        <span class="section-sub">Live previews rendered directly from your chosen profile, timezone, and theme</span>
      </div>
      <div class="filter-tabs" role="tablist" aria-label="Filter card category">
        <button type="button" class="filter-btn active" onclick="filterCards('all', this)">All (7)</button>
        <button type="button" class="filter-btn" onclick="filterCards('banner', this)">Banner</button>
        <button type="button" class="filter-btn" onclick="filterCards('streak', this)">Streak</button>
        <button type="button" class="filter-btn" onclick="filterCards('stats', this)">Stats</button>
        <button type="button" class="filter-btn" onclick="filterCards('languages', this)">Languages</button>
        <button type="button" class="filter-btn" onclick="filterCards('rpg', this)">RPG</button>
        <button type="button" class="filter-btn" onclick="filterCards('worth', this)">Valuation</button>
        <button type="button" class="filter-btn" onclick="filterCards('trophies', this)">Trophies</button>
      </div>
    </div>

    <!-- 1. Full-Width Profile Header Banner -->
    <div class="spotlight-banner-wrapper card-item" data-category="banner">
      <article class="card-frame">
        <div class="card-meta">
          <span class="card-meta-title">Profile Header Banner</span>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="card-badge-overlay">Featured</span>
            <span class="card-spec">800 × 220 SVG</span>
          </div>
        </div>
        <div class="card-img-container">
          <img id="card-banner" src="/api/banner?username=13507-IN&theme=github-dark&grace_days=1&border_radius=12" alt="Profile Banner">
        </div>
        <div class="card-actions-bar">
          <button type="button" class="card-tool-btn is-primary" onclick="downloadSvg('card-banner', 'banner.svg', this)">Download SVG</button>
          <button type="button" class="card-tool-btn" onclick="exportPng('card-banner', 'banner.png', 800, 220, this)">PNG @2x</button>
          <button type="button" class="card-tool-btn" onclick="copyCardUrl('card-banner', this)">Copy URL</button>
          <button type="button" class="card-tool-btn" onclick="copyCardMarkdown('banner', 'card-banner', this)">Markdown</button>
        </div>
      </article>
    </div>

    <!-- 2-Column Card Grid -->
    <div class="cards-grid">
      <div class="card-item" data-category="streak">
        <article class="card-frame">
          <div class="card-meta">
            <span class="card-meta-title">Contribution Streak</span>
            <span class="card-spec">495 × 195 SVG</span>
          </div>
          <div class="card-img-container">
            <img id="card-streak" src="/api/streak?username=13507-IN&theme=github-dark&grace_days=1" alt="Streak Card">
          </div>
          <div class="card-actions-bar">
            <button type="button" class="card-tool-btn" onclick="downloadSvg('card-streak', 'streak.svg', this)">SVG</button>
            <button type="button" class="card-tool-btn" onclick="exportPng('card-streak', 'streak.png', 495, 195, this)">PNG @2x</button>
            <button type="button" class="card-tool-btn" onclick="copyCardUrl('card-streak', this)">URL</button>
            <button type="button" class="card-tool-btn" onclick="copyCardMarkdown('streak', 'card-streak', this)">Markdown</button>
          </div>
        </article>
      </div>

      <div class="card-item" data-category="stats">
        <article class="card-frame">
          <div class="card-meta">
            <span class="card-meta-title">Developer Stats &amp; Rank</span>
            <span class="card-spec">495 × 195 SVG</span>
          </div>
          <div class="card-img-container">
            <img id="card-stats" src="/api/stats?username=13507-IN&theme=github-dark" alt="Stats Card">
          </div>
          <div class="card-actions-bar">
            <button type="button" class="card-tool-btn" onclick="downloadSvg('card-stats', 'stats.svg', this)">SVG</button>
            <button type="button" class="card-tool-btn" onclick="exportPng('card-stats', 'stats.png', 495, 195, this)">PNG @2x</button>
            <button type="button" class="card-tool-btn" onclick="copyCardUrl('card-stats', this)">URL</button>
            <button type="button" class="card-tool-btn" onclick="copyCardMarkdown('stats', 'card-stats', this)">Markdown</button>
          </div>
        </article>
      </div>

      <div class="card-item" data-category="languages">
        <article class="card-frame">
          <div class="card-meta">
            <span class="card-meta-title">Top Programming Languages</span>
            <span class="card-spec">495 × 195 SVG</span>
          </div>
          <div class="card-img-container">
            <img id="card-languages" src="/api/languages?username=13507-IN&theme=github-dark" alt="Languages Card">
          </div>
          <div class="card-actions-bar">
            <button type="button" class="card-tool-btn" onclick="downloadSvg('card-languages', 'languages.svg', this)">SVG</button>
            <button type="button" class="card-tool-btn" onclick="exportPng('card-languages', 'languages.png', 495, 195, this)">PNG @2x</button>
            <button type="button" class="card-tool-btn" onclick="copyCardUrl('card-languages', this)">URL</button>
            <button type="button" class="card-tool-btn" onclick="copyCardMarkdown('languages', 'card-languages', this)">Markdown</button>
          </div>
        </article>
      </div>

      <div class="card-item" data-category="trophies">
        <article class="card-frame">
          <div class="card-meta">
            <span class="card-meta-title">Achievements &amp; Trophies</span>
            <span class="card-spec">495 × 195 SVG</span>
          </div>
          <div class="card-img-container">
            <img id="card-trophies" src="/api/trophies?username=13507-IN&theme=github-dark&grace_days=1" alt="Trophies Card">
          </div>
          <div class="card-actions-bar">
            <button type="button" class="card-tool-btn" onclick="downloadSvg('card-trophies', 'trophies.svg', this)">SVG</button>
            <button type="button" class="card-tool-btn" onclick="exportPng('card-trophies', 'trophies.png', 495, 195, this)">PNG @2x</button>
            <button type="button" class="card-tool-btn" onclick="copyCardUrl('card-trophies', this)">URL</button>
            <button type="button" class="card-tool-btn" onclick="copyCardMarkdown('trophies', 'card-trophies', this)">Markdown</button>
          </div>
        </article>
      </div>

      <div class="card-item" data-category="rpg">
        <article class="card-frame">
          <div class="card-meta">
            <span class="card-meta-title">RPG Character Sheet</span>
            <span class="card-spec">495 × 195 SVG</span>
          </div>
          <div class="card-img-container">
            <img id="card-rpg" src="/api/rpg?username=13507-IN&theme=github-dark&grace_days=1" alt="RPG Card">
          </div>
          <div class="card-actions-bar">
            <button type="button" class="card-tool-btn" onclick="downloadSvg('card-rpg', 'rpg.svg', this)">SVG</button>
            <button type="button" class="card-tool-btn" onclick="exportPng('card-rpg', 'rpg.png', 495, 195, this)">PNG @2x</button>
            <button type="button" class="card-tool-btn" onclick="copyCardUrl('card-rpg', this)">URL</button>
            <button type="button" class="card-tool-btn" onclick="copyCardMarkdown('rpg', 'card-rpg', this)">Markdown</button>
          </div>
        </article>
      </div>

      <div class="card-item" data-category="worth">
        <article class="card-frame">
          <div class="card-meta">
            <span class="card-meta-title">Account Valuation</span>
            <span class="card-spec">495 × 195 SVG</span>
          </div>
          <div class="card-img-container">
            <img id="card-worth" src="/api/worth?username=13507-IN&theme=github-dark&grace_days=1" alt="Worth Card">
          </div>
          <div class="card-actions-bar">
            <button type="button" class="card-tool-btn" onclick="downloadSvg('card-worth', 'worth.svg', this)">SVG</button>
            <button type="button" class="card-tool-btn" onclick="exportPng('card-worth', 'worth.png', 495, 195, this)">PNG @2x</button>
            <button type="button" class="card-tool-btn" onclick="copyCardUrl('card-worth', this)">URL</button>
            <button type="button" class="card-tool-btn" onclick="copyCardMarkdown('worth', 'card-worth', this)">Markdown</button>
          </div>
        </article>
      </div>
    </div>

    <!-- Embed Code Export Center -->
    <section class="export-box" aria-labelledby="embedHeading">
      <div class="export-header">
        <h2 class="section-heading" id="embedHeading">Ready-to-Paste README Embeds</h2>
        <div class="tab-pills">
          <button type="button" class="tab-pill-btn active" onclick="switchExportTab('picture', this)">Dual-Theme &lt;picture&gt;</button>
          <button type="button" class="tab-pill-btn" onclick="switchExportTab('markdown', this)">Markdown</button>
          <button type="button" class="tab-pill-btn" onclick="switchExportTab('action', this)">GitHub Action</button>
        </div>
      </div>

      <div id="export-picture" class="code-wrapper">
        <button type="button" class="btn btn-sm copy-button" onclick="copyCodeFromPre('picture-code', this)">Copy Dual-Theme Code</button>
        <pre id="picture-code"></pre>
      </div>

      <div id="export-markdown" class="code-wrapper" style="display: none;">
        <button type="button" class="btn btn-sm copy-button" onclick="copyCodeFromPre('markdown-code', this)">Copy Markdown</button>
        <pre id="markdown-code"></pre>
      </div>

      <div id="export-action" class="code-wrapper" style="display: none;">
        <button type="button" class="btn btn-sm copy-button" onclick="copyCodeFromPre('action-yaml-code', this)">Copy Workflow YAML</button>
        <pre id="action-yaml-code">name: Update GitHub Stats &amp; RPG Cards

on:
  schedule:
    - cron: '0 */2 * * *'
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  update-stats:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Generate All Cards
        run: npx github-stats-cards --username \${{ github.repository_owner }} --timezone Asia/Kolkata --grace-days 1 --theme github-dark --output ./stats
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
      - name: Commit and Push Updated SVGs
        run: |
          git config --global user.name "github-actions[bot]"
          git config --global user.email "github-actions[bot]@users.noreply.github.com"
          git add stats/
          git commit -m "Update profile cards and stats [skip ci]" || exit 0
          git push</pre>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <span>GitHub Stats Studio &middot; Timezone-accurate README SVGs</span>
      <span><a href="/wrapped/" style="color: var(--accent); text-decoration: none;">Explore GitHub Wrapped 2026 &rarr;</a></span>
    </div>
  </footer>

  <canvas id="png-render-canvas" style="display: none;"></canvas>

  <script>
    var activeTheme = 'github-dark';
    var currentRadius = 12;
    var updateDebounceTimer = null;

    function flashButtonFeedback(btn, label) {
      if (!btn) return;
      if (!btn.dataset.origLabel) {
        btn.dataset.origLabel = btn.textContent;
      }
      btn.textContent = label;
      btn.classList.add('is-copied');
      window.clearTimeout(btn._feedbackTimer);
      btn._feedbackTimer = window.setTimeout(function () {
        btn.textContent = btn.dataset.origLabel;
        btn.classList.remove('is-copied');
      }, 1800);
    }

    function updateRadius(val) {
      currentRadius = val;
      document.getElementById('radiusValBadge').textContent = val + 'px';
      scheduleCardRefresh(250);
    }

    function getCleanUsername() {
      var raw = document.getElementById('username').value.trim().replace(/^@/, '');
      return raw || '13507-IN';
    }

    function getCardUrl(endpoint, extraParams) {
      var username = getCleanUsername();
      var timezone = document.getElementById('timezone').value.trim() || 'UTC';
      var graceDays = document.getElementById('graceDays').value;

      var params = new URLSearchParams({
        username: username,
        theme: activeTheme,
        timezone: timezone,
        grace_days: graceDays,
        border_radius: String(currentRadius)
      });
      if (extraParams) {
        Object.keys(extraParams).forEach(function (k) {
          params.set(k, String(extraParams[k]));
        });
      }
      return '/api/' + endpoint + '?' + params.toString();
    }

    function setCardImageSrc(id, url) {
      var img = document.getElementById(id);
      if (!img) return;
      img.classList.add('is-loading');
      img.onload = function () { img.classList.remove('is-loading'); };
      img.onerror = function () { img.classList.remove('is-loading'); };
      img.src = url;
    }

    function updateWrappedBridge() {
      var link = document.getElementById('openWrappedLink');
      if (link) {
        link.href = '/wrapped/?user=' + encodeURIComponent(getCleanUsername());
      }
    }

    function updateAllCards() {
      setCardImageSrc('card-banner', getCardUrl('banner'));
      setCardImageSrc('card-rpg', getCardUrl('rpg'));
      setCardImageSrc('card-worth', getCardUrl('worth'));
      setCardImageSrc('card-trophies', getCardUrl('trophies'));
      setCardImageSrc('card-streak', getCardUrl('streak'));
      setCardImageSrc('card-stats', getCardUrl('stats'));
      setCardImageSrc('card-languages', getCardUrl('languages'));
      updateWrappedBridge();
      updateExportCodes();
    }

    function scheduleCardRefresh(delayMs) {
      window.clearTimeout(updateDebounceTimer);
      updateDebounceTimer = window.setTimeout(updateAllCards, delayMs || 420);
    }

    function updateExportCodes() {
      var username = getCleanUsername();
      var origin = window.location.origin;

      var pictureCode = [
        '<!-- GitHub Profile Suite: Auto Dark/Light Mode -->',
        '<picture>',
        '  <source media="(prefers-color-scheme: dark)" srcset="' + origin + '/api/banner?username=' + username + '&theme=github-dark&grace_days=1&border_radius=' + currentRadius + '">',
        '  <source media="(prefers-color-scheme: light)" srcset="' + origin + '/api/banner?username=' + username + '&theme=default&grace_days=1&border_radius=' + currentRadius + '">',
        '  <img alt="' + username + ' GitHub Banner" src="' + origin + '/api/banner?username=' + username + '&theme=github-dark&grace_days=1&border_radius=' + currentRadius + '">',
        '</picture>',
        '',
        '<div align="center">',
        '  <img src="' + origin + '/api/rpg?username=' + username + '&theme=' + activeTheme + '&grace_days=1" alt="RPG Character" height="195" />',
        '  <img src="' + origin + '/api/worth?username=' + username + '&theme=' + activeTheme + '&grace_days=1" alt="Net Worth" height="195" />',
        '</div>',
        '',
        '<div align="center">',
        '  <img src="' + origin + '/api/trophies?username=' + username + '&theme=' + activeTheme + '&grace_days=1" alt="Trophies" height="195" />',
        '  <img src="' + origin + '/api/streak?username=' + username + '&theme=' + activeTheme + '&grace_days=1" alt="Streak Card" height="195" />',
        '</div>'
      ].join('\\n');

      var picEl = document.getElementById('picture-code');
      if (picEl) picEl.textContent = pictureCode;

      var mdCode = [
        '# ' + username + "'s GitHub Profile",
        '',
        '![' + username + ' Banner](' + origin + '/api/banner?username=' + username + '&theme=' + activeTheme + '&grace_days=1)',
        '![' + username + ' Streak](' + origin + '/api/streak?username=' + username + '&theme=' + activeTheme + '&grace_days=1)',
        '![' + username + ' Stats](' + origin + '/api/stats?username=' + username + '&theme=' + activeTheme + ')',
        '![' + username + ' Languages](' + origin + '/api/languages?username=' + username + '&theme=' + activeTheme + ')',
        '![' + username + ' Trophies](' + origin + '/api/trophies?username=' + username + '&theme=' + activeTheme + '&grace_days=1)',
        '![' + username + ' RPG Character](' + origin + '/api/rpg?username=' + username + '&theme=' + activeTheme + '&grace_days=1)',
        '![' + username + ' Valuation](' + origin + '/api/worth?username=' + username + '&theme=' + activeTheme + '&grace_days=1)'
      ].join('\\n');

      var mdEl = document.getElementById('markdown-code');
      if (mdEl) mdEl.textContent = mdCode;
    }

    function switchExportTab(tabName, btn) {
      document.querySelectorAll('.tab-pill-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      document.getElementById('export-picture').style.display = tabName === 'picture' ? 'block' : 'none';
      document.getElementById('export-markdown').style.display = tabName === 'markdown' ? 'block' : 'none';
      document.getElementById('export-action').style.display = tabName === 'action' ? 'block' : 'none';
    }

    function filterCards(category, btn) {
      document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      document.querySelectorAll('.card-item').forEach(function (item) {
        var cat = item.getAttribute('data-category');
        item.style.display = (category === 'all' || cat === category) ? 'block' : 'none';
      });
    }

    function setTheme(themeKey, el) {
      activeTheme = themeKey;
      document.querySelectorAll('.theme-card').forEach(function (c) { c.classList.remove('active'); });
      if (el) el.classList.add('active');
      document.getElementById('activeThemeBadge').textContent = themeKey;
      updateAllCards();
    }

    function setUsername(user, chipEl) {
      document.getElementById('username').value = user;
      document.querySelectorAll('.preset-chip').forEach(function (c) {
        c.classList.toggle('is-active', c === chipEl);
      });
      updateAllCards();
    }

    function detectUserTimezone() {
      try {
        var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz) {
          document.getElementById('timezone').value = tz;
          updateAllCards();
        }
      } catch (e) {}
    }

    function downloadSvg(imgId, filename, btn) {
      var img = document.getElementById(imgId);
      if (!img) return;
      fetch(img.src)
        .then(function (r) { return r.text(); })
        .then(function (svgText) {
          var blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          flashButtonFeedback(btn, 'Saved');
        });
    }

    function exportPng(imgId, filename, width, height, btn) {
      var img = document.getElementById(imgId);
      if (!img) return;
      fetch(img.src)
        .then(function (res) { return res.text(); })
        .then(function (svgText) {
          var canvas = document.getElementById('png-render-canvas');
          var ctx = canvas.getContext('2d');
          var scale = 2;
          canvas.width = width * scale;
          canvas.height = height * scale;

          var svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
          var URLObj = window.URL || window.webkitURL || window;
          var blobURL = URLObj.createObjectURL(svgBlob);

          var tempImg = new Image();
          tempImg.onload = function () {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(tempImg, 0, 0, width * scale, height * scale);
            var pngURL = canvas.toDataURL('image/png');
            var a = document.createElement('a');
            a.href = pngURL;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URLObj.revokeObjectURL(blobURL);
            flashButtonFeedback(btn, 'Saved');
          };
          tempImg.src = blobURL;
        });
    }

    function copyCardUrl(imgId, btn) {
      var img = document.getElementById(imgId);
      if (!img) return;
      var fullUrl = window.location.origin + img.getAttribute('src');
      navigator.clipboard.writeText(fullUrl).then(function () {
        flashButtonFeedback(btn, 'Copied');
      });
    }

    function copyCardMarkdown(name, imgId, btn) {
      var img = document.getElementById(imgId);
      if (!img) return;
      var fullUrl = window.location.origin + img.getAttribute('src');
      var md = '![' + name + '](' + fullUrl + ')';
      navigator.clipboard.writeText(md).then(function () {
        flashButtonFeedback(btn, 'Copied');
      });
    }

    function copyCodeFromPre(preId, btn) {
      var el = document.getElementById(preId);
      if (!el) return;
      navigator.clipboard.writeText(el.textContent).then(function () {
        flashButtonFeedback(btn, 'Copied');
      });
    }

    window.addEventListener('DOMContentLoaded', function () {
      var form = document.getElementById('profileLookupForm');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          window.clearTimeout(updateDebounceTimer);
          updateAllCards();
        });
      }

      document.getElementById('username').addEventListener('input', function () {
        document.querySelectorAll('.preset-chip').forEach(function (c) { c.classList.remove('is-active'); });
        updateWrappedBridge();
        scheduleCardRefresh(550);
      });

      document.getElementById('timezone').addEventListener('input', function () {
        scheduleCardRefresh(450);
      });

      document.getElementById('graceDays').addEventListener('change', updateAllCards);

      updateExportCodes();
      updateWrappedBridge();
    });
  </script>
</body>
</html>`;
}
