import { Fragment, useCallback, useEffect, useState, type ReactNode } from 'react';
import { about, aboutLink, product, profile, teams, whereabouts, type Team, type WorkItem } from '../../data';
import { ArrowIcon } from '../../components/Icons';
import { WriteButton } from '../../components/WriteButton';
import { newTab } from '../../components/links';
import { ProjectDrawer } from '../../components/ProjectDrawer';
import { CursorPreview } from '../../components/CursorPreview';
import { GitHubCard, LeetCodeCard, LinkedInCard } from '../../components/StatCards';

const TeamHead = ({ team, divided }: { team: Team; divided: boolean }) => {
  const name = team.href
    ? <a className="team__name text-link" href={team.href} {...newTab}>{team.name}</a>
    : <span className="team__name">{team.name}</span>;
  return (
    <div className={divided ? 'team__head team__head--divided' : 'team__head'}>
      {team.logo
        ? <CursorPreview as="span" placement="side" boxClassName="cursor-preview--logo" preview={<img src={team.logo} alt="" />}>{name}</CursorPreview>
        : name}
      <span className="team__meta">{team.meta}</span>
    </div>
  );
};

// The title, with a hover bubble on one word. The bubble is left out of the heading's accessible name.
const TitleWithNote = () => {
  const { title, titleNote } = profile;
  const at = title.indexOf(titleNote.word);
  if (at < 0) return title;
  return (
    <>
      {title.slice(0, at)}
      <span className="tip-host tip-host--wide" data-tip={titleNote.text}>{titleNote.word}</span>
      {title.slice(at + titleNote.word.length)}
    </>
  );
};

// The About paragraph, with the university part as a plain underlined link that shows its logo on hover.
const AboutText = () => {
  const at = about.indexOf(aboutLink.text);
  if (at < 0) return about;
  return (
    <>
      {about.slice(0, at)}
      <CursorPreview as="span" placement="side" boxClassName="cursor-preview--logo" preview={<img src={aboutLink.logo} alt="" />}>
        <a className="text-link" href={aboutLink.href} {...newTab}>{aboutLink.text}</a>
      </CursorPreview>
      {about.slice(at + aboutLink.text.length)}
    </>
  );
};

/** A link under Contact; with a card, it shows next to the cursor on hover. */
type ExtraLink = { href: string; label: string; card?: ReactNode };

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

  const extraLinks = ([
    profile.github && { href: profile.github, label: 'GitHub', card: <GitHubCard /> },
    profile.linkedin && { href: profile.linkedin, label: 'LinkedIn', card: <LinkedInCard /> },
    profile.leetcode && { href: profile.leetcode, label: 'LeetCode', card: <LeetCodeCard /> },
  ] as (ExtraLink | '' | undefined)[]).filter((l): l is ExtraLink => !!l);

  return (
    <>
      <section className="hero" aria-labelledby="title">
        <div className="hero__title">
          <p className="hero__note">{profile.note}</p>
          <h1 id="title" className="hero__line"><TitleWithNote /><span className="hero__area"> · {profile.titleArea}</span></h1>
          <p className="hero__sub">{profile.sub}</p>
        </div>
        <p className="hero__lead">{profile.lead}</p>
        <div className="hero__actions">
          <WriteButton />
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
        <CursorPreview
          className="product"
          preview={<video src={product.video} muted loop playsInline preload="auto" />}
        >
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
        </CursorPreview>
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
        <p><AboutText /></p>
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
                  {l.card
                    ? (
                      <CursorPreview as="span" boxClassName="cursor-preview--card" preview={l.card}>
                        <a href={l.href} {...newTab}>{l.label}</a>
                      </CursorPreview>
                    )
                    : <a href={l.href} {...newTab}>{l.label}</a>}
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
