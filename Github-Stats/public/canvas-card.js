export const CARD_FORMATS = {
  landscape: { width: 1200, height: 675, label: '1200 × 675 px PNG' },
  square: { width: 1080, height: 1080, label: '1080 × 1080 px PNG' },
  story: { width: 1080, height: 1920, label: '1080 × 1920 px PNG' },
};

export const CARD_THEMES = {
  obsidian: {
    bg: '#0A0E14',
    surface: '#111722',
    surface2: '#0F2927',
    border: '#1E293B',
    ink: '#F8FAFC',
    muted: '#94A3B8',
    accent: '#2DD4BF',
    accentInk: '#0A0E14',
    heat: ['#111722', '#0F2927', '#115E59', '#14B8A6', '#2DD4BF'],
  },
  paper: {
    bg: '#f6f8fa',
    surface: '#ffffff',
    surface2: '#eaeef2',
    border: 'rgba(31, 35, 40, 0.14)',
    ink: '#1f2328',
    muted: '#59636e',
    accent: '#1a7f37',
    accentInk: '#ffffff',
    heat: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  },
  amber: {
    bg: '#121316',
    surface: '#1a1c21',
    surface2: '#23262d',
    border: 'rgba(255, 244, 232, 0.14)',
    ink: '#faf6f0',
    muted: '#a29a90',
    accent: '#f0883e',
    accentInk: '#1c0d02',
    heat: ['#23262d', '#5a2d0c', '#9a4912', '#d36720', '#f0883e'],
  },
  cobalt: {
    bg: '#09111e',
    surface: '#101c2e',
    surface2: '#17273f',
    border: 'rgba(180, 212, 255, 0.16)',
    ink: '#eef5ff',
    muted: '#8ba4c4',
    accent: '#58a6ff',
    accentInk: '#05152b',
    heat: ['#162438', '#153a6b', '#1b58a6', '#3380db', '#58a6ff'],
  },
};

const avatarCache = new Map();

