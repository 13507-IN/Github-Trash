import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeEvents,
  analyzeLanguages,
  computeReportCard,
  determineArchetype,
  parseContributionsHtml,
  scoreToGrade,
  summarizeCalendar,
} from '../public/shared/report-engine.mjs';

test('parseContributionsHtml parses modern <td> + <tool-tip> GitHub markup accurately', () => {
  const sampleHtml = `
    <h2 class="f4 text-normal mb-2">1,234 contributions in 2026</h2>
    <table>
      <tbody>
        <tr>
          <td id="contribution-day-component-0-0" data-date="2026-01-01" data-level="0" class="ContributionCalendar-day"></td>
          <td id="contribution-day-component-0-1" data-date="2026-01-02" data-level="2" class="ContributionCalendar-day"></td>
          <td id="contribution-day-component-0-2" data-date="2026-01-03" data-level="4" class="ContributionCalendar-day"></td>
          <td id="contribution-day-component-9-9" data-date="2025-12-31" data-level="3" class="ContributionCalendar-day"></td>
        </tr>
      </tbody>
    </table>
    <tool-tip for="contribution-day-component-0-0">No contributions on January 1.</tool-tip>
    <tool-tip for="contribution-day-component-0-1">5 contributions on January 2.</tool-tip>
    <tool-tip for="contribution-day-component-0-2">19 contributions on January 3.</tool-tip>
  `;

  const parsed = parseContributionsHtml(sampleHtml, 2026);
  assert.equal(parsed.headerTotal, 1234);
  assert.equal(parsed.days.length, 3);
  assert.deepEqual(parsed.days[0], { date: '2026-01-01', count: 0, level: 0 });
  assert.deepEqual(parsed.days[1], { date: '2026-01-02', count: 5, level: 2 });
  assert.deepEqual(parsed.days[2], { date: '2026-01-03', count: 19, level: 4 });
});

test('summarizeCalendar computes totals, streaks, busiest month, and December counts', () => {
  const rawDays = [
    { date: '2026-03-10', count: 3, level: 1 },
    { date: '2026-03-11', count: 6, level: 2 },
    { date: '2026-03-12', count: 12, level: 4 },
    { date: '2026-12-03', count: 4, level: 2 },
    { date: '2026-12-04', count: 8, level: 3 },
  ];

  const summary = summarizeCalendar(rawDays, 2026, '2026-12-05');
  assert.equal(summary.totalContributions, 33);
  assert.equal(summary.activeDays, 5);
  assert.equal(summary.longestStreak.length, 3);
  assert.equal(summary.longestStreak.startDate, '2026-03-10');
  assert.equal(summary.longestStreak.endDate, '2026-03-12');
  assert.equal(summary.currentStreak.length, 2);
  assert.equal(summary.bestDay.date, '2026-03-12');
  assert.equal(summary.bestDay.count, 12);
  assert.equal(summary.busiestMonth.label, 'March');
  assert.equal(summary.decemberContributions, 12);
  assert.equal(summary.days.length, 365);
  assert.ok(summary.weeks.length >= 52);
});

test('analyzeLanguages prefers non-fork repos and normalizes top languages', () => {
  const repos = [
    { name: 'a', language: 'TypeScript', size: 12000, stargazers_count: 150, fork: false },
    { name: 'b', language: 'Rust', size: 8000, stargazers_count: 90, fork: false },
    { name: 'c', language: 'HTML', size: 50000, stargazers_count: 0, fork: true },
  ];
  const result = analyzeLanguages(repos);
  assert.equal(result.primaryLanguage, 'TypeScript');
  assert.equal(result.totalDistinct, 2);
  const sum = result.languages.reduce((acc, l) => acc + l.percentage, 0);
  assert.equal(sum, 100);
});

test('analyzeEvents summarizes peak coding hour and schedule window', () => {
  const events = [
    { type: 'PushEvent', created_at: '2026-12-01T23:10:00Z' },
    { type: 'PushEvent', created_at: '2026-12-02T23:40:00Z' },
    { type: 'PullRequestEvent', created_at: '2026-12-03T19:15:00Z' },
  ];
  const ev = analyzeEvents(events);
  assert.equal(ev.totalSampled, 3);
  assert.equal(ev.peakHourUtc, 23);
  assert.equal(ev.pushEvents, 2);
  assert.equal(ev.prEvents, 1);
  assert.equal(ev.scheduleWindow, 'Evening Coder');
});

test('computeReportCard & determineArchetype return bounded grades and a grounded archetype', () => {
  const calendar = summarizeCalendar(
    [
      { date: '2026-12-01', count: 10, level: 3 },
      { date: '2026-12-02', count: 15, level: 4 },
      { date: '2026-12-05', count: 20, level: 4 },
    ],
    2026,
    '2026-12-05',
  );
  const languages = { languages: [{ name: 'Go', percentage: 100, color: '#00ADD8' }], totalDistinct: 1, primaryLanguage: 'Go' };
  const repoStats = { publicRepos: 10, totalStars: 1200, totalForks: 80, activeRepos2026: 4 };
  const collaboration = { prs2026: 25, issues2026: 12, reviews2026: 18 };
  const profile = { followers: 500 };

  const card = computeReportCard({ calendar, languages, repoStats, collaboration, profile });
  assert.equal(card.subjects.length, 6);
  assert.ok(card.overallScore >= 25 && card.overallScore <= 99);
  assert.equal(card.overallGrade, scoreToGrade(card.overallScore));

  const archetype = determineArchetype({ calendar, languages, repoStats, collaboration, events: null });
  assert.equal(archetype.title, 'Open Source Catalyst');
});
