export const LANGUAGE_COLORS = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  Java: '#b07219',
  Ruby: '#701516',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Zig: '#ec915c',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  PHP: '#4F5D95',
  Dart: '#00B4AB',
  Elixir: '#6e4a7e',
  Haskell: '#5e5086',
  Scala: '#c22d40',
  Lua: '#000080',
  'Jupyter Notebook': '#DA5B0B',
  Dockerfile: '#384d54',
  Nix: '#7e7eff',
  OCaml: '#ef7a08',
  R: '#198CE7',
  Astro: '#ff5a03',
  MDX: '#fcb32c',
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Parses GitHub's public contributions HTML fragment into daily contribution records.
 * Supports modern <td> + <tool-tip> markup as well as legacy <rect data-count> SVG markup.
 */
export function parseContributionsHtml(html, year = 2026) {
  if (!html || typeof html !== 'string') {
    return { days: [], headerTotal: null };
  }

  let headerTotal = null;
  const headerMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+(?:the\s+last\s+year|\d{4})/i);
  if (headerMatch) {
    headerTotal = Number(headerMatch[1].replace(/,/g, ''));
  }

  const tooltipCounts = new Map();
  const tooltipRegex = /<tool-tip\b[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let ttMatch;
  while ((ttMatch = tooltipRegex.exec(html)) !== null) {
    const id = ttMatch[1];
    const text = ttMatch[2].replace(/<[^>]+>/g, '').trim();
    if (/no contributions/i.test(text)) {
      tooltipCounts.set(id, 0);
    } else {
      const numMatch = text.match(/([\d,]+)\s+contributions?/i);
      if (numMatch) {
        tooltipCounts.set(id, Number(numMatch[1].replace(/,/g, '')));
      }
    }
  }

  const dayMap = new Map();

  // Match modern <td> cells or legacy <rect> elements carrying data-date
  const cellRegex = /<(?:td|rect)\b([^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*)>/gi;
  let cellMatch;
  while ((cellMatch = cellRegex.exec(html)) !== null) {
    const attrs = cellMatch[1];
    const date = cellMatch[2];
    if (!date.startsWith(`${year}-`)) continue;

    const idMatch = attrs.match(/\bid="([^"]+)"/i);
    const levelMatch = attrs.match(/\bdata-level="(\d+)"/i);
    const countAttrMatch = attrs.match(/\bdata-count="(\d+)"/i);
    const ariaMatch = attrs.match(/\baria-label="([^"]+)"/i);

    let level = levelMatch ? Number(levelMatch[1]) : 0;
    let count = null;

    if (idMatch && tooltipCounts.has(idMatch[1])) {
      count = tooltipCounts.get(idMatch[1]);
    } else if (countAttrMatch) {
      count = Number(countAttrMatch[1]);
    } else if (ariaMatch) {
      const text = ariaMatch[1];
      if (/no contributions/i.test(text)) {
        count = 0;
      } else {
        const numMatch = text.match(/([\d,]+)\s+contributions?/i);
        if (numMatch) count = Number(numMatch[1].replace(/,/g, ''));
      }
    }

    if (count === null) {
      // Conservative estimate from GitHub intensity level if tooltip text was absent
      const fallbackByLevel = [0, 1, 4, 8, 14];
      count = fallbackByLevel[Math.min(Math.max(level, 0), 4)];
    }

    if (!levelMatch && count > 0) {
      level = count >= 12 ? 4 : count >= 7 ? 3 : count >= 3 ? 2 : 1;
    }

    dayMap.set(date, { date, count, level });
  }

  const days = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  return { days, headerTotal };
}

/**
 * Ensures a complete Jan 1 .. Dec 31 calendar grid for the target year,
 * filling any missing dates with 0 contributions.
 */
