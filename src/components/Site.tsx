import { useEffect, useState, type ReactNode } from 'react';
import { SeasonIcon } from './Icons';
import { seasonLabels, type Season } from '../season';
import { profile } from '../data';
import { CursorPreview } from './CursorPreview';
import { newTab } from './links';

export interface SeasonProps {
  season: Season;
  effectOn: boolean;
  onToggleEffect: () => void;
}

/** Scrolled less than this from the top, the header always shows. */
const TOP_ZONE = 80;
/** How far the page has to move one way before the header hides or comes back. */
const NUDGE = 8;

// Hides the header while scrolling down and brings it back on a small scroll up.
const useHeaderShown = () => {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    let anchor = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < TOP_ZONE) setShown(true);
      else if (y - anchor > NUDGE) setShown(false);
      else if (anchor - y > NUDGE) setShown(true);
      else return;
      anchor = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return shown;
};

export const SiteLayout = ({ children, ...season }: SeasonProps & { children: ReactNode }) => (
  <>
    <SiteHeader {...season} />

    <main>{children}</main>

    <footer className="site-footer">
      <div className="site-footer__inner">
        <span className="tip-host tip-host--up" data-tip="No rights reserved, actually.">© 2026 bbvtaev.me</span>
        <CursorPreview
          as="span"
          className="hint"
          boxClassName="cursor-preview--map"
          preview={(
            <>
              <img src={profile.locationMap.src} alt="" />
              <span className="map-pin" style={{ left: `${profile.locationMap.pin[0]}%`, top: `${profile.locationMap.pin[1]}%` }} />
            </>
          )}
        >
          Currently: {profile.location}
        </CursorPreview>
      </div>
    </footer>
  </>
);

const SiteHeader = (season: SeasonProps) => {
  const shown = useHeaderShown();
  return (
    <header className={shown ? 'site-header' : 'site-header site-header--hidden'}>
      <div className="site-header__inner">
        <div className="brand">
          <Avatar />
          <span className="tip-host" data-tip={profile.nameNote}>{profile.shortName}</span>
        </div>
        {profile.cv && (
          <CursorPreview as="span" placement="left" boxClassName="cursor-preview--page" preview={<img src={profile.cvPreview} alt="" />}>
            <a className="text-link" href={profile.cv} {...newTab}>Résumé</a>
          </CursorPreview>
        )}
        <SeasonToggle {...season} />
      </div>
    </header>
  );
};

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
