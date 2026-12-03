/*
 * Saves public GitHub and LeetCode numbers to src/stats.json, for the hover cards on the Contact links.
 * Runs before every deploy (npm run deploy), or on its own: npm run stats.
 * If a site can't be reached, its last saved numbers stay, and the deploy goes on.
 */
import { readFile, writeFile } from 'node:fs/promises';

const GITHUB = 'bbvtaev';
const LEETCODE = 'bbvtaev';
const FILE = new URL('../src/stats.json', import.meta.url);
const HEADERS = { 'User-Agent': 'portfolio-stats' };

const json = async (url, init) => {
  const res = await fetch(url, { ...init, headers: { ...HEADERS, ...init?.headers }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
};

const github = async () => {
  const user = await json(`https://api.github.com/users/${GITHUB}`);
  const repos = await json(`https://api.github.com/users/${GITHUB}/repos?per_page=100&sort=pushed`);
  const top = repos
    // Not forks, and not this site itself.
    .filter((r) => !r.fork && r.name.toLowerCase() !== `${GITHUB}.github.io`.toLowerCase())
    .sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, 2)
    .map((r) => ({ name: r.name, description: r.description, language: r.language, stars: r.stargazers_count, url: r.html_url }));
  return { login: user.login, repos: user.public_repos, followers: user.followers, top };
};

const leetcode = async () => {
  const query = `query ($u: String!) {
    allQuestionsCount { difficulty count }
    matchedUser(username: $u) {
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      languageProblemCount { languageName problemsSolved }
    }
  }`;
  const { data } = await json('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: `https://leetcode.com/u/${LEETCODE}/` },
    body: JSON.stringify({ query, variables: { u: LEETCODE } }),
  });
  if (!data?.matchedUser) throw new Error(`LeetCode user ${LEETCODE} not found`);
  const solved = Object.fromEntries(data.matchedUser.submitStatsGlobal.acSubmissionNum.map((d) => [d.difficulty, d.count]));
  const total = Object.fromEntries(data.allQuestionsCount.map((d) => [d.difficulty, d.count]));
  return {
    username: LEETCODE,
    solved: solved.All,
    total: total.All,
    easy: solved.Easy,
    medium: solved.Medium,
    hard: solved.Hard,
    languages: data.matchedUser.languageProblemCount
      .filter((l) => l.problemsSolved > 0)
      .sort((a, b) => b.problemsSolved - a.problemsSolved)
      .map((l) => l.languageName),
  };
};

const saved = await readFile(FILE, 'utf8').then(JSON.parse, () => ({}));
const fresh = { ...saved };
for (const [name, get] of [['github', github], ['leetcode', leetcode]]) {
  try {
    fresh[name] = { ...(await get()), fetchedAt: new Date().toISOString().slice(0, 10) };
    console.log(`stats: ${name} updated`);
  } catch (error) {
    console.warn(`stats: ${name} not updated, keeping the last saved numbers (${error.message})`);
  }
}
await writeFile(FILE, `${JSON.stringify(fresh, null, 2)}\n`);