export function buildFullYearDays(rawDays, year = 2026) {
  const byDate = new Map();
  for (const day of rawDays || []) {
    if (day && typeof day.date === 'string' && day.date.startsWith(`${year}-`)) {
      byDate.set(day.date, {
        date: day.date,
        count: Math.max(0, Number(day.count) || 0),
        level: Math.min(4, Math.max(0, Number(day.level) || 0)),
      });
    }
  }

  const result = [];
  const cursor = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year, 11, 31));
  while (cursor <= end) {
    const iso = cursor.toISOString().slice(0, 10);
    const existing = byDate.get(iso);
    if (existing) {
      const level = existing.count === 0
        ? 0
        : existing.level > 0
          ? existing.level
          : existing.count >= 12 ? 4 : existing.count >= 7 ? 3 : existing.count >= 3 ? 2 : 1;
      result.push({ date: iso, count: existing.count, level });
    } else {
      result.push({ date: iso, count: 0, level: 0 });
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return result;
}

/**
 * Summarizes a year's daily contribution calendar into streaks, monthly/weekday totals, and heatmap weeks.
 */
export function summarizeCalendar(rawDays, year = 2026, referenceDateIso = null) {
  const days = buildFullYearDays(rawDays, year);
  const todayIso = referenceDateIso || new Date().toISOString().slice(0, 10);
  const effectiveCutoff = todayIso.startsWith(`${year}-`) ? todayIso : `${year}-12-31`;

  let totalContributions = 0;
  let activeDays = 0;
  let elapsedDays = 0;
  let bestDay = { date: `${year}-01-01`, count: 0 };

  let longestStreak = { length: 0, startDate: null, endDate: null };
  let running = { length: 0, startDate: null, endDate: null };

  const months = MONTH_NAMES.map((label, idx) => ({
    monthIndex: idx,
    label,
    shortLabel: MONTH_SHORT[idx],
    total: 0,
    activeDays: 0,
  }));

  const weekdays = WEEKDAY_NAMES.map((label, idx) => ({
    dayIndex: idx,
    label,
    shortLabel: WEEKDAY_SHORT[idx],
    total: 0,
  }));

  for (const day of days) {
    if (day.date <= effectiveCutoff) {
      elapsedDays += 1;
    }

    const count = day.count;
    totalContributions += count;

    const dt = new Date(`${day.date}T00:00:00Z`);
    const monthIdx = dt.getUTCMonth();
    const weekdayIdx = dt.getUTCDay();

    months[monthIdx].total += count;
    weekdays[weekdayIdx].total += count;

    if (count > 0) {
      activeDays += 1;
      months[monthIdx].activeDays += 1;

      if (count > bestDay.count) {
        bestDay = { date: day.date, count };
      }

      if (running.length === 0) {
        running = { length: 1, startDate: day.date, endDate: day.date };
      } else {
        running.length += 1;
        running.endDate = day.date;
      }

      if (running.length > longestStreak.length) {
        longestStreak = { ...running };
      }
    } else {
      running = { length: 0, startDate: null, endDate: null };
    }
  }

  // Current streak looking backward from effectiveCutoff (allowing today to still be 0 if yesterday had commits)
  let currentStreak = { length: 0, startDate: null, endDate: null };
  const elapsedList = days.filter((d) => d.date <= effectiveCutoff);
  if (elapsedList.length > 0) {
    let idx = elapsedList.length - 1;
    if (elapsedList[idx].count === 0 && idx > 0 && elapsedList[idx - 1].count > 0) {
      idx -= 1;
    }
    if (elapsedList[idx].count > 0) {
      const endDate = elapsedList[idx].date;
      let startDate = endDate;
      let length = 0;
      while (idx >= 0 && elapsedList[idx].count > 0) {
        startDate = elapsedList[idx].date;
        length += 1;
        idx -= 1;
      }
      currentStreak = { length, startDate, endDate };
    }
  }

  const busiestMonth = months.reduce(
    (best, m) => (m.total > best.total ? m : best),
    months[0],
  );

  const busiestWeekday = weekdays.reduce(
    (best, w) => (w.total > best.total ? w : best),
    weekdays[0],
  );

  const weekendTotal = weekdays[0].total + weekdays[6].total;
  const weekendSharePct = totalContributions > 0
    ? Math.round((weekendTotal / totalContributions) * 100)
    : 0;

  const decemberContributions = months[11].total;
  const q4Contributions = months[9].total + months[10].total + months[11].total;

  // Build GitHub-style 7-row week columns (Sunday at index 0 .. Saturday at index 6)
  const weeks = [];
  const firstDayDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  let currentWeek = new Array(7).fill(null);
  let slot = firstDayDow;

  for (const day of days) {
    currentWeek[slot] = day;
    slot += 1;
    if (slot === 7) {
      weeks.push(currentWeek);
      currentWeek = new Array(7).fill(null);
      slot = 0;
    }
  }
  if (slot > 0) {
    weeks.push(currentWeek);
  }

  return {
    year,
    effectiveCutoff,
    elapsedDays: Math.max(1, elapsedDays),
    totalContributions,
    activeDays,
    activeRatePct: Math.round((activeDays / Math.max(1, elapsedDays)) * 100),
    longestStreak,
    currentStreak,
    bestDay,
    months,
    busiestMonth,
    weekdays,
    busiestWeekday,
    weekendSharePct,
    decemberContributions,
    q4Contributions,
    days,
    weeks,
  };
}

/**
 * Computes language distribution across the user's repositories.
 * Prefers original (non-fork) repos; falls back to all repos if the user has no original language repos.
 */
export function analyzeLanguages(repos = []) {
  const nonForks = repos.filter((r) => !r.fork && r.language);
  const pool = nonForks.length > 0 ? nonForks : repos.filter((r) => r.language);

  const weights = new Map();
  for (const repo of pool) {
    const lang = repo.language;
    // Weight by presence + log size/stars so one huge vendored repo doesn't erase everything
    const sizeBonus = Math.min(4, Math.log10(Math.max(10, repo.size || 10)));
    const starBonus = Math.min(3, Math.log10(Math.max(1, (repo.stargazers_count || 0) + 1)));
    const weight = 1 + sizeBonus * 0.45 + starBonus * 0.5;
    weights.set(lang, (weights.get(lang) || 0) + weight);
  }

  const totalWeight = Array.from(weights.values()).reduce((sum, v) => sum + v, 0);
  const sorted = Array.from(weights.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, w]) => ({
      name,
      percentage: totalWeight > 0 ? Math.max(1, Math.round((w / totalWeight) * 100)) : 0,
      color: LANGUAGE_COLORS[name] || '#8b949e',
    }));

  // Normalize percentages to sum neatly to 100 for top items when non-empty
  if (sorted.length > 0) {
    const top = sorted.slice(0, 6);
    const sum = top.reduce((acc, item) => acc + item.percentage, 0);
    if (sum !== 100 && sum > 0) {
      top[0].percentage = Math.max(1, top[0].percentage + (100 - sum));
    }
    return {
      languages: top,
      totalDistinct: sorted.length,
      primaryLanguage: top[0].name,
    };
  }

  return {
    languages: [],
    totalDistinct: 0,
    primaryLanguage: null,
  };
}

