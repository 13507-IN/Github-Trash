import {
  analyzeEvents,
  analyzeLanguages,
  computeReportCard,
  determineArchetype,
  parseContributionsHtml,
  summarizeCalendar,
} from '../public/shared/report-engine.mjs';
import { getDemoWrapped } from './demo-profiles.mjs';

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_WEB_BASE = 'https://github.com';
const USER_AGENT = 'GitHub-Wrapped-2026/1.0';
const CACHE_TTL_MS = 10 * 60 * 1000;

const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

const cache = new Map();

export class GitHubServiceError extends Error {
  constructor(message, statusCode = 500, code = 'GITHUB_ERROR') {
    super(message);
    this.name = 'GitHubServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function isValidUsername(username) {
  return typeof username === 'string' && USERNAME_RE.test(username.trim());
}

function getHeaders(token, accept = 'application/vnd.github+json') {
  const headers = {
    Accept: accept,
    'User-Agent': USER_AGENT,
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJson(url, token, options = {}) {
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      ...getHeaders(token),
      ...(options.headers || {}),
    },
    body: options.body,
    signal: AbortSignal.timeout(12000),
  });

  if (res.status === 404) {
    throw new GitHubServiceError('GitHub user not found.', 404, 'USER_NOT_FOUND');
  }
  if (res.status === 401) {
    throw new GitHubServiceError('GitHub token was rejected (401 Unauthorized).', 401, 'BAD_TOKEN');
  }
  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    const reset = res.headers.get('x-ratelimit-reset');
    if (remaining === '0') {
      const resetTime = reset ? new Date(Number(reset) * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'soon';
      throw new GitHubServiceError(
        `GitHub API rate limit reached (resets around ${resetTime}). Add a personal access token or open a sample profile.`,
        429,
        'RATE_LIMITED',
      );
    }
    throw new GitHubServiceError('GitHub API request forbidden or rate-limited.', res.status, 'RATE_LIMITED');
  }
  if (!res.ok) {
    throw new GitHubServiceError(`GitHub responded with HTTP ${res.status}.`, 502, 'UPSTREAM_ERROR');
  }

  return res.json();
}

async function fetchWithGraphQL(username, year, token) {
  const from = `${year}-01-01T00:00:00Z`;
  const to = `${year}-12-31T23:59:59Z`;

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        login
        name
        avatarUrl
        bio
        company
        location
        websiteUrl
        twitterUsername
        createdAt
        url
        followers { totalCount }
        following { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) {
          totalCount
          nodes {
            name
            nameWithOwner
            description
            stargazerCount
            forkCount
            diskUsage
            pushedAt
            isFork
            url
            primaryLanguage { name color }
          }
        }
        contributionsCollection(from: $from, to: $to) {
          totalCommitContributions
          totalPullRequestContributions
          totalPullRequestReviewContributions
          totalIssueContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const payload = await fetchJson(`${GITHUB_API_BASE}/graphql`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: username, from, to } }),
  });

  if (payload.errors?.length) {
    const notFound = payload.errors.some((e) => e.type === 'NOT_FOUND');
    if (notFound) {
      throw new GitHubServiceError(`GitHub user "${username}" not found.`, 404, 'USER_NOT_FOUND');
    }
    throw new GitHubServiceError(payload.errors[0].message || 'GraphQL error.', 502, 'GRAPHQL_ERROR');
  }

  const user = payload.data?.user;
  if (!user) {
    throw new GitHubServiceError(`GitHub user "${username}" not found.`, 404, 'USER_NOT_FOUND');
  }

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  const rawDays = [];
  for (const week of user.contributionsCollection.contributionCalendar.weeks || []) {
    for (const day of week.contributionDays || []) {
      rawDays.push({
        date: day.date,
        count: day.contributionCount,
        level: levelMap[day.contributionLevel] ?? 0,
      });
    }
  }

  const repos = (user.repositories?.nodes || []).map((r) => ({
    name: r.name,
    full_name: r.nameWithOwner,
    description: r.description,
    language: r.primaryLanguage?.name || null,
    stargazers_count: r.stargazerCount || 0,
    forks_count: r.forkCount || 0,
    size: r.diskUsage || 0,
    pushed_at: r.pushedAt,
    fork: Boolean(r.isFork),
    html_url: r.url,
  }));

  let events = [];
  try {
    events = await fetchJson(`${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/events/public?per_page=100`, token);
  } catch {
    events = [];
  }

  const profile = {
    login: user.login,
    name: user.name || user.login,
    avatar_url: user.avatarUrl,
    bio: user.bio,
    company: user.company,
    location: user.location,
    blog: user.websiteUrl,
    twitter_username: user.twitterUsername,
    public_repos: user.repositories?.totalCount ?? repos.length,
    followers: user.followers?.totalCount ?? 0,
    following: user.following?.totalCount ?? 0,
    created_at: user.createdAt,
    html_url: user.url,
  };

  const cc = user.contributionsCollection;
  const collaboration = {
    prs2026: cc.totalPullRequestContributions || 0,
    issues2026: cc.totalIssueContributions || 0,
    reviews2026: cc.totalPullRequestReviewContributions || 0,
    commits2026: cc.totalCommitContributions || 0,
    privateContributions: cc.restrictedContributionsCount || 0,
    includesPrivate: (cc.restrictedContributionsCount || 0) > 0,
  };

  return { profile, repos, rawDays, events, collaboration, source: 'graphql' };
}

