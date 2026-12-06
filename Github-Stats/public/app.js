import { CARD_FORMATS, renderSocialCard } from './canvas-card.js';
import { animateBitDecode, animateCountUp, createBitMatrixCanvas } from './motion-bits.js';
import {
  computeReportCard,
  determineArchetype,
  summarizeCalendar,
} from './shared/report-engine.mjs';

const CHAPTER_LABELS = [
  'Overview',
  'Contribution Grid',
  'Rhythm',
  'Languages',
  'Top Repos',
  'Collaboration',
  'Verdict',
];

const CHAPTER_KICKERS = [
  'CH 01 // ANNUAL OVERVIEW',
  'CH 02 // STREAK & CADENCE',
  'CH 03 // RHYTHM & PEAK',
  'CH 04 // LANGUAGE STACK',
  'CH 05 // SHIPPED REPOS',
  'CH 06 // COMMUNITY REACH',
  'CH 07 // FINAL VERDICT',
];

const state = {
  data: null,
  activeTab: 'wrapped',
  chapterIndex: 0,
  prevChapterIndex: 0,
  programmaticScrollUntil: 0,
  storyObserver: null,
  cardOptions: {
    format: 'landscape',
    theme: 'obsidian',
    showHeatmap: true,
    showImpact: true,
    showTagline: true,
  },
};