/**
 * Analyzes recent public GitHub events for peak hour & schedule profile.
 */
export function analyzeEvents(events = []) {
  const hourBuckets = new Array(24).fill(0);
  let pushEvents = 0;
  let prEvents = 0;
  let reviewEvents = 0;
  let issueEvents = 0;

  for (const ev of events) {
    if (!ev || !ev.created_at) continue;
    const dt = new Date(ev.created_at);
    if (!Number.isNaN(dt.getTime())) {
      hourBuckets[dt.getUTCHours()] += 1;
    }
    if (ev.type === 'PushEvent') pushEvents += 1;
    else if (ev.type === 'PullRequestEvent') prEvents += 1;
    else if (ev.type === 'PullRequestReviewEvent') reviewEvents += 1;
    else if (ev.type === 'IssuesEvent') issueEvents += 1;
  }

  const totalSampled = hourBuckets.reduce((a, b) => a + b, 0);
  let peakHourUtc = null;
  let scheduleWindow = null;

  if (totalSampled > 0) {
    let bestCount = -1;
    for (let h = 0; h < 24; h += 1) {
      if (hourBuckets[h] > bestCount) {
        bestCount = hourBuckets[h];
        peakHourUtc = h;
      }
    }
    const morning = hourBuckets.slice(5, 12).reduce((a, b) => a + b, 0);
    const afternoon = hourBuckets.slice(12, 18).reduce((a, b) => a + b, 0);
    const evening = hourBuckets.slice(18, 24).reduce((a, b) => a + b, 0);
    const lateNight = hourBuckets.slice(0, 5).reduce((a, b) => a + b, 0);

    const windows = [
      { label: 'Morning Builder', total: morning },
      { label: 'Afternoon Shipper', total: afternoon },
      { label: 'Evening Coder', total: evening },
      { label: 'Late-Night Owl', total: lateNight },
    ].sort((a, b) => b.total - a.total);
    scheduleWindow = windows[0].label;
  }

  return {
    totalSampled,
    hourBuckets,
    peakHourUtc,
    scheduleWindow,
    pushEvents,
    prEvents,
    reviewEvents,
    issueEvents,
  };
}