async function fetchPublicContributionsHtml(username, year) {
  const url = `${GITHUB_WEB_BASE}/users/${encodeURIComponent(username)}/contributions?from=${year}-01-01&to=${year}-12-31`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html',
    },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) {
    return { days: [], headerTotal: null };
  }
  const html = await res.text();
  return parseContributionsHtml(html, year);
}

async function fetchPublicSearchCount(query, token) {
  try {
    const data = await fetchJson(
      `${GITHUB_API_BASE}/search/issues?q=${encodeURIComponent(query)}&per_page=1`,
      token,
    );
    return typeof data.total_count === 'number' ? data.total_count : null;
  } catch {
    return null;
  }
}

async function fetchWithPublicRest(username, year, token) {
  const encodedUser = encodeURIComponent(username);
  const [user, reposPage1, contribResult, events] = await Promise.all([
    fetchJson(`${GITHUB_API_BASE}/users/${encodedUser}`, token),
    fetchJson(`${GITHUB_API_BASE}/users/${encodedUser}/repos?per_page=100&sort=pushed`, token),
    fetchPublicContributionsHtml(username, year).catch(() => ({ days: [], headerTotal: null })),
    fetchJson(`${GITHUB_API_BASE}/users/${encodedUser}/events/public?per_page=100`, token).catch(() => []),
  ]);

  let repos = Array.isArray(reposPage1) ? reposPage1 : [];
  if (repos.length === 100 && (user.public_repos || 0) > 100) {
    try {
      const reposPage2 = await fetchJson(
        `${GITHUB_API_BASE}/users/${encodedUser}/repos?per_page=100&page=2&sort=pushed`,
        token,
      );
      if (Array.isArray(reposPage2)) {
        repos = repos.concat(reposPage2);
      }
    } catch {
      // Ignore optional second page failure
    }
  }

  const [prCount, issueCount] = await Promise.all([
    fetchPublicSearchCount(`author:${user.login} type:pr created:${year}-01-01..${year}-12-31`, token),
    fetchPublicSearchCount(`author:${user.login} type:issue created:${year}-01-01..${year}-12-31`, token),
  ]);

  const eventAnalysis = analyzeEvents(Array.isArray(events) ? events : []);

  const profile = {
    login: user.login,
    name: user.name || user.login,
    avatar_url: user.avatar_url,
    bio: user.bio,
    company: user.company,
    location: user.location,
    blog: user.blog,
    twitter_username: user.twitter_username,
    public_repos: user.public_repos || repos.length,
    followers: user.followers || 0,
    following: user.following || 0,
    created_at: user.created_at,
    html_url: user.html_url,
  };

  const collaboration = {
    prs2026: prCount ?? eventAnalysis.prEvents,
    issues2026: issueCount ?? eventAnalysis.issueEvents,
    reviews2026: eventAnalysis.reviewEvents,
    commits2026: null,
    privateContributions: 0,
    includesPrivate: false,
    searchLimited: prCount === null || issueCount === null,
  };

  return {
    profile,
    repos,
    rawDays: contribResult.days,
    events: Array.isArray(events) ? events : [],
    collaboration,
    source: 'public-rest',
  };
}

