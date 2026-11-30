import { useEffect, useRef } from 'react';
import { profile, type Team, type WorkItem } from '../data';
import { CloseIcon, SendIcon } from './Icons';
import { newTab } from './links';

interface Props {
  team?: Team;
  item?: WorkItem;
  open: boolean;
  onClose: () => void;
}

/**
 * A card that slides in from the right with more about one project.
 * It stays mounted so it can slide out again; the content of the last
 * project is kept while it closes.
 */
export const ProjectDrawer = ({ team, item, open, onClose }: Props) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  // While open: focus the close button, close on Escape, stop the page behind from scrolling.
  // On close: give focus back to the card that opened it.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener?.focus();
    };
  }, [open, onClose]);

  return (
    <div className={open ? 'drawer drawer--open' : 'drawer'} inert={!open}>
      <div className="drawer__backdrop" onClick={onClose} />
      <aside className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <button ref={closeRef} type="button" className="drawer__close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>

        {team && item && (
          <div className="drawer__body">
            <div className="drawer__head">
              <p className="drawer__meta">{team.name} · {team.meta}</p>
              <h2 id="drawer-title">{item.name}</h2>
              <p className="drawer__sub">{item.note}</p>
              {item.since && <span className="drawer__since">{item.since}</span>}
            </div>

            {item.about && <p>{item.about}</p>}

            {item.did && item.did.length > 0 && (
              <div className="drawer__section">
                <h3>What I did</h3>
                <ul className="list">
                  {item.did.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </div>
            )}

            {item.stack && item.stack.length > 0 && (
              <div className="drawer__section">
                <h3>Stack</h3>
                <ul className="chips">
                  {item.stack.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            )}

            <div className="drawer__ask">
              <p>Want to hear more about this project? I’m happy to walk you through it.</p>
              <div className="hero__actions">
                <a className="btn-primary" href={`mailto:${profile.email}`}>
                  <SendIcon />
                  Write to me
                </a>
                <a className="link-strong" href={profile.telegram.href} {...newTab}>or Telegram</a>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
