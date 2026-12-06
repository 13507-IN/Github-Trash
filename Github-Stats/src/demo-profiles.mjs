import {
  analyzeEvents,
  analyzeLanguages,
  computeReportCard,
  determineArchetype,
  summarizeCalendar,
} from '../public/shared/report-engine.mjs';

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function generateSampleDays(year, seed, { intensity = 1.0, weekendBoost = 0.45, decBurst = true } = {}) {
  const rand = seededRandom(seed);
  const days = [];
  const cursor = new Date(Date.UTC(year, 0, 1));
  const cutoff = new Date(Date.UTC(year, 11, 5)); // Dec 5, 2026

  while (cursor <= cutoff) {
    const iso = cursor.toISOString().slice(0, 10);
    const dow = cursor.getUTCDay();
    const month = cursor.getUTCMonth();
    const isWeekend = dow === 0 || dow === 6;

    let prob = isWeekend ? weekendBoost : 0.78;
    if (month === 9 || month === 10) prob += 0.08;
    if (decBurst && month === 11) prob = 0.95;

    let count = 0;
    if (rand() < prob) {
      const base = Math.floor(rand() * 8 * intensity) + 1;
      const spike = rand() > 0.88 ? Math.floor(rand() * 14 * intensity) : 0;
      count = base + spike;
    }

    const level = count === 0 ? 0 : count >= 14 ? 4 : count >= 8 ? 3 : count >= 4 ? 2 : 1;
    days.push({ date: iso, count, level });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

const DEMO_SPECS = {
  'demo-maya': {
    profile: {
      login: 'maya-chen',
      name: 'Maya Chen',
      avatar_url: null,
      initials: 'MC',
      bio: 'Staff systems & TypeScript tooling engineer. Maintainer of fast local-first developer tools.',
      company: 'Northstar Labs',
      location: 'Seattle, WA',
      blog: 'https://mayachen.dev',
      twitter_username: 'mayachen_dev',
      public_repos: 48,
      followers: 2840,
      following: 164,
      created_at: '2018-04-12T10:00:00Z',
      html_url: 'https://github.com',
    },
    seed: 20261205,
    calendarOpts: { intensity: 1.25, weekendBoost: 0.42, decBurst: true },
    repos: [
      {
        name: 'tracegrid',
        full_name: 'maya-chen/tracegrid',
        description: 'Zero-overhead distributed flamegraphs for Node 22 and Rust workers.',
        language: 'TypeScript',
        stargazers_count: 1890,
        forks_count: 142,
        size: 18400,
        pushed_at: '2026-12-04T19:22:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'kiln-db',
        full_name: 'maya-chen/kiln-db',
        description: 'Embedded append-only KV store with WebAssembly bindings.',
        language: 'Rust',
        stargazers_count: 960,
        forks_count: 71,
        size: 14200,
        pushed_at: '2026-11-29T14:10:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'diffpress',
        full_name: 'maya-chen/diffpress',
        description: 'Terminal visual diffing for JSON schemas and OpenAPI specs.',
        language: 'Go',
        stargazers_count: 430,
        forks_count: 34,
        size: 6800,
        pushed_at: '2026-10-18T08:40:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'css-ledger',
        full_name: 'maya-chen/css-ledger',
        description: 'Static token audit and contrast checker for design systems.',
        language: 'TypeScript',
        stargazers_count: 295,
        forks_count: 19,
        size: 4100,
        pushed_at: '2026-12-02T22:15:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'dot-workbench',
        full_name: 'maya-chen/dot-workbench',
        description: 'Reproducible shell, Neovim, and tmux profiles.',
        language: 'Shell',
        stargazers_count: 118,
        forks_count: 16,
        size: 1200,
        pushed_at: '2026-09-11T17:05:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'py-benchkit',
        full_name: 'maya-chen/py-benchkit',
        description: 'Statistical microbenchmark harness with markdown table output.',
        language: 'Python',
        stargazers_count: 84,
        forks_count: 8,
        size: 2100,
        pushed_at: '2026-07-03T11:30:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
    ],
    collaboration: {
      prs2026: 94,
      issues2026: 41,
      reviews2026: 63,
      commits2026: null,
      includesPrivate: false,
    },
    peakHours: [16, 17, 18, 20, 21, 22, 17, 18, 19, 21],
  },
  'demo-alex': {
    profile: {
      login: 'alex-rivera',
      name: 'Alex Rivera',
      avatar_url: null,
      initials: 'AR',
      bio: 'Indie product engineer shipping design tools, CLI utilities, and weekend hardware experiments.',
      company: 'Independent',
      location: 'Austin, TX',
      blog: 'https://alexrivera.io',
      twitter_username: 'arivera_codes',
      public_repos: 31,
      followers: 610,
      following: 215,
      created_at: '2020-09-01T15:00:00Z',
      html_url: 'https://github.com',
    },
    seed: 9842107,
    calendarOpts: { intensity: 0.92, weekendBoost: 0.85, decBurst: true },
    repos: [
      {
        name: 'framecraft',
        full_name: 'alex-rivera/framecraft',
        description: 'Browser canvas compositor for changelog graphics and product cards.',
        language: 'JavaScript',
        stargazers_count: 540,
        forks_count: 46,
        size: 9200,
        pushed_at: '2026-12-03T23:10:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'pico-synth',
        full_name: 'alex-rivera/pico-synth',
        description: 'Polyphonic wavetable firmware for RP2350 microcontrollers.',
        language: 'C++',
        stargazers_count: 312,
        forks_count: 27,
        size: 5400,
        pushed_at: '2026-11-24T01:40:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'pocket-mdx',
        full_name: 'alex-rivera/pocket-mdx',
        description: 'Single-file markdown publishing engine with RSS and OG cards.',
        language: 'Svelte',
        stargazers_count: 145,
        forks_count: 12,
        size: 3600,
        pushed_at: '2026-10-08T18:20:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
      {
        name: 'glyph-pack',
        full_name: 'alex-rivera/glyph-pack',
        description: 'SVG path optimizer and sprite bundler.',
        language: 'Python',
        stargazers_count: 78,
        forks_count: 5,
        size: 1800,
        pushed_at: '2026-08-19T14:55:00Z',
        fork: false,
        html_url: 'https://github.com',
      },
    ],
    collaboration: {
      prs2026: 38,
      issues2026: 19,
      reviews2026: 14,
      commits2026: null,
      includesPrivate: false,
    },
    peakHours: [22, 23, 0, 1, 23, 2, 21, 23, 0, 1],
  },
};

export function getDemoWrapped(key, year = 2026) {
  const spec = DEMO_SPECS[key] || DEMO_SPECS['demo-maya'];
  const rawDays = generateSampleDays(year, spec.seed, spec.calendarOpts);
  const calendar = summarizeCalendar(rawDays, year, `${year}-12-05`);
  const languages = analyzeLanguages(spec.repos);

  const syntheticEvents = spec.peakHours.map((h, idx) => ({
    type: idx % 4 === 0 ? 'PullRequestEvent' : 'PushEvent',
    created_at: `${year}-12-0${(idx % 4) + 1}T${String(h).padStart(2, '0')}:15:00Z`,
  }));
  const events = analyzeEvents(syntheticEvents);

  const totalStars = spec.repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = spec.repos.reduce((s, r) => s + r.forks_count, 0);
  const activeRepos2026 = spec.repos.filter((r) => r.pushed_at.startsWith(`${year}-`)).length;

  const repoStats = {
    publicRepos: spec.profile.public_repos,
    totalStars,
    totalForks,
    activeRepos2026,
    topRepos: spec.repos.slice(0, 6),
  };

  const reportCard = computeReportCard({
    calendar,
    languages,
    repoStats,
    collaboration: spec.collaboration,
    profile: spec.profile,
  });

  const archetype = determineArchetype({
    calendar,
    languages,
    repoStats,
    collaboration: spec.collaboration,
    events,
  });

  return {
    source: 'sample',
    isSample: true,
    year,
    generatedAt: new Date().toISOString(),
    profile: spec.profile,
    calendar,
    languages,
    repoStats,
    collaboration: {
      ...spec.collaboration,
      commits2026: calendar.totalContributions,
    },
    events,
    reportCard,
    archetype,
  };
}
