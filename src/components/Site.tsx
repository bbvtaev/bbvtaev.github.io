import type { ReactNode } from 'react';
import { SeasonIcon } from './Icons';
import { seasonLabels, type Season } from '../season';
import { profile } from '../data';

export interface SeasonProps {
  season: Season;
  effectOn: boolean;
  onToggleEffect: () => void;
}

// Hrefs start with "/" so the nav also works from the 404 page.
const nav = [
  { href: '/#work', label: 'Work' },
  { href: '/#folarch', label: 'Folarch' },
  { href: '/#about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
];

export const SiteLayout = ({ children, ...season }: SeasonProps & { children: ReactNode }) => (
  <>
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="/#top">
          <Avatar />
          <span>{profile.shortName}</span>
        </a>
        <nav className="nav" aria-label="Main">
          {nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
      </div>
    </header>

    <main id="top">{children}</main>

    <footer className="site-footer">
      <div className="site-footer__inner">
        <span>© 2026 bbvtaev.me</span>
        <span className="site-footer__end">
          {profile.location}
          <SeasonToggle {...season} />
        </span>
      </div>
    </footer>
  </>
);

// The full photo, shown small; hovering grows it, leaving compresses it back (see .avatar in index.css).
const Avatar = () => (
  <span className="avatar">
    <img src={profile.photo} alt="" width="250" height="250" />
  </span>
);

const SeasonToggle = ({ season, effectOn, onToggleEffect }: SeasonProps) => (
  <button
    type="button"
    className="season-toggle"
    onClick={onToggleEffect}
    aria-pressed={effectOn}
    aria-label={`${seasonLabels[season]} weather`}
    title={`${seasonLabels[season]} weather`}
  >
    <SeasonIcon season={season} />
  </button>
);
