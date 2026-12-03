import { profile } from '../data';
import stats from '../stats.json';

// Hover cards for the Contact links. GitHub and LeetCode numbers come from src/stats.json, saved on every deploy;
// the LinkedIn card is written by hand in data.ts.

const asOf = (date: string) =>
  `as of ${new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

export const GitHubCard = () => {
  const gh = stats.github;
  return (
    <span className="stat-card">
      <span className="stat-card__head">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            fill="currentColor"
            d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
          />
        </svg>
        <strong>{gh.login}</strong>
        <span className="stat-card__muted">{gh.repos} repos · {gh.followers} followers</span>
      </span>
      {gh.top.map((repo) => (
        <span className="stat-card__repo" key={repo.name}>
          <span className="stat-card__row">
            <strong>{repo.name}</strong>
            {repo.stars > 0 && <span className="stat-card__muted">★ {repo.stars}</span>}
            {repo.language && <span className="stat-card__muted stat-card__lang">{repo.language}</span>}
          </span>
          {repo.description && <span className="stat-card__muted">{repo.description}</span>}
        </span>
      ))}
      <span className="stat-card__date">{asOf(gh.fetchedAt)}</span>
    </span>
  );
};

const LEVELS = [
  { key: 'easy', label: 'easy', color: '#1CBABA' },
  { key: 'medium', label: 'medium', color: '#FFB700' },
  { key: 'hard', label: 'hard', color: '#F63737' },
] as const;

export const LeetCodeCard = () => {
  const lc = stats.leetcode;
  return (
    <span className="stat-card">
      <span className="stat-card__head">
        <strong>LeetCode</strong>
        <span className="stat-card__muted">{lc.username}</span>
      </span>
      <span className="stat-card__big">
        <strong>{lc.solved}</strong> problems solved{lc.languages.length > 0 && <> in {lc.languages.join(', ')}</>}
      </span>
      <span className="stat-card__bar" aria-hidden="true">
        {LEVELS.map((l) => <span key={l.key} style={{ flexGrow: lc[l.key], background: l.color }} />)}
      </span>
      <span className="stat-card__row">
        {LEVELS.map((l) => (
          <span key={l.key} className="stat-card__muted">
            <span className="stat-card__dot" style={{ background: l.color }} />
            {lc[l.key]} {l.label}
          </span>
        ))}
      </span>
      <span className="stat-card__date">{asOf(lc.fetchedAt)}</span>
    </span>
  );
};

export const LinkedInCard = () => {
  const li = profile.linkedinCard;
  return (
    <span className="stat-card">
      <span className="stat-card__person">
        <img src={profile.photo} alt="" />
        <span>
          <strong>{li.name}</strong>
          <span className="stat-card__muted">{li.headline}</span>
        </span>
      </span>
      <span className="stat-card__muted">{li.location} · {li.connections} connections</span>
      <span className="stat-card__places">
        {li.places.map((p) => (
          <span className="stat-card__row" key={p.name}>
            <img src={p.logo} alt="" />
            {p.name}
          </span>
        ))}
      </span>
    </span>
  );
};