export function scoreToGrade(score) {
  if (score >= 94) return 'S';
  if (score >= 88) return 'A+';
  if (score >= 82) return 'A';
  if (score >= 76) return 'A-';
  if (score >= 70) return 'B+';
  if (score >= 63) return 'B';
  if (score >= 56) return 'B-';
  if (score >= 48) return 'C+';
  return 'C';
}

function clampScore(value) {
  return Math.round(Math.max(25, Math.min(99, value)));
}

/**
 * Computes a transparent 6-subject Developer Report Card from 2026 metrics.
 */
export function computeReportCard({
  calendar,
  languages,
  repoStats,
  collaboration,
  profile,
}) {
  const totalContribs = calendar.totalContributions || 0;
  const activeDays = calendar.activeDays || 0;
  const elapsedDays = calendar.elapsedDays || 339;
  const streak = calendar.longestStreak?.length || 0;

  // 1. Consistency: active day ratio + longest streak
  const activeRatio = activeDays / Math.max(1, elapsedDays);
  const consistencyScore = totalContribs === 0
    ? 32
    : clampScore(38 + activeRatio * 48 + Math.min(20, streak * 0.65));

  // 2. Shipping Velocity: log-scaled annual contributions so 50..2500+ spreads cleanly
  const velocityScore = totalContribs === 0
    ? 30
    : clampScore(32 + Math.min(66, (Math.log10(totalContribs + 1) / Math.log10(2500)) * 66));

  // 3. Collaboration: PRs + Issues + Reviews
  const collabTotal = (collaboration.prs2026 || 0) * 2.2
    + (collaboration.issues2026 || 0) * 1.2
    + (collaboration.reviews2026 || 0) * 1.8;
  const collaborationScore = collabTotal === 0
    ? 36
    : clampScore(42 + Math.min(56, (Math.log10(collabTotal + 1) / Math.log10(260)) * 56));

  // 4. Open Source Impact: Stars + Forks + Followers
  const impactWeight = (repoStats.totalStars || 0) * 1.0
    + (repoStats.totalForks || 0) * 1.5
    + (profile.followers || 0) * 0.6;
  const impactScore = impactWeight === 0
    ? 38
    : clampScore(42 + Math.min(57, (Math.log10(impactWeight + 1) / Math.log10(5000)) * 57));

  // 5. Technical Breadth: Distinct languages + repos touched in 2026
  const distinctLangs = languages.totalDistinct || 0;
  const reposActive2026 = repoStats.activeRepos2026 || 0;
  const breadthScore = clampScore(
    36 + Math.min(34, distinctLangs * 7.5) + Math.min(28, reposActive2026 * 3.5),
  );

  // 6. December Momentum: Q4 & December finish
  const decScoreRaw = (calendar.decemberContributions || 0) * 2.5 + (calendar.q4Contributions || 0) * 0.35;
  const decemberScore = decScoreRaw === 0
    ? 35
    : clampScore(40 + Math.min(58, (Math.log10(decScoreRaw + 1) / Math.log10(350)) * 58));

  const subjects = [
    {
      key: 'consistency',
      label: 'Consistency',
      score: consistencyScore,
      grade: scoreToGrade(consistencyScore),
      detail: `${activeDays} active days · ${streak}d best streak`,
    },
    {
      key: 'velocity',
      label: 'Shipping',
      score: velocityScore,
      grade: scoreToGrade(velocityScore),
      detail: `${totalContribs.toLocaleString('en-US')} contributions in ${calendar.year}`,
    },
    {
      key: 'collaboration',
      label: 'Collaboration',
      score: collaborationScore,
      grade: scoreToGrade(collaborationScore),
      detail: `${collaboration.prs2026 || 0} PRs · ${collaboration.issues2026 || 0} issues`,
    },
    {
      key: 'impact',
      label: 'Impact',
      score: impactScore,
      grade: scoreToGrade(impactScore),
      detail: `${(repoStats.totalStars || 0).toLocaleString('en-US')} stars · ${(profile.followers || 0).toLocaleString('en-US')} followers`,
    },
    {
      key: 'breadth',
      label: 'Versatility',
      score: breadthScore,
      grade: scoreToGrade(breadthScore),
      detail: `${distinctLangs} languages · ${reposActive2026} active repos`,
    },
    {
      key: 'december',
      label: 'Q4 Momentum',
      score: decemberScore,
      grade: scoreToGrade(decemberScore),
      detail: `${calendar.decemberContributions || 0} in Dec · ${calendar.q4Contributions || 0} in Q4`,
    },
  ];

  const overallScore = Math.round(
    consistencyScore * 0.22
    + velocityScore * 0.24
    + collaborationScore * 0.16
    + impactScore * 0.16
    + breadthScore * 0.12
    + decemberScore * 0.10,
  );

  const overallGrade = scoreToGrade(overallScore);

  const strongest = [...subjects].sort((a, b) => b.score - a.score)[0];
  let remark;
  if (totalContribs === 0) {
    remark = `Quiet year on public GitHub in ${calendar.year}; ${repoStats.publicRepos || 0} public repositories on file and ready for the next ship.`;
  } else {
    remark = `Standout ${strongest.label.toLowerCase()} (${strongest.grade}) with ${totalContribs.toLocaleString('en-US')} contributions across ${activeDays} days and peak output in ${calendar.busiestMonth.label}.`;
  }

  return {
    overallScore,
    overallGrade,
    subjects,
    remark,
  };
}