export async function getWrappedData(usernameInput, { year = 2026, token = null } = {}) {
  const cleaned = (usernameInput || '').trim().replace(/^@/, '');
  if (!cleaned) {
    throw new GitHubServiceError('Please enter a GitHub username.', 400, 'MISSING_USERNAME');
  }

  if (cleaned.toLowerCase() === 'demo-maya' || cleaned.toLowerCase() === 'demo-alex' || cleaned.toLowerCase() === 'maya-chen' || cleaned.toLowerCase() === 'alex-rivera') {
    const key = cleaned.toLowerCase().includes('alex') ? 'demo-alex' : 'demo-maya';
    return getDemoWrapped(key, year);
  }

  if (!isValidUsername(cleaned)) {
    throw new GitHubServiceError('Invalid GitHub username format.', 400, 'INVALID_USERNAME');
  }

  const effectiveToken = token || process.env.GITHUB_TOKEN || null;
  const cacheKey = `${cleaned.toLowerCase()}:${year}:${effectiveToken ? 'auth' : 'pub'}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS && !effectiveToken) {
    return cached.data;
  }

  let fetched;
  if (effectiveToken) {
    fetched = await fetchWithGraphQL(cleaned, year, effectiveToken);
  } else {
    fetched = await fetchWithPublicRest(cleaned, year, null);
  }

  const nowIso = new Date().toISOString().slice(0, 10);
  const referenceDate = nowIso.startsWith(`${year}-`) ? nowIso : `${year}-12-05`;

  const calendar = summarizeCalendar(fetched.rawDays, year, referenceDate);
  const languages = analyzeLanguages(fetched.repos);
  const events = analyzeEvents(fetched.events);

  const nonForkRepos = fetched.repos.filter((r) => !r.fork);
  const starPool = nonForkRepos.length > 0 ? nonForkRepos : fetched.repos;

  const totalStars = starPool.reduce((s, r) => s + (r.stargazers_count || 0), 0);
  const totalForks = starPool.reduce((s, r) => s + (r.forks_count || 0), 0);
  const activeRepos2026 = fetched.repos.filter(
    (r) => typeof r.pushed_at === 'string' && r.pushed_at.startsWith(`${year}-`),
  ).length;

  const topRepos = [...starPool]
    .sort((a, b) => {
      const aActive = a.pushed_at?.startsWith(`${year}-`) ? 1 : 0;
      const bActive = b.pushed_at?.startsWith(`${year}-`) ? 1 : 0;
      if (aActive !== bActive) return bActive - aActive;
      return (b.stargazers_count || 0) - (a.stargazers_count || 0);
    })
    .slice(0, 6)
    .map((r) => ({
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      language: r.language,
      stargazers_count: r.stargazers_count || 0,
      forks_count: r.forks_count || 0,
      pushed_at: r.pushed_at,
      fork: Boolean(r.fork),
      html_url: r.html_url,
    }));

  const repoStats = {
    publicRepos: fetched.profile.public_repos,
    totalStars,
    totalForks,
    activeRepos2026,
    topRepos,
  };

  const reportCard = computeReportCard({
    calendar,
    languages,
    repoStats,
    collaboration: fetched.collaboration,
    profile: fetched.profile,
  });

  const archetype = determineArchetype({
    calendar,
    languages,
    repoStats,
    collaboration: fetched.collaboration,
    events,
  });

  const result = {
    source: fetched.source,
    isSample: false,
    year,
    generatedAt: new Date().toISOString(),
    profile: fetched.profile,
    calendar,
    languages,
    repoStats,
    collaboration: {
      ...fetched.collaboration,
      commits2026: fetched.collaboration.commits2026 ?? calendar.totalContributions,
    },
    events,
    reportCard,
    archetype,
  };

  if (!effectiveToken) {
    cache.set(cacheKey, { ts: Date.now(), data: result });
  }

  return result;
}
