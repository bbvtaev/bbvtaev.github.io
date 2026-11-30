import { Fragment, useCallback, useEffect, useState } from 'react';
import { about, product, profile, teams, whereabouts, type Team, type WorkItem } from '../../data';
import { ArrowIcon, SendIcon } from '../../components/Icons';
import { newTab } from '../../components/links';
import { ProjectDrawer } from '../../components/ProjectDrawer';

const TeamHead = ({ team, divided }: { team: Team; divided: boolean }) => (
  <div className={divided ? 'team__head team__head--divided' : 'team__head'}>
    {team.href
      ? <a className="team__name" href={team.href}>{team.name} →</a>
      : <span className="team__name">{team.name}</span>}
    <span className="team__meta">{team.meta}</span>
  </div>
);

export const Home = () => {
  const [selected, setSelected] = useState<{ team: Team; item: WorkItem } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openProject = (team: Team, item: WorkItem) => {
    setSelected({ team, item });
    setDrawerOpen(true);
  };
  // Stable, so the drawer's effect doesn't re-run on every render.
  const closeProject = useCallback(() => setDrawerOpen(false), []);

  // The page renders after the browser's own jump to #hash, so do it here.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const extraLinks = [
    profile.github && { href: profile.github, label: 'GitHub' },
    profile.linkedin && { href: profile.linkedin, label: 'LinkedIn' },
    profile.cv && { href: profile.cv, label: 'CV' },
  ].filter((l) => !!l);

  return (
    <>
      <section className="hero" aria-labelledby="title">
        <div className="hero__title">
          <p className="hero__note">{profile.note}</p>
          <h1 id="title">{profile.title}</h1>
          <p className="hero__sub">{profile.sub}</p>
        </div>
        <p className="hero__lead">{profile.lead}</p>
        <div className="hero__actions">
          <a className="btn-primary" href={`mailto:${profile.email}`}>
            <SendIcon />
            Write to me
          </a>
          <a className="link-strong" href={profile.telegram.href} {...newTab}>or Telegram {profile.telegram.label}</a>
        </div>
      </section>

      <section id="work" className="work" aria-labelledby="work-title">
        <h2 id="work-title">Work</h2>
        {teams.map((team, i) => (
          <div className="team" key={team.name}>
            <TeamHead team={team} divided={i > 0} />
            {team.note && <p className="team__note">{team.note}</p>}
            {team.items.length > 0 && (
              <div className="cards">
                {team.items.map((item) => {
                  const body = (
                    <>
                      <strong>{item.name}</strong>
                      <span>{item.note}</span>
                      {item.since && <span className="card__since">{item.since}</span>}
                    </>
                  );
                  return (
                    <button type="button" className="card" key={item.name} onClick={() => openProject(team, item)}>
                      {body}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </section>

      <section id="folarch" aria-labelledby="folarch-title">
        <h2 id="folarch-title">My own product</h2>
        <div className="product">
          <div className="product__brand">
            <svg width="22" height="28" viewBox="0 0 24 32" role="img" aria-label="Folarch logo">
              <path d="M4 30C1 19 7 6 20 2c3 12-3 25-16 28z" fill="#18181B" />
            </svg>
            <span>{product.name}</span>
          </div>
          <p className="product__tagline">{product.tagline} <em>{product.taglineAccent}</em></p>
          <p>{product.desc}</p>
          <a className="btn-dark" href={product.url} {...newTab}>
            {product.urlLabel}
            <ArrowIcon />
          </a>
        </div>
      </section>

      <section aria-labelledby="where-title">
        <h2 id="where-title">Wherever you are</h2>
        <p>{whereabouts.text}</p>
        <ul className="list">
          {whereabouts.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </section>

      <section id="about" aria-labelledby="about-title">
        <h2 id="about-title">About</h2>
        <p>{about}</p>
      </section>

      <section id="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Contact</h2>
        <ul className="contact-list">
          <li>Email: <a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li>Phone: <a href={profile.phone.href}>{profile.phone.label}</a></li>
          <li>Telegram: <a href={profile.telegram.href} {...newTab}>{profile.telegram.label}</a></li>
          {extraLinks.length > 0 && (
            <li>
              {extraLinks.map((l, i) => (
                <Fragment key={l.label}>
                  {i > 0 && ' · '}
                  <a href={l.href} {...newTab}>{l.label}</a>
                </Fragment>
              ))}
            </li>
          )}
        </ul>
      </section>

      <ProjectDrawer
        team={selected?.team}
        item={selected?.item}
        open={drawerOpen}
        onClose={closeProject}
      />
    </>
  );
};