function loadAvatarImage(avatarUrl) {
  if (!avatarUrl) return Promise.resolve(null);
  if (avatarCache.has(avatarUrl)) {
    return avatarCache.get(avatarUrl);
  }
  const promise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `/api/avatar?url=${encodeURIComponent(avatarUrl)}`;
  });
  avatarCache.set(avatarUrl, promise);
  return promise;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawAvatar(ctx, img, initials, x, y, size, theme) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (img) {
    ctx.drawImage(img, x, y, size, size);
  } else {
    ctx.fillStyle = theme.surface2;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = theme.accent;
    ctx.font = `700 ${Math.round(size * 0.36)}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, x + size / 2, y + size / 2 + 1);
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 2) {
  if (!text) return [];
  const words = text.trim().split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 4) {
      last = last.slice(0, -1);
    }
    if (lines.join(' ').length < text.trim().length) {
      lines[maxLines - 1] = `${last.replace(/[.,;:\s]+$/, '')}…`;
    }
  }
  return lines;
}

function drawMiniHeatmap(ctx, weeks, x, y, width, height, theme) {
  const numWeeks = Math.max(1, weeks.length);
  const gap = Math.max(2, Math.floor(width / (numWeeks * 4.5)));
  const cellW = (width - gap * (numWeeks - 1)) / numWeeks;
  const cellH = Math.min(cellW, (height - gap * 6) / 7);
  const actualGapY = (height - cellH * 7) / 6;

  for (let w = 0; w < numWeeks; w += 1) {
    const col = weeks[w];
    for (let d = 0; d < 7; d += 1) {
      const cell = col[d];
      if (!cell) continue;
      const cx = x + w * (cellW + gap);
      const cy = y + d * (cellH + actualGapY);
      const lvl = Math.min(4, Math.max(0, cell.level || 0));
      fillRoundRect(ctx, cx, cy, cellW, cellH, Math.min(3, cellW * 0.25), theme.heat[lvl]);
    }
  }
}

function drawLanguageBar(ctx, languages, x, y, width, theme) {
  if (!languages || languages.length === 0) return;
  const barH = 10;
  let curX = x;

  ctx.save();
  roundRect(ctx, x, y, width, barH, 5);
  ctx.clip();
  for (const [index, lang] of languages.entries()) {
    const segW = Math.max(4, (lang.percentage / 100) * width);
    ctx.fillStyle = theme.heat[Math.min(index + 1, theme.heat.length - 1)];
    ctx.fillRect(curX, y, segW, barH);
    curX += segW + 2;
  }
  ctx.restore();

  // Legend row
  let lx = x;
  const ly = y + 26;
  ctx.font = '500 15px "IBM Plex Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  for (const [index, lang] of languages.slice(0, 4).entries()) {
    const label = `${lang.name} ${lang.percentage}%`;
    const needed = 16 + ctx.measureText(label).width + 20;
    if (lx + needed > x + width + 10) break;

    ctx.beginPath();
    ctx.arc(lx + 5, ly, 5, 0, Math.PI * 2);
    ctx.fillStyle = theme.heat[Math.min(index + 1, theme.heat.length - 1)];
    ctx.fill();

    ctx.fillStyle = theme.ink;
    ctx.fillText(label, lx + 16, ly);
    lx += needed;
  }
}

function drawGradeStamp(ctx, grade, score, x, y, size, theme) {
  fillRoundRect(ctx, x, y, size, size, 12, theme.surface, theme.accent, 3);

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.round(size * 0.46)}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(grade, x + size / 2, y + size * 0.43);

  ctx.fillStyle = theme.muted;
  ctx.font = `600 ${Math.round(size * 0.16)}px "IBM Plex Sans", sans-serif`;
  ctx.fillText(`${score}/100`, x + size / 2, y + size * 0.78);
}

function drawSubjectRows(ctx, subjects, x, y, width, rowHeight, theme) {
  for (let i = 0; i < subjects.length; i += 1) {
    const subj = subjects[i];
    const ry = y + i * rowHeight;

    ctx.fillStyle = theme.ink;
    ctx.font = '600 17px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(subj.label, x, ry + 12);

    ctx.fillStyle = theme.accent;
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(subj.grade, x + width, ry + 12);

    // Score track
    const barY = ry + 26;
    fillRoundRect(ctx, x, barY, width, 6, 3, theme.surface2);
    fillRoundRect(ctx, x, barY, Math.max(8, (subj.score / 100) * width), 6, 3, theme.accent);
  }
}

function drawKpiBox(ctx, value, label, x, y, w, h, theme) {
  fillRoundRect(ctx, x, y, w, h, 8, theme.surface, theme.border, 1);

  ctx.fillStyle = theme.ink;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(value, x + 16, y + 14);

  ctx.fillStyle = theme.muted;
  ctx.font = '500 14px "IBM Plex Sans", sans-serif';
  ctx.fillText(label, x + 16, y + h - 28);
}

function getSiteBrandLabel() {
  const host = typeof window !== 'undefined' && window.location?.host ? window.location.host : '';
  return host ? `${host}/wrapped` : 'Wrapped ’26';
}

function getInitials(profile) {
  const name = (profile.name || profile.login || 'GH').trim();
  const parts = name.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export async function renderSocialCard(canvas, data, options = {}) {
  const {
    format = 'landscape',
    theme: themeKey = 'obsidian',
    showHeatmap = true,
    showImpact = true,
    showTagline = true,
  } = options;

  const spec = CARD_FORMATS[format] || CARD_FORMATS.landscape;
  const theme = CARD_THEMES[themeKey] || CARD_THEMES.obsidian;

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts
    }
  }

  const avatarImg = await loadAvatarImage(data.profile.avatar_url);
  const initials = getInitials(data.profile);

  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, spec.width, spec.height);

  // Outer card margin frame
  const pad = format === 'landscape' ? 44 : 52;

  if (format === 'landscape') {
    // 1200 x 675
    // Top bar
    ctx.fillStyle = theme.accent;
    ctx.font = '600 14px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`GITHUB WRAPPED ${data.year} · REPORT CARD`, pad, pad - 6);

    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'right';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(`github.com/${data.profile.login}`, spec.width - pad, pad - 6);

    const leftW = 630;
    const rightX = pad + leftW + 38;
    const rightW = spec.width - pad - rightX;

    // Identity
    drawAvatar(ctx, avatarImg, initials, pad, pad + 32, 76, theme);

    ctx.fillStyle = theme.ink;
    ctx.font = '700 34px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(data.profile.name || data.profile.login, pad + 94, pad + 36);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(`@${data.profile.login}`, pad + 94, pad + 78);

    // Archetype
    let curY = pad + 132;
    ctx.fillStyle = theme.accent;
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.fillText(data.archetype.title, pad, curY);
    curY += 30;

    if (showTagline) {
      ctx.fillStyle = theme.muted;
      ctx.font = '400 16px "IBM Plex Sans", sans-serif';
      const lines = wrapTextLines(ctx, data.archetype.tagline, leftW, 2);
      for (const line of lines) {
        ctx.fillText(line, pad, curY);
        curY += 22;
      }
      curY += 12;
    } else {
      curY += 8;
    }

    // 4 KPI boxes
    const kpiGap = 12;
    const kpiW = (leftW - kpiGap * 3) / 4;
    const kpiH = 82;
    const kpis = [
      { v: data.calendar.totalContributions.toLocaleString('en-US'), l: 'Contributions' },
      { v: `${data.calendar.activeDays}`, l: 'Active Days' },
      { v: `${data.calendar.longestStreak.length}d`, l: 'Best Streak' },
      showImpact
        ? { v: data.repoStats.totalStars.toLocaleString('en-US'), l: 'Repo Stars' }
        : { v: `${data.collaboration.prs2026}`, l: 'PRs Opened' },
    ];
    kpis.forEach((k, idx) => {
      drawKpiBox(ctx, k.v, k.l, pad + idx * (kpiW + kpiGap), curY, kpiW, kpiH, theme);
    });

    // Heatmap or language bar below KPIs
    const lowerY = curY + kpiH + 22;
    if (showHeatmap) {
      fillRoundRect(ctx, pad, lowerY, leftW, 130, 8, theme.surface, theme.border, 1);
      ctx.fillStyle = theme.muted;
      ctx.font = '500 13px "IBM Plex Sans", sans-serif';
      ctx.fillText(
        `2026 Contribution Matrix · Peak month: ${data.calendar.busiestMonth.label}`,
        pad + 14,
        lowerY + 12,
      );
      drawMiniHeatmap(ctx, data.calendar.weeks, pad + 14, lowerY + 34, leftW - 28, 82, theme);
    }

    // Languages at bottom left
    drawLanguageBar(ctx, data.languages.languages, pad, spec.height - pad - 42, leftW, theme);

    // Right column: Grade stamp + 6 subjects
    drawGradeStamp(
      ctx,
      data.reportCard.overallGrade,
      data.reportCard.overallScore,
      rightX + rightW - 104,
      pad + 26,
      104,
      theme,
    );

    ctx.fillStyle = theme.ink;
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2026 Marks', rightX, pad + 44);

    ctx.fillStyle = theme.muted;
    ctx.font = '400 15px "IBM Plex Sans", sans-serif';
    ctx.fillText(`Top: ${data.calendar.busiestWeekday.label}s`, rightX, pad + 76);

    fillRoundRect(ctx, rightX, pad + 148, rightW, 386, 10, theme.surface, theme.border, 1);
    drawSubjectRows(ctx, data.reportCard.subjects, rightX + 20, pad + 170, rightW - 40, 58, theme);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(
      getSiteBrandLabel(),
      spec.width - pad,
      spec.height - pad + 4,
    );
    return;
  }

  if (format === 'square') {
    // 1080 x 1080
    const innerW = spec.width - pad * 2;

    ctx.fillStyle = theme.accent;
    ctx.font = '600 15px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`GITHUB WRAPPED ${data.year} · REPORT CARD`, pad, pad);

    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'right';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(`github.com/${data.profile.login}`, spec.width - pad, pad);

    // Identity & grade
    drawAvatar(ctx, avatarImg, initials, pad, pad + 42, 88, theme);

    ctx.fillStyle = theme.ink;
    ctx.font = '700 38px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(data.profile.name || data.profile.login, pad + 108, pad + 48);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(`@${data.profile.login}`, pad + 108, pad + 96);

    drawGradeStamp(
      ctx,
      data.reportCard.overallGrade,
      data.reportCard.overallScore,
      spec.width - pad - 108,
      pad + 36,
      108,
      theme,
    );

    // Archetype
    let curY = pad + 162;
    ctx.fillStyle = theme.accent;
    ctx.font = '700 26px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(data.archetype.title, pad, curY);
    curY += 34;

    if (showTagline) {
      ctx.fillStyle = theme.muted;
      ctx.font = '400 18px "IBM Plex Sans", sans-serif';
      const lines = wrapTextLines(ctx, data.archetype.tagline, innerW, 2);
      for (const line of lines) {
        ctx.fillText(line, pad, curY);
        curY += 24;
      }
      curY += 16;
    } else {
      curY += 10;
    }

    // 4 KPI boxes
    const kpiGap = 14;
    const kpiW = (innerW - kpiGap * 3) / 4;
    const kpiH = 92;
    const kpis = [
      { v: data.calendar.totalContributions.toLocaleString('en-US'), l: 'Contributions' },
      { v: `${data.calendar.activeDays}`, l: 'Active Days' },
      { v: `${data.calendar.longestStreak.length}d`, l: 'Best Streak' },
      showImpact
        ? { v: data.repoStats.totalStars.toLocaleString('en-US'), l: 'Repo Stars' }
        : { v: `${data.collaboration.prs2026}`, l: 'PRs Opened' },
    ];
    kpis.forEach((k, idx) => {
      drawKpiBox(ctx, k.v, k.l, pad + idx * (kpiW + kpiGap), curY, kpiW, kpiH, theme);
    });
    curY += kpiH + 22;

    // Heatmap
    if (showHeatmap) {
      fillRoundRect(ctx, pad, curY, innerW, 176, 10, theme.surface, theme.border, 1);
      ctx.fillStyle = theme.muted;
      ctx.font = '500 14px "IBM Plex Sans", sans-serif';
      ctx.fillText(
        `2026 Activity Calendar · Peak: ${data.calendar.busiestMonth.label} (${data.calendar.busiestMonth.total} contribs)`,
        pad + 18,
        curY + 14,
      );
      drawMiniHeatmap(ctx, data.calendar.weeks, pad + 18, curY + 42, innerW - 36, 114, theme);
      curY += 198;
    }

    // Subject grades in 2 columns
    fillRoundRect(ctx, pad, curY, innerW, 268, 10, theme.surface, theme.border, 1);
    const colW = (innerW - 76) / 2;
    drawSubjectRows(ctx, data.reportCard.subjects.slice(0, 3), pad + 22, curY + 24, colW, 76, theme);
    drawSubjectRows(ctx, data.reportCard.subjects.slice(3, 6), pad + 54 + colW, curY + 24, colW, 76, theme);

    // Languages footer
    drawLanguageBar(ctx, data.languages.languages, pad, spec.height - pad - 68, innerW, theme);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Wrapped ’${String(data.year).slice(-2)}`, pad, spec.height - pad - 14);

    ctx.textAlign = 'right';
    ctx.fillText(getSiteBrandLabel(), spec.width - pad, spec.height - pad - 14);
    return;
  }

  // Story (1080 x 1920)
  const innerW = spec.width - pad * 2;
  ctx.fillStyle = theme.accent;
  ctx.font = '600 18px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`GITHUB WRAPPED ${data.year}`, pad, pad + 8);

  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'right';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('DECEMBER REPORT CARD', spec.width - pad, pad + 8);

  // Avatar & Identity
  drawAvatar(ctx, avatarImg, initials, pad, pad + 68, 108, theme);
  ctx.fillStyle = theme.ink;
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(data.profile.name || data.profile.login, pad + 132, pad + 78);

  ctx.fillStyle = theme.muted;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(`@${data.profile.login}`, pad + 132, pad + 134);

  // Big Grade + Archetype banner
  let curY = pad + 218;
  fillRoundRect(ctx, pad, curY, innerW, 210, 14, theme.surface, theme.border, 1);
  drawGradeStamp(
    ctx,
    data.reportCard.overallGrade,
    data.reportCard.overallScore,
    pad + 26,
    curY + 34,
    142,
    theme,
  );

  ctx.fillStyle = theme.muted;
  ctx.font = '600 16px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('2026 ARCHETYPE', pad + 196, curY + 42);

  ctx.fillStyle = theme.accent;
  ctx.font = '700 34px "Space Grotesk", sans-serif';
  ctx.fillText(data.archetype.title, pad + 196, curY + 70);

  if (showTagline) {
    ctx.fillStyle = theme.ink;
    ctx.font = '400 20px "IBM Plex Sans", sans-serif';
    const lines = wrapTextLines(ctx, data.archetype.tagline, innerW - 224, 3);
    let ty = curY + 118;
    for (const line of lines) {
      ctx.fillText(line, pad + 196, ty);
      ty += 26;
    }
  }
  curY += 238;

  // 2x2 KPI Grid
  const kpiGap = 16;
  const kpiW = (innerW - kpiGap) / 2;
  const kpiH = 112;
  const storyKpis = [
    { v: data.calendar.totalContributions.toLocaleString('en-US'), l: '2026 Contributions' },
    { v: `${data.calendar.activeDays} days`, l: `${data.calendar.activeRatePct}% of year active` },
    { v: `${data.calendar.longestStreak.length} days`, l: 'Longest Streak' },
    showImpact
      ? { v: data.repoStats.totalStars.toLocaleString('en-US'), l: 'Total Stars Earned' }
      : { v: `${data.collaboration.prs2026} PRs`, l: 'Pull Requests Opened' },
  ];
  storyKpis.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    drawKpiBox(
      ctx,
      k.v,
      k.l,
      pad + col * (kpiW + kpiGap),
      curY + row * (kpiH + kpiGap),
      kpiW,
      kpiH,
      theme,
    );
  });
  curY += (kpiH + kpiGap) * 2 + 12;

  // Heatmap
  if (showHeatmap) {
    fillRoundRect(ctx, pad, curY, innerW, 210, 12, theme.surface, theme.border, 1);
    ctx.fillStyle = theme.muted;
    ctx.font = '500 17px "IBM Plex Sans", sans-serif';
    ctx.fillText(
      `52-Week Matrix · Peak Month: ${data.calendar.busiestMonth.label}`,
      pad + 22,
      curY + 18,
    );
    drawMiniHeatmap(ctx, data.calendar.weeks, pad + 22, curY + 52, innerW - 44, 134, theme);
    curY += 238;
  }

  // Subject Grades
  fillRoundRect(ctx, pad, curY, innerW, 476, 12, theme.surface, theme.border, 1);
  ctx.fillStyle = theme.ink;
  ctx.font = '700 24px "Space Grotesk", sans-serif';
  ctx.fillText('Subject Marks', pad + 24, curY + 22);
  drawSubjectRows(ctx, data.reportCard.subjects, pad + 24, curY + 68, innerW - 48, 66, theme);
  curY += 504;

  // Languages & Footer
  drawLanguageBar(ctx, data.languages.languages, pad, curY, innerW, theme);

  ctx.fillStyle = theme.muted;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`github.com/${data.profile.login}`, pad, spec.height - pad - 24);

  ctx.textAlign = 'right';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText(getSiteBrandLabel(), spec.width - pad, spec.height - pad - 24);
}