const els = {
  homeBtn: document.getElementById('homeBtn'),
  headerSearchForm: document.getElementById('headerSearchForm'),
  headerUsernameInput: document.getElementById('headerUsernameInput'),
  modeTabs: document.getElementById('modeTabs'),
  tabWrapped: document.getElementById('tabWrapped'),
  tabReport: document.getElementById('tabReport'),

  landingView: document.getElementById('landingView'),
  heroTitle: document.getElementById('heroTitle'),
  heroSearchForm: document.getElementById('heroSearchForm'),
  heroUsernameInput: document.getElementById('heroUsernameInput'),
  heroSubmitBtn: document.getElementById('heroSubmitBtn'),
  tokenInput: document.getElementById('tokenInput'),
  landingError: document.getElementById('landingError'),
  landingSpecimen: document.getElementById('landingSpecimen'),

  loadingView: document.getElementById('loadingView'),
  loadingHeading: document.getElementById('loadingHeading'),

  resultsView: document.getElementById('resultsView'),
  resultAvatar: document.getElementById('resultAvatar'),
  resultName: document.getElementById('resultName'),
  resultMeta: document.getElementById('resultMeta'),
  resultNotice: document.getElementById('resultNotice'),
  copyLinkBtn: document.getElementById('copyLinkBtn'),
  jumpReportBtn: document.getElementById('jumpReportBtn'),

  wrappedPanel: document.getElementById('wrappedPanel'),
  storyJourney: document.getElementById('storyJourney'),
  storyDeck: document.getElementById('storyDeck'),
  storyBitCanvas: document.getElementById('storyBitCanvas'),
  storyHudAvatar: document.getElementById('storyHudAvatar'),
  storyHudHandle: document.getElementById('storyHudHandle'),
  jumpSummaryBtn: document.getElementById('jumpSummaryBtn'),
  storyTopReportBtn: document.getElementById('storyTopReportBtn'),
  storyStepCaption: document.getElementById('storyStepCaption'),
  storyProgress: document.getElementById('storyProgress'),
  storyStage: document.getElementById('storyStage'),
  prevChapterBtn: document.getElementById('prevChapterBtn'),
  nextChapterBtn: document.getElementById('nextChapterBtn'),
  storyCounter: document.getElementById('storyCounter'),
  storyScrollTrack: document.getElementById('storyScrollTrack'),
  storyScrollSteps: document.querySelectorAll('.story-scroll-step[data-chapter-step]'),
  storyExportBtn: document.getElementById('storyExportBtn'),
  dossierSection: document.getElementById('dossierSection'),
  reportStudioHeading: document.getElementById('reportStudioHeading'),

  reportPanel: document.getElementById('reportPanel'),
  reportCanvas: document.getElementById('reportCanvas'),
  canvasDimLabel: document.getElementById('canvasDimLabel'),
  shareFeedback: document.getElementById('shareFeedback'),
  formatPicker: document.getElementById('formatPicker'),
  themePicker: document.getElementById('themePicker'),
  toggleHeatmap: document.getElementById('toggleHeatmap'),
  toggleImpact: document.getElementById('toggleImpact'),
  toggleTagline: document.getElementById('toggleTagline'),

  downloadPngBtn: document.getElementById('downloadPngBtn'),
  nativeShareBtn: document.getElementById('nativeShareBtn'),
  copyImageBtn: document.getElementById('copyImageBtn'),
  copyTextBtn: document.getElementById('copyTextBtn'),
  shareXBtn: document.getElementById('shareXBtn'),
  shareLinkedInBtn: document.getElementById('shareLinkedInBtn'),

  rubricRemark: document.getElementById('rubricRemark'),
  rubricOverallGrade: document.getElementById('rubricOverallGrade'),
  rubricTableBody: document.getElementById('rubricTableBody'),
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateReadable(isoDate) {
  if (!isoDate) return '—';
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatHourUtc(hour) {
  if (hour === null || hour === undefined) return 'N/A';
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${period} UTC`;
}

function getInitials(profile) {
  const base = (profile.name || profile.login || 'GH').trim();
  const parts = base.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return base.slice(0, 2).toUpperCase();
}

function renderAvatarInto(container, profile) {
  if (profile.avatar_url) {
    container.innerHTML = `<img src="/api/avatar?url=${encodeURIComponent(profile.avatar_url)}" alt="${escapeHtml(profile.login)} avatar">`;
  } else {
    container.textContent = getInitials(profile);
  }
}

function buildHeatmapHtml(calendar, idSuffix = 'main') {
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const weeksHtml = calendar.weeks.map((week, weekIdx) => {
    const cells = week.map((day) => {
      if (!day) {
        return '<span class="heatmap-cell is-empty" aria-hidden="true"></span>';
      }
      const label = `${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDateReadable(day.date)}`;
      return `<button type="button" class="heatmap-cell" data-level="${day.level}" data-date="${day.date}" data-count="${day.count}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"></button>`;
    }).join('');
    return `<div class="heatmap-week" style="--week-i: ${weekIdx}">${cells}</div>`;
  }).join('');

  return `
    <div class="heatmap-wrap" data-heatmap-root="${idSuffix}">
      <div class="heatmap-months" aria-hidden="true">
        ${monthLabels.map((m) => `<span>${m}</span>`).join('')}
      </div>
      <div class="heatmap-grid" role="grid" aria-label="2026 contribution calendar">
        ${weeksHtml}
      </div>
      <div class="heatmap-footer">
        <span class="tabular" data-heatmap-readout="${idSuffix}">
          Hover or focus any day to inspect · ${calendar.activeDays} active days in ${calendar.year}
        </span>
        <span class="heatmap-legend" aria-hidden="true">
          <span>Less</span>
          <span class="legend-swatch" style="background: var(--heat-0)"></span>
          <span class="legend-swatch" style="background: var(--heat-1)"></span>
          <span class="legend-swatch" style="background: var(--heat-2)"></span>
          <span class="legend-swatch" style="background: var(--heat-3)"></span>
          <span class="legend-swatch" style="background: var(--heat-4)"></span>
          <span>More</span>
        </span>
      </div>
    </div>
  `;
}

function wireHeatmapInteractions(root) {
  root.querySelectorAll('.heatmap-wrap').forEach((wrap) => {
    const id = wrap.getAttribute('data-heatmap-root');
    const readout = wrap.querySelector(`[data-heatmap-readout="${id}"]`);
    if (!readout) return;

    const updateReadout = (cell) => {
      const date = cell.getAttribute('data-date');
      const count = Number(cell.getAttribute('data-count'));
      if (!date) return;
      readout.textContent = `${count} contribution${count === 1 ? '' : 's'} on ${formatDateReadable(date)}`;
    };

    wrap.addEventListener('mouseover', (e) => {
      const cell = e.target.closest('.heatmap-cell[data-date]');
      if (cell) updateReadout(cell);
    });
    wrap.addEventListener('focusin', (e) => {
      const cell = e.target.closest('.heatmap-cell[data-date]');
      if (cell) updateReadout(cell);
    });
  });
}

function renderSpecimenPreview() {
  // Deterministic preview specimen on landing page using shared report-engine
  const sampleDays = [];
  const start = new Date(Date.UTC(2026, 0, 1));
  const end = new Date(Date.UTC(2026, 11, 5));
  let dayNum = 0;
  while (start <= end) {
    const iso = start.toISOString().slice(0, 10);
    const active = (dayNum * 7 + start.getUTCDay()) % 5 !== 0;
    const count = active ? ((dayNum * 13) % 14) + 1 : 0;
    const level = count === 0 ? 0 : count >= 12 ? 4 : count >= 8 ? 3 : count >= 4 ? 2 : 1;
    sampleDays.push({ date: iso, count, level });
    start.setUTCDate(start.getUTCDate() + 1);
    dayNum += 1;
  }

  const calendar = summarizeCalendar(sampleDays, 2026, '2026-12-05');
  const languages = {
    languages: [
      { name: 'TypeScript', percentage: 48, color: '#3178c6' },
      { name: 'Rust', percentage: 29, color: '#dea584' },
      { name: 'Go', percentage: 15, color: '#00ADD8' },
      { name: 'Python', percentage: 8, color: '#3572A5' },
    ],
    totalDistinct: 4,
    primaryLanguage: 'TypeScript',
  };
  const repoStats = {
    publicRepos: 48,
    totalStars: 3777,
    totalForks: 290,
    activeRepos2026: 12,
  };
  const collaboration = { prs2026: 94, issues2026: 41, reviews2026: 63 };
  const profile = { followers: 2840 };

  const reportCard = computeReportCard({ calendar, languages, repoStats, collaboration, profile });
  const archetype = determineArchetype({ calendar, languages, repoStats, collaboration, events: null });

  els.landingSpecimen.innerHTML = `
    <div class="specimen-top">
      <div class="specimen-user">
        <div class="avatar-circle">MC</div>
        <div>
          <strong style="display:block; font-family: var(--font-display); font-size: 1.15rem;">Maya Chen</strong>
          <span class="mono choice-sub">@maya-chen · Sample 2026 Card</span>
        </div>
      </div>
      <div class="grade-stamp tabular" aria-label="Overall Grade ${reportCard.overallGrade}">${reportCard.overallGrade}</div>
    </div>

    <div class="specimen-metrics">
      <div class="metric-cell">
        <span class="metric-val tabular">${calendar.totalContributions.toLocaleString('en-US')}</span>
        <span class="metric-lbl">2026 contributions</span>
      </div>
      <div class="metric-cell">
        <span class="metric-val tabular">${calendar.longestStreak.length}d</span>
        <span class="metric-lbl">Longest streak</span>
      </div>
      <div class="metric-cell">
        <span class="metric-val tabular">${calendar.activeDays}</span>
        <span class="metric-lbl">Active days</span>
      </div>
    </div>

    ${buildHeatmapHtml(calendar, 'specimen')}

    <div class="specimen-subjects">
      ${reportCard.subjects.map((s) => `
        <div class="subject-line">
          <span>${escapeHtml(s.label)}</span>
          <span class="subject-grade tabular">${escapeHtml(s.grade)}</span>
        </div>
      `).join('')}
    </div>

    <p class="choice-sub" style="margin: 14px 0 0;">
      Archetype: <strong style="color: var(--ink);">${escapeHtml(archetype.title)}</strong> · Ready to export at 1200×675, 1080×1080, or 1080×1920.
    </p>
  `;
  wireHeatmapInteractions(els.landingSpecimen);
}

function setView(viewName) {
  const landingHeadingTag = viewName === 'landing' ? 'h1' : 'h2';
  if (els.heroTitle.tagName.toLowerCase() !== landingHeadingTag) {
    const replacement = document.createElement(landingHeadingTag);
    for (const attribute of els.heroTitle.attributes) {
      replacement.setAttribute(attribute.name, attribute.value);
    }
    while (els.heroTitle.firstChild) replacement.append(els.heroTitle.firstChild);
    els.heroTitle.replaceWith(replacement);
    els.heroTitle = replacement;
  }

  els.landingView.classList.toggle('hidden', viewName !== 'landing');
  els.loadingView.classList.toggle('hidden', viewName !== 'loading');
  els.resultsView.classList.toggle('hidden', viewName !== 'results');

  const showResultNav = viewName === 'results';
  els.headerSearchForm.classList.toggle('hidden', !showResultNav);
  els.modeTabs.classList.toggle('hidden', !showResultNav);
  window.requestAnimationFrame(updateDeckGeometry);
}

function setTab(tabName) {
  state.activeTab = tabName;
  const isWrapped = tabName === 'wrapped';

  els.tabWrapped.setAttribute('aria-selected', String(isWrapped));
  els.tabReport.setAttribute('aria-selected', String(!isWrapped));
  els.wrappedPanel.classList.toggle('hidden', !isWrapped);
  els.reportPanel.classList.toggle('hidden', isWrapped);

  if (!isWrapped && state.data) {
    refreshSocialCard();
  }
  window.requestAnimationFrame(updateDeckGeometry);
  syncUrlParams();
}

function openReportStudio() {
  setTab('report');
  window.requestAnimationFrame(() => {
    els.reportStudioHeading.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
    els.reportStudioHeading.focus({ preventScroll: true });
  });
}

function syncUrlParams() {
  if (!state.data) return;
  const url = new URL(window.location.href);
  url.searchParams.set('user', state.data.isSample ? `demo-${state.data.profile.login.split('-')[0]}` : state.data.profile.login);
  url.searchParams.set('tab', state.activeTab);
  window.history.replaceState({}, '', url.toString());
}

function renderStoryProgress(scrollProgress = null) {
  if (!els.storyProgress.querySelector('.story-step-btn')) {
    els.storyProgress.innerHTML = CHAPTER_LABELS.map((label, idx) => `
      <button type="button" class="story-step-btn" data-chapter="${idx}" aria-label="Chapter ${idx + 1}: ${label}">
        <span class="story-step-bar"><span class="story-step-fill"></span></span>
        <span class="story-step-name">${label}</span>
      </button>
    `).join('');
  }

  const total = CHAPTER_LABELS.length;
  els.storyProgress.querySelectorAll('.story-step-btn[data-chapter]').forEach((button) => {
    const idx = Number(button.getAttribute('data-chapter'));
    button.classList.toggle('is-active', idx === state.chapterIndex);
    button.classList.toggle('is-done', idx < state.chapterIndex);
    if (idx === state.chapterIndex) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');

    let fill;
    if (scrollProgress !== null) {
      fill = Math.max(0, Math.min(1, scrollProgress * total - idx));
    } else {
      fill = idx <= state.chapterIndex ? 1 : 0;
    }
    button.style.setProperty('--step-fill', fill.toFixed(3));
  });

  els.storyScrollSteps.forEach((step) => {
    const idx = Number(step.getAttribute('data-chapter-step'));
    step.classList.toggle('is-active', idx === state.chapterIndex);
    if (idx === state.chapterIndex) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });

  els.storyCounter.textContent = `Chapter ${state.chapterIndex + 1} of ${CHAPTER_LABELS.length}`;
  els.prevChapterBtn.disabled = state.chapterIndex === 0;
  els.nextChapterBtn.textContent = state.chapterIndex === CHAPTER_LABELS.length - 1
    ? 'Open Report Card'
    : 'Next Chapter';
}

const bitCanvas = createBitMatrixCanvas(els.storyBitCanvas, els.storyDeck);
let lastControlsLift = -1;
let scrollRafId = 0;

function updateStoryScrollFrame() {
  scrollRafId = 0;
  if (!els.storyJourney || !els.storyDeck) return;
  const isVisible = !els.resultsView.classList.contains('hidden') && state.activeTab === 'wrapped';
  if (!isVisible) {
    bitCanvas.setActive(false);
    return;
  }

  const rect = els.storyJourney.getBoundingClientRect();
  const controlsLift = Math.max(0, Math.round(rect.top));
  if (controlsLift !== lastControlsLift) {
    lastControlsLift = controlsLift;
    els.storyDeck.style.setProperty('--controls-lift', `${controlsLift}px`);
    els.storyDeck.classList.toggle('is-fullscreen-pinned', controlsLift <= 2);
  }

  const inViewport = rect.bottom > 0 && rect.top < window.innerHeight;
  bitCanvas.setActive(inViewport);

  if (!state.data) return;

  const stickyRange = Math.max(1, els.storyJourney.offsetHeight - window.innerHeight);
  const progress = Math.max(0, Math.min(1, -rect.top / stickyRange));
  const total = CHAPTER_LABELS.length;

  // Update real-time scrubbed progress bars
  els.storyProgress.querySelectorAll('.story-step-btn[data-chapter]').forEach((button) => {
    const idx = Number(button.getAttribute('data-chapter'));
    const fill = Math.max(0, Math.min(1, progress * total - idx));
    button.style.setProperty('--step-fill', fill.toFixed(3));
  });

  if (performance.now() < state.programmaticScrollUntil) return;

  const targetChapter = Math.min(total - 1, Math.floor(progress * total));
  if (targetChapter !== state.chapterIndex) {
    state.prevChapterIndex = state.chapterIndex;
    state.chapterIndex = targetChapter;
    renderStoryChapter(progress);
  }
}

function scheduleStoryScrollUpdate() {
  if (scrollRafId) return;
  scrollRafId = window.requestAnimationFrame(updateStoryScrollFrame);
}

function updateDeckGeometry() {
  updateStoryScrollFrame();
}

function scrollToChapter(index) {
  const journey = els.storyJourney;
  if (!journey) return;

  const journeyTop = window.scrollY + journey.getBoundingClientRect().top;
  const stickyRange = Math.max(0, journey.offsetHeight - window.innerHeight);
  const total = CHAPTER_LABELS.length;

  let destination;
  if (index <= 0) {
    destination = journeyTop;
  } else if (index >= total - 1) {
    destination = journeyTop + stickyRange;
  } else {
    destination = journeyTop + ((index + 0.35) / total) * stickyRange;
  }

  state.programmaticScrollUntil = performance.now() + 700;
  window.scrollTo({
    top: destination,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
}

function navigateToChapter(index) {
  const nextIndex = Math.max(0, Math.min(CHAPTER_LABELS.length - 1, index));
  if (nextIndex === state.chapterIndex) {
    scrollToChapter(nextIndex);
    return;
  }
  state.prevChapterIndex = state.chapterIndex;
  state.chapterIndex = nextIndex;
  renderStoryChapter();
  scrollToChapter(nextIndex);
}

function bindStoryScroll() {
  // Scroll progress is driven smoothly in updateStoryScrollFrame via rAF
}

function renderMonthlyBars(months, peakLabel) {
  const maxVal = Math.max(1, ...months.map((m) => m.total));
  return `
    <div class="bar-chart" aria-label="Monthly contributions in 2026">
      ${months.map((m, idx) => {
        const pct = Math.max(3, Math.round((m.total / maxVal) * 100));
        const isPeak = m.label === peakLabel && m.total > 0;
        return `
          <div class="bar-col ${isPeak ? 'is-peak' : ''}" style="--bar-i: ${idx}" title="${m.label}: ${m.total} contributions">
            <div class="bar-fill" style="height: ${pct}%"></div>
            <span class="bar-lbl">${m.shortLabel}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderWeekdayRows(weekdays, peakLabel) {
  const maxVal = Math.max(1, ...weekdays.map((w) => w.total));
  return `
    <div class="weekday-rows">
      ${weekdays.map((w, idx) => {
        const pct = Math.round((w.total / maxVal) * 100);
        const isPeak = w.label === peakLabel && w.total > 0;
        return `
          <div class="weekday-row ${isPeak ? 'is-peak' : ''}" style="--row-i: ${idx}">
            <span>${w.shortLabel}</span>
            <div class="weekday-track"><div class="weekday-fill" style="width: ${pct}%"></div></div>
            <span class="tabular" style="text-align:right; color: var(--muted);">${w.total}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderLanguageBreakdown(languages) {
  if (!languages.languages.length) {
    return '<p class="chapter-subtitle">No public repositories with detected primary languages yet.</p>';
  }
  return `
    <div class="lang-bar" aria-hidden="true">
      ${languages.languages.map((l, index) => `<div data-tone="${index % 5}" style="--lang-i: ${index}; width: ${l.percentage}%;"></div>`).join('')}
    </div>
    <div class="lang-list">
      ${languages.languages.map((l, index) => `
        <div class="lang-item" style="--lang-i: ${index}">
          <span class="lang-name">
            <span class="lang-dot" data-tone="${index % 5}"></span>
            <span>${escapeHtml(l.name)}</span>
          </span>
          <span class="tabular" style="color: var(--muted);">${l.percentage}%</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderRepoCards(repos) {
  if (!repos.length) {
    return '<p class="chapter-subtitle">No public repositories found on this account.</p>';
  }
  return `
    <div class="repo-grid">
      ${repos.map((r, index) => `
        <a class="repo-card" style="--repo-i: ${index}" href="${escapeHtml(r.html_url)}" target="_blank" rel="noopener noreferrer">
          <div>
            <h3 class="repo-title">${escapeHtml(r.name)}</h3>
            <p class="repo-desc">${escapeHtml(r.description || 'No description provided.')}</p>
          </div>
          <div class="repo-foot tabular">
            ${r.language ? `<span>${escapeHtml(r.language)}</span>` : ''}
            <span>${r.stargazers_count.toLocaleString('en-US')} stars</span>
            <span>${r.forks_count.toLocaleString('en-US')} forks</span>
          </div>
        </a>
      `).join('')}
    </div>
  `;
}

function renderStoryChapter(scrollProgress = null) {
  const d = state.data;
  if (!d) return;

  renderStoryProgress(scrollProgress);
  const idx = state.chapterIndex;
  const kicker = CHAPTER_KICKERS[idx] || `CH 0${idx + 1}`;
  let html = '';

  if (idx === 0) {
    const joinedYear = d.profile.created_at ? new Date(d.profile.created_at).getUTCFullYear() : '—';
    html = `
      <div>
        <span class="chapter-kicker" data-bit-kicker>${kicker}</span>
        <h2 class="chapter-title">${escapeHtml(d.profile.name || d.profile.login)}’s year in code.</h2>
        <p class="chapter-subtitle">
          ${d.profile.bio ? escapeHtml(d.profile.bio) : `Shipping on GitHub since ${joinedYear}.`}
        </p>
      </div>
      <div class="hero-stat-row">
        <div class="stat-tile" style="--i: 0">
          <span class="stat-tile-num tabular">${d.calendar.totalContributions.toLocaleString('en-US')}</span>
          <span class="stat-tile-lbl">Total ${d.year} contributions</span>
        </div>
        <div class="stat-tile" style="--i: 1">
          <span class="stat-tile-num tabular">${d.calendar.activeDays} / ${d.calendar.elapsedDays}</span>
          <span class="stat-tile-lbl">Active days (${d.calendar.activeRatePct}%)</span>
        </div>
        <div class="stat-tile" style="--i: 2">
          <span class="stat-tile-num tabular">${d.calendar.decemberContributions}</span>
          <span class="stat-tile-lbl">December contributions</span>
        </div>
        <div class="stat-tile" style="--i: 3">
          <span class="stat-tile-num tabular">${joinedYear}</span>
          <span class="stat-tile-lbl">On GitHub since</span>
        </div>
      </div>
    `;
  } else if (idx === 1) {
    html = `
      <div>
        <span class="chapter-kicker" data-bit-kicker>${kicker}</span>
        <h2 class="chapter-title">${d.calendar.longestStreak.length}-day longest streak.</h2>
        <p class="chapter-subtitle">
          Peak output hit on ${formatDateReadable(d.calendar.bestDay.date)} with ${d.calendar.bestDay.count} contributions.
          ${d.calendar.currentStreak.length > 0 ? `Current December streak: ${d.calendar.currentStreak.length} days.` : ''}
        </p>
      </div>
      ${buildHeatmapHtml(d.calendar, 'chapter')}
    `;
  } else if (idx === 2) {
    const scheduleText = d.events.totalSampled > 0
      ? `Recent public activity leans ${d.events.scheduleWindow.toLowerCase()} (peak around ${formatHourUtc(d.events.peakHourUtc)}).`
      : 'Not enough recent public events to estimate time-of-day windows.';
    html = `
      <div>
        <span class="chapter-kicker" data-bit-kicker>${kicker}</span>
        <h2 class="chapter-title">${escapeHtml(d.calendar.busiestMonth.label)} was your loudest month.</h2>
        <p class="chapter-subtitle">
          You shipped ${d.calendar.busiestMonth.total.toLocaleString('en-US')} contributions in ${escapeHtml(d.calendar.busiestMonth.label)}, and ${escapeHtml(d.calendar.busiestWeekday.label)}s led your week. ${scheduleText}
        </p>
      </div>
      <div class="two-col">
        <div class="panel" style="--i: 0; background: rgba(10, 14, 20, 0.72);">
          <h3 class="panel-title">By Month (${d.year})</h3>
          ${renderMonthlyBars(d.calendar.months, d.calendar.busiestMonth.label)}
        </div>
        <div class="panel" style="--i: 1; background: rgba(10, 14, 20, 0.72);">
          <h3 class="panel-title">By Weekday (${d.calendar.weekendSharePct}% weekend)</h3>
          ${renderWeekdayRows(d.calendar.weekdays, d.calendar.busiestWeekday.label)}
        </div>
      </div>
    `;
  } else if (idx === 3) {
    html = `
      <div>
        <span class="chapter-kicker" data-bit-kicker>${kicker}</span>
        <h2 class="chapter-title">${escapeHtml(d.languages.primaryLanguage || 'Polyglot')} led the stack.</h2>
        <p class="chapter-subtitle">
          Across ${d.repoStats.activeRepos2026} repositories pushed in ${d.year}, you worked across ${d.languages.totalDistinct} distinct languages.
        </p>
      </div>
      ${renderLanguageBreakdown(d.languages)}
    `;
  } else if (idx === 4) {
    html = `
      <div>
        <span class="chapter-kicker" data-bit-kicker>${kicker}</span>
        <h2 class="chapter-title">What you built and maintained.</h2>
        <p class="chapter-subtitle">
          Top public repositories ranked by ${d.year} activity and community stars.
        </p>
      </div>
      ${renderRepoCards(d.repoStats.topRepos.slice(0, 4))}
    `;
  } else if (idx === 5) {
    html = `
      <div>
        <span class="chapter-kicker" data-bit-kicker>${kicker}</span>
        <h2 class="chapter-title">${d.repoStats.totalStars.toLocaleString('en-US')} stars across public work.</h2>
        <p class="chapter-subtitle">
          Pull requests, issue triage, reviews, and community adoption across your GitHub account.
        </p>
      </div>
      <div class="hero-stat-row">
        <div class="stat-tile" style="--i: 0">
          <span class="stat-tile-num tabular">${d.collaboration.prs2026.toLocaleString('en-US')}</span>
          <span class="stat-tile-lbl">PRs opened in ${d.year}</span>
        </div>
        <div class="stat-tile" style="--i: 1">
          <span class="stat-tile-num tabular">${d.collaboration.issues2026.toLocaleString('en-US')}</span>
          <span class="stat-tile-lbl">Issues opened in ${d.year}</span>
        </div>
        <div class="stat-tile" style="--i: 2">
          <span class="stat-tile-num tabular">${d.repoStats.totalForks.toLocaleString('en-US')}</span>
          <span class="stat-tile-lbl">Total forks</span>
        </div>
        <div class="stat-tile" style="--i: 3">
          <span class="stat-tile-num tabular">${d.profile.followers.toLocaleString('en-US')}</span>
          <span class="stat-tile-lbl">Followers</span>
        </div>
      </div>
    `;
  } else {
    html = `
      <div class="verdict-hero">
        <div>
          <span class="chapter-kicker" data-bit-kicker>${kicker}</span>
          <h2 class="chapter-title">${escapeHtml(d.archetype.title)} · Grade ${escapeHtml(d.reportCard.overallGrade)}</h2>
          <p class="chapter-subtitle">${escapeHtml(d.archetype.tagline)}</p>
        </div>
        <div class="verdict-grade-badge tabular" aria-label="Overall Grade ${escapeHtml(d.reportCard.overallGrade)}">${escapeHtml(d.reportCard.overallGrade)}</div>
      </div>
      <div class="hero-stat-row">
        ${d.reportCard.subjects.slice(0, 4).map((s, sIdx) => `
          <div class="stat-tile" style="--i: ${sIdx}">
            <span class="stat-tile-num tabular" style="color: var(--accent);">${escapeHtml(s.grade)}</span>
            <span class="stat-tile-lbl">${escapeHtml(s.label)} · ${s.score}/100</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  els.storyStage.classList.add('is-entering');
  els.storyStage.classList.toggle('is-overview', idx === 0);
  els.storyStage.innerHTML = html;
  els.storyDeck.setAttribute('data-chapter', String(idx));

  if (els.storyStepCaption) {
    const activeStep = els.storyScrollTrack.querySelector(`[data-chapter-step="${idx}"] p`);
    if (activeStep) els.storyStepCaption.textContent = activeStep.textContent;
  }

  const direction = idx >= state.prevChapterIndex ? 1 : -1;
  bitCanvas.setChapter(idx, direction);
  animateBitDecode(els.storyStage.querySelector('[data-bit-kicker]'), kicker, { duration: 420 });
  els.storyStage.querySelectorAll('.stat-tile-num, .verdict-grade-badge').forEach((el) => {
    animateCountUp(el, { duration: 640 });
  });

  wireHeatmapInteractions(els.storyStage);
}

function renderDossier() {
  const d = state.data;
  if (!d) return;

  els.dossierSection.innerHTML = `
    <div class="section-heading-row" style="margin-top: 12px;">
      <h2 class="section-heading">Full ${d.year} Summary</h2>
      <span class="choice-sub">Complete annual ledger for @${escapeHtml(d.profile.login)}</span>
    </div>

    <div class="panel">
      <h3 class="panel-title">52-Week Contribution Calendar</h3>
      ${buildHeatmapHtml(d.calendar, 'dossier')}
    </div>

    <div class="two-col dossier-monthly-grid">
      <div class="panel">
        <h3 class="panel-title">Monthly Activity</h3>
        ${renderMonthlyBars(d.calendar.months, d.calendar.busiestMonth.label)}
      </div>
      <div class="panel">
        <h3 class="panel-title">Weekday Distribution</h3>
        ${renderWeekdayRows(d.calendar.weekdays, d.calendar.busiestWeekday.label)}
      </div>
    </div>

    <div class="two-col dossier-language-grid">
      <div class="panel">
        <h3 class="panel-title">Language Breakdown</h3>
        ${renderLanguageBreakdown(d.languages)}
      </div>
      <div class="panel">
        <h3 class="panel-title">2026 Report Card Summary (${escapeHtml(d.reportCard.overallGrade)})</h3>
        <p class="choice-sub" style="margin: 0 0 12px;">${escapeHtml(d.reportCard.remark)}</p>
        <div class="weekday-rows">
          ${d.reportCard.subjects.map((s) => `
            <div class="weekday-row is-peak">
              <span style="min-width: 105px;">${escapeHtml(s.label)}</span>
              <div class="weekday-track"><div class="weekday-fill" style="width: ${s.score}%"></div></div>
              <span class="rubric-grade tabular" style="text-align:right;">${escapeHtml(s.grade)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="panel">
      <h3 class="panel-title">Repositories Active &amp; Notable in ${d.year}</h3>
      ${renderRepoCards(d.repoStats.topRepos)}
    </div>
  `;
  wireHeatmapInteractions(els.dossierSection);
}

function renderRubricTable() {
  const d = state.data;
  if (!d) return;

  els.rubricOverallGrade.textContent = d.reportCard.overallGrade;
  els.rubricRemark.textContent = d.reportCard.remark;

  els.rubricTableBody.innerHTML = d.reportCard.subjects.map((s) => `
    <tr>
      <td><strong>${escapeHtml(s.label)}</strong></td>
      <td style="color: var(--muted);">${escapeHtml(s.detail)}</td>
      <td class="num tabular">${s.score} / 100</td>
      <td class="num rubric-grade tabular">${escapeHtml(s.grade)}</td>
    </tr>
  `).join('');
}

async function refreshSocialCard() {
  if (!state.data) return;
  const spec = CARD_FORMATS[state.cardOptions.format] || CARD_FORMATS.landscape;
  els.canvasDimLabel.textContent = spec.label;
  await renderSocialCard(els.reportCanvas, state.data, state.cardOptions);
}

function renderLoadedProfile(data) {
  state.data = data;
  state.chapterIndex = 0;
  state.prevChapterIndex = 0;

  renderAvatarInto(els.resultAvatar, data.profile);
  renderAvatarInto(els.storyHudAvatar, data.profile);
  els.storyHudHandle.textContent = `@${data.profile.login}`;
  els.resultName.textContent = data.profile.name || data.profile.login;

  const metaParts = [
    `<a class="mono" href="${escapeHtml(data.profile.html_url)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(data.profile.login)}</a>`,
    data.profile.company ? `<span>${escapeHtml(data.profile.company)}</span>` : '',
    data.profile.location ? `<span>${escapeHtml(data.profile.location)}</span>` : '',
    `<span class="source-badge">${
      data.isSample
        ? 'Offline 2026 Sample'
        : data.source === 'graphql'
          ? (data.collaboration.includesPrivate ? 'GraphQL · Public + Private' : 'GraphQL · Verified')
          : 'Public GitHub Data'
    }</span>`,
  ].filter(Boolean);
  els.resultMeta.innerHTML = metaParts.join('');

  if (data.collaboration.searchLimited && !data.isSample) {
    els.resultNotice.textContent = 'GitHub Search rate limit reached for PR/issue counts; showing fallback counts from recent public events. Add a Personal Access Token for exact full-year counts.';
    els.resultNotice.classList.remove('hidden');
  } else if (data.isSample) {
    els.resultNotice.textContent = 'Viewing a sample 2026 profile. Enter any real GitHub username above to load live stats.';
    els.resultNotice.classList.remove('hidden');
  } else {
    els.resultNotice.classList.add('hidden');
  }

  els.headerUsernameInput.value = data.profile.login;

  renderStoryChapter();
  renderDossier();
  renderRubricTable();
  setView('results');
  setTab(state.activeTab);
}

async function loadUser(username, { tab = null } = {}) {
  const trimmed = (username || '').trim().replace(/^@/, '');
  if (!trimmed) return;

  if (tab) state.activeTab = tab;
  els.landingError.classList.add('hidden');
  els.loadingHeading.textContent = `Fetching ${trimmed}’s 2026 GitHub ledger…`;
  setView('loading');

  const headers = {};
  const token = els.tokenInput.value.trim();
  if (token) {
    headers['x-github-token'] = token;
  }

  try {
    const res = await fetch(`/api/wrapped/${encodeURIComponent(trimmed)}?year=2026`, { headers });
    const payload = await res.json();
    if (!res.ok) {
      throw new Error(payload.error || 'Could not load GitHub profile.');
    }
    renderLoadedProfile(payload);
    trackEvent('wrapped_load', { sample: Boolean(payload.isSample) });
  } catch (err) {
    setView('landing');
    els.landingError.textContent = err.message || 'Unable to load that GitHub username.';
    els.landingError.classList.remove('hidden');
  }
}

function trackEvent(name, properties = undefined) {
  if (typeof window.va !== 'function') return;
  try {
    if (properties) window.va('event', { name, data: properties });
    else window.va('event', { name });
  } catch {
    // Ignore analytics errors
  }
}

function getWrappedHomeUrl() {
  return `${window.location.origin}/wrapped`;
}

function getWrappedShareUrl() {
  const base = getWrappedHomeUrl();
  if (!state.data) return base;
  const userSlug = state.data.isSample
    ? `demo-${state.data.profile.login.split('-')[0]}`
    : state.data.profile.login;
  return `${base}/?user=${encodeURIComponent(userSlug)}`;
}

function getCardFilename() {
  if (!state.data) return 'github-wrapped-2026.png';
  return `github-wrapped-${state.data.year}-${state.data.profile.login}-${state.cardOptions.format}.png`;
}

function buildSharePostText() {
  const d = state.data;
  if (!d) return '';
  const topLang = d.languages.primaryLanguage || 'code';
  return [
    `My ${d.year} GitHub Wrapped & Report Card (${d.reportCard.overallGrade}):`,
    `• ${d.calendar.totalContributions.toLocaleString('en-US')} contributions across ${d.calendar.activeDays} days`,
    `• ${d.calendar.longestStreak.length}-day longest streak (peak month: ${d.calendar.busiestMonth.label})`,
    `• Top language: ${topLang} · Archetype: ${d.archetype.title}`,
    `Card: ${getWrappedShareUrl()}`,
    `Create yours: ${getWrappedHomeUrl()}`,
  ].join('\n');
}

function setShareFeedback(message) {
  els.shareFeedback.textContent = message;
  window.clearTimeout(setShareFeedback._timer);
  setShareFeedback._timer = window.setTimeout(() => {
    els.shareFeedback.textContent = '';
  }, 6000);
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not export PNG blob.'));
    }, 'image/png');
  });
}

function triggerPngDownload(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = getCardFilename();
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function copyCardImageForShare({ skipRefresh = false } = {}) {
  if (!state.data) return { copied: false, downloaded: false };
  if (!skipRefresh || els.reportCanvas.width === 0) {
    await refreshSocialCard();
  }
  const blob = await canvasToPngBlob(els.reportCanvas);
  if (navigator.clipboard && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return { copied: true, downloaded: false, blob };
    } catch {
      // Fall back to downloading the PNG below
    }
  }
  triggerPngDownload(blob);
  return { copied: false, downloaded: true, blob };
}

function supportsNativeFileShare() {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const probe = new File([''], 'card.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

function bindEvents() {
  els.homeBtn.addEventListener('click', () => {
    setView('landing');
    const url = new URL(window.location.href);
    url.searchParams.delete('user');
    url.searchParams.delete('tab');
    window.history.replaceState({}, '', url.toString());
  });

  els.heroSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loadUser(els.heroUsernameInput.value, { tab: 'wrapped' });
  });

  els.headerSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loadUser(els.headerUsernameInput.value);
  });

  document.querySelectorAll('.preset-btn[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset');
      els.heroUsernameInput.value = preset;
      loadUser(preset, { tab: 'wrapped' });
    });
  });

  els.tabWrapped.addEventListener('click', () => setTab('wrapped'));
  els.tabReport.addEventListener('click', () => setTab('report'));
  els.jumpReportBtn.addEventListener('click', openReportStudio);
  els.storyExportBtn.addEventListener('click', openReportStudio);
  els.storyTopReportBtn.addEventListener('click', openReportStudio);
  els.jumpSummaryBtn.addEventListener('click', () => {
    els.dossierSection.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  });

  els.copyLinkBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      els.copyLinkBtn.textContent = 'Link Copied';
      window.setTimeout(() => { els.copyLinkBtn.textContent = 'Copy Share Link'; }, 2000);
    } catch {
      els.copyLinkBtn.textContent = 'Copy Failed';
    }
  });

  els.storyProgress.addEventListener('click', (e) => {
    const btn = e.target.closest('.story-step-btn[data-chapter]');
    if (!btn) return;
    navigateToChapter(Number(btn.getAttribute('data-chapter')));
  });

  els.prevChapterBtn.addEventListener('click', () => {
    if (state.chapterIndex > 0) navigateToChapter(state.chapterIndex - 1);
  });

  els.nextChapterBtn.addEventListener('click', () => {
    if (state.chapterIndex < CHAPTER_LABELS.length - 1) {
      navigateToChapter(state.chapterIndex + 1);
    } else {
      openReportStudio();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!state.data || state.activeTab !== 'wrapped') return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowRight' && state.chapterIndex < CHAPTER_LABELS.length - 1) {
      navigateToChapter(state.chapterIndex + 1);
    } else if (e.key === 'ArrowLeft' && state.chapterIndex > 0) {
      navigateToChapter(state.chapterIndex - 1);
    }
  });

  els.formatPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-format]');
    if (!btn) return;
    state.cardOptions.format = btn.getAttribute('data-format');
    els.formatPicker.querySelectorAll('[data-format]').forEach((b) => {
      b.classList.toggle('is-selected', b === btn);
    });
    refreshSocialCard();
  });

  els.themePicker.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme]');
    if (!btn) return;
    state.cardOptions.theme = btn.getAttribute('data-theme');
    els.themePicker.querySelectorAll('[data-theme]').forEach((b) => {
      b.classList.toggle('is-selected', b === btn);
    });
    refreshSocialCard();
  });

  [
    [els.toggleHeatmap, 'showHeatmap'],
    [els.toggleImpact, 'showImpact'],
    [els.toggleTagline, 'showTagline'],
  ].forEach(([checkbox, key]) => {
    checkbox.addEventListener('change', () => {
      state.cardOptions[key] = checkbox.checked;
      refreshSocialCard();
    });
  });

  els.downloadPngBtn.addEventListener('click', async () => {
    if (!state.data) return;
    try {
      await refreshSocialCard();
      const blob = await canvasToPngBlob(els.reportCanvas);
      triggerPngDownload(blob);
      trackEvent('wrapped_download_png', { format: state.cardOptions.format });
      setShareFeedback('Downloaded high-resolution PNG card.');
    } catch {
      setShareFeedback('PNG export failed in this browser.');
    }
  });

  els.nativeShareBtn.addEventListener('click', async () => {
    if (!state.data) return;
    try {
      if (els.reportCanvas.width === 0) await refreshSocialCard();
      const blob = await canvasToPngBlob(els.reportCanvas);
      const file = new File([blob], getCardFilename(), { type: 'image/png' });
      await navigator.share({
        title: `${state.data.profile.name || state.data.profile.login} — ${state.data.year} GitHub Wrapped`,
        text: buildSharePostText(),
        url: getWrappedShareUrl(),
        files: [file],
      });
      trackEvent('wrapped_native_share', { format: state.cardOptions.format });
      setShareFeedback('Shared card image and wrapped link.');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setShareFeedback('System share unavailable here — use Share on X / LinkedIn or Download PNG.');
      }
    }
  });

  els.copyImageBtn.addEventListener('click', async () => {
    if (!state.data) return;
    try {
      const result = await copyCardImageForShare({ skipRefresh: false });
      trackEvent('wrapped_copy_image', { copied: result.copied });
      if (result.copied) {
        setShareFeedback('Card image copied to clipboard. Paste straight into X, LinkedIn, or Slack.');
      } else {
        setShareFeedback('Clipboard blocked — downloaded PNG card instead.');
      }
    } catch {
      setShareFeedback('Could not export PNG card.');
    }
  });

  els.copyTextBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildSharePostText());
      setShareFeedback('Post caption + /wrapped link copied to clipboard.');
    } catch {
      setShareFeedback('Could not copy text to clipboard.');
    }
  });

  els.shareXBtn.addEventListener('click', async () => {
    if (!state.data) return;
    const text = buildSharePostText();
    let prep = { copied: false, downloaded: false };
    try {
      prep = await copyCardImageForShare({ skipRefresh: els.reportCanvas.width > 0 });
    } catch {
      // Proceed to open composer even if image preparation failed
    }
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    trackEvent('wrapped_share_x', { format: state.cardOptions.format });
    setShareFeedback(
      prep.copied
        ? 'Opened X with your /wrapped link and copied the PNG card — press Ctrl+V (Cmd+V) in X to attach it.'
        : 'Opened X with your /wrapped link and downloaded the PNG card — drag or attach it to your post.',
    );
  });

  els.shareLinkedInBtn.addEventListener('click', async () => {
    if (!state.data) return;
    const text = buildSharePostText();
    let prep = { copied: false, downloaded: false };
    try {
      prep = await copyCardImageForShare({ skipRefresh: els.reportCanvas.width > 0 });
    } catch {
      // Proceed to open composer even if image preparation failed
    }
    const shareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
    trackEvent('wrapped_share_linkedin', { format: state.cardOptions.format });
    setShareFeedback(
      prep.copied
        ? 'Opened LinkedIn with your /wrapped link and copied the PNG card — press Ctrl+V (Cmd+V) in the post box to attach it.'
        : 'Opened LinkedIn with your /wrapped link and downloaded the PNG card — attach it to your post.',
    );
  });
}

function init() {
  renderSpecimenPreview();
  if (supportsNativeFileShare()) {
    els.nativeShareBtn.classList.remove('hidden');
  }
  bindEvents();
  updateDeckGeometry();
  window.addEventListener('scroll', scheduleStoryScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleStoryScrollUpdate, { passive: true });

  const params = new URLSearchParams(window.location.search);
  const initialUser = params.get('user');
  const initialTab = params.get('tab') === 'report' ? 'report' : 'wrapped';
  if (initialUser) {
    els.heroUsernameInput.value = initialUser;
    loadUser(initialUser, { tab: initialTab });
  }
}

init();