/**
 * Assigns a data-grounded Developer Archetype from real 2026 habits.
 */
export function determineArchetype({ calendar, languages, repoStats, collaboration, events }) {
  const total = calendar.totalContributions || 0;
  const streak = calendar.longestStreak?.length || 0;
  const weekendPct = calendar.weekendSharePct || 0;
  const prs = collaboration.prs2026 || 0;
  const distinctLangs = languages.totalDistinct || 0;
  const stars = repoStats.totalStars || 0;

  if (total === 0) {
    return {
      title: 'Stealth Observer',
      tagline: 'Keeping builds private or gearing up for a fresh public launch.',
    };
  }
  if (streak >= 45 && total >= 900) {
    return {
      title: 'Relentless Shipper',
      tagline: `Held a ${streak}-day commit streak and logged ${total.toLocaleString('en-US')} contributions across ${calendar.year}.`,
    };
  }
  if (stars >= 1000 && prs >= 20) {
    return {
      title: 'Open Source Catalyst',
      tagline: `Stewards ${(stars).toLocaleString('en-US')} community stars while opening ${prs} pull requests this year.`,
    };
  }
  if (weekendPct >= 34) {
    return {
      title: 'Weekend Architect',
      tagline: `${weekendPct}% of ${calendar.year} contributions landed on Saturdays and Sundays.`,
    };
  }
  if (distinctLangs >= 5 && repoStats.activeRepos2026 >= 6) {
    return {
      title: 'Polyglot Builder',
      tagline: `Shipped across ${distinctLangs} languages and ${repoStats.activeRepos2026} active repositories in ${calendar.year}.`,
    };
  }
  if (prs >= 35) {
    return {
      title: 'Merge Specialist',
      tagline: `Opened ${prs} pull requests in ${calendar.year}, keeping team velocity moving.`,
    };
  }
  if (events?.scheduleWindow === 'Late-Night Owl') {
    return {
      title: 'After-Hours Crafter',
      tagline: `Most recent shipping landed in late-night hours with ${calendar.busiestWeekday.label}s leading the week.`,
    };
  }
  if (streak >= 14) {
    return {
      title: 'Steady Craftsperson',
      tagline: `Built momentum with a ${streak}-day streak and ${calendar.busiestMonth.label} as peak shipping month.`,
    };
  }
  return {
    title: 'Focused Committer',
    tagline: `Delivered ${total.toLocaleString('en-US')} contributions with ${languages.primaryLanguage || 'clean code'} at the core.`,
  };
}
