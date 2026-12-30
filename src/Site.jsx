import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import {
  CATEGORIES,
  HOME,
  INQUIRY_TYPES,
  IS_ADMIN,
  SCOPES,
  T,
  awardText,
  filled,
  getImages,
  getScope,
  groupEvents,
  medal,
  pick,
  pickHighlights,
  showDate,
  term,
  youTubeId,
} from "./content";
import "./site.css";

/* ---------- Нийтлэг хэсгүүд ---------- */

export function Page({ lang, setLang, title, children, hero }) {
  const t = T[lang];
  return (
    <div className="site no-print">
      <a className="skip" href="#main">{t.skip}</a>
      <header className="stage">
        <nav className="nav wrap" aria-label={lang === "en" ? "Main" : "Үндсэн цэс"}>
          <Link className="logo" to={HOME}>{t.brand}</Link>
          <div className="nav-links">
            {IS_ADMIN && <Link to="/">{t.navAdmin}</Link>}
            <NavLink to="/achievements">{t.navAwards}</NavLink>
            <Link to={`${HOME}#gallery`} className="wide-only">{t.navPhotos}</Link>
            <Link to={`${HOME}#collaborate`} className={IS_ADMIN ? "wide-only" : undefined}>{t.navContact}</Link>
            <div className="lang" role="group" aria-label="Хэл / Language">
              {["mn", "en"].map((l) => (
                <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </nav>
        {hero}
        {title && <div className="wrap page-title"><h1>{title}</h1></div>}
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <div className="wrap">
          <span>© {new Date().getFullYear()} {t.footer}</span>
          <Link to={`${HOME}#collaborate`}>{t.invite}</Link>
        </div>
      </footer>
    </div>
  );
}

function Lightbox({ view, onClose, lang }) {
  const t = T[lang];
  const ref = useRef(null);
  const [at, setAt] = useState(view.at);
  const n = view.items.length;
  const step = (d) => setAt((i) => (i + d + n) % n);
  const close = () => {
    ref.current?.close(); // фокусыг дарсан зураг руу нь буцаана
    onClose();
  };

  useEffect(() => {
    ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={t.viewPhotos}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
      onKeyDown={(e) => {
        if (n > 1 && e.key === "ArrowRight") step(1);
        if (n > 1 && e.key === "ArrowLeft") step(-1);
      }}
    >
      <img src={view.items[at].src} alt={view.items[at].cap} />
      <div className="bar">
        <p>{view.items[at].cap} {n > 1 && `(${at + 1}/${n})`}</p>
        <div>
          {n > 1 && <button className="btn btn-line" onClick={() => step(-1)}>{t.prev}</button>}
          {n > 1 && <button className="btn btn-line" onClick={() => step(1)}>{t.next}</button>}
          <button className="btn btn-red" onClick={close}>{t.close}</button>
        </div>
      </div>
    </dialog>
  );
}

function useLightbox(lang) {
  const [view, setView] = useState(null);
  const node = view && <Lightbox view={view} lang={lang} onClose={() => setView(null)} />;
  return [node, (items, at = 0) => setView({ items, at })];
}

/** Зургийг тайрахгүйгээр мөр дүүргэж байрлуулна: харьцааг нь зураг ачаалсны дараа мэднэ. */
function Photos({ items, onOpen }) {
  const [ratio, setRatio] = useState({});
  return (
    <div className="photos">
      {items.map((p, i) => (
        <button
          key={i}
          type="button"
          className="photo"
          style={{ "--r": ratio[i] || 1.5 }}
          onClick={() => onOpen(items, i)}
        >
          <img
            src={p.src}
            alt={p.caption ? "" : p.cap}
            loading="lazy"
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              if (w && h) setRatio((r) => ({ ...r, [i]: +(w / h).toFixed(3) }));
            }}
          />
          {p.caption && <span>{p.caption}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Нүүр хуудас ---------- */

function StageVideo({ videoId, lang }) {
  const t = T[lang];
  const playerRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const boxId = `hero-yt-${videoId}`;

  useEffect(() => {
    let gone = false;
    const init = () => {
      if (gone || !window.YT?.Player || playerRef.current) return;
      playerRef.current = new window.YT.Player(boxId, {
        videoId,
        playerVars: {
          autoplay: 1, mute: 1, loop: 1, playlist: videoId, controls: 0,
          disablekb: 1, rel: 0, playsinline: 1, fs: 0, iv_load_policy: 3,
        },
        events: {
          onReady: (e) => {
            e.target.mute();
            e.target.playVideo();
          },
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.ENDED) e.target.playVideo();
          },
        },
      });
    };
    if (window.YT?.Player) init();
    else {
      if (!document.getElementById("yt-iframe-api")) {
        const tag = document.createElement("script");
        tag.id = "yt-iframe-api";
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        init();
      };
    }
    return () => {
      gone = true;
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
  }, [videoId, boxId]);

  const toggle = () => {
    const p = playerRef.current;
    if (!p?.unMute) return;
    if (muted) {
      p.unMute();
      p.setVolume(100);
      p.playVideo();
    } else p.mute();
    setMuted(!muted);
  };

  return (
    <>
      <div className="hero-photo hero-video" aria-hidden="true"><div><div id={boxId} /></div></div>
      <button type="button" className="btn sound" onClick={toggle}>{muted ? t.soundOn : t.soundOff}</button>
    </>
  );
}

function Hero({ hero, total, lang }) {
  const t = T[lang];
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const videoId = still ? null : youTubeId(hero.bannerVideoUrl);
  const alt =
    lang === "en"
      ? "Dancer in a blue deel on stage in front of rows of trophies"
      : "Цэнхэр дээлтэй бүжигчин тайзан дээр, ард нь наадмын цомууд эгнэжээ";
  return (
    <>
      <div className="hero wrap">
        <h1>{pick(lang, hero.title, hero.titleEn)} {pick(lang, hero.highlight, hero.highlightEn)}</h1>
        <div className="hero-row">
          <p>{pick(lang, hero.subtitle, hero.subtitleEn)}</p>
          <div className="actions">
            <Link className="btn btn-red" to={`${HOME}#collaborate`}>{t.invite}</Link>
            <Link className="btn btn-line" to="/achievements">{t.seeAwards(total)}</Link>
          </div>
        </div>
      </div>
      {videoId ? (
        <StageVideo key={videoId} videoId={videoId} lang={lang} />
      ) : (
        <div className={`hero-photo ${hero.stageImage ? "is-custom" : ""}`}>
          <img src={hero.stageImage || "/stage.webp"} width="960" height="640" fetchPriority="high" alt={hero.stageImage ? "" : alt} />
        </div>
      )}
    </>
  );
}

function InquiryForm({ lang }) {
  const t = T[lang];
  const [state, setState] = useState("idle");

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    setState("sending");
    try {
      await addDoc(collection(db, "inquiries"), {
        name: f.name.trim(),
        organization: f.organization.trim(),
        contact: f.contact.trim(),
        type: f.type,
        message: f.message.trim(),
        status: "Шинэ",
        createdAt: serverTimestamp(),
      });
      form.reset();
      setState("sent");
    } catch (err) {
      console.error("Санал илгээхэд алдаа:", err);
      setState("failed");
    }
  };

  return (
    <form className="invite" onSubmit={submit}>
      <label><span>{t.fName}</span><input name="name" autoComplete="name" maxLength={120} required /></label>
      <label><span>{t.fOrg}</span><input name="organization" autoComplete="organization" maxLength={160} /></label>
      <label><span>{t.fContact}</span><input name="contact" maxLength={160} required /></label>
      <label>
        <span>{t.fType}</span>
        <select name="type">
          {INQUIRY_TYPES.map((x) => <option key={x} value={x}>{term(lang, x)}</option>)}
        </select>
      </label>
      <label className="full"><span>{t.fMsg}</span><textarea name="message" rows={4} maxLength={3000} required /></label>
      <button className="btn btn-red" disabled={state === "sending"}>
        {state === "sending" ? t.fSending : t.fSend}
      </button>
      <p className="form-note" role="status">
        {state === "sent" ? t.sent : state === "failed" ? t.sendFailed : ""}
      </p>
    </form>
  );
}

export function Home({ data, lang, setLang }) {
  const { achievements, hero, profile, gallery, loaded } = data;
  const t = T[lang];
  const [box, open] = useLightbox(lang);
  const total = loaded ? achievements.length : 0;
  const best = useMemo(() => pickHighlights(achievements), [achievements]);
  const intl = achievements.filter((a) => getScope(a) === "Олон улсын").length;
  const gp = achievements.filter((a) => (a.award || "").includes("Гран-при")).length;
  const years = achievements.map((a) => Number(a.year)).filter(Boolean);

  // Галерейд 3-аас цөөн зураг байвал амжилтуудын нүүр зургийг, онцлох амжилтаас нь эхлэн харуулна.
  const photos = useMemo(() => {
    const name = pick(lang, profile.fullName, profile.fullNameEn);
    if (gallery.length >= 3) return gallery.map((src) => ({ src, cap: name }));
    const top = pickHighlights(achievements, 99).map((a) => a.id);
    const order = (a) => (top.includes(a.id) ? top.indexOf(a.id) : 99);
    return achievements
      .filter((a) => getImages(a).length)
      .sort((a, b) => order(a) - order(b))
      .slice(0, 4)
      .map((a) => {
        const cap = `${pick(lang, a.title, a.titleEn)}, ${a.year}`;
        return { src: getImages(a)[0], cap, caption: cap };
      });
  }, [gallery, achievements, profile, lang]);

  const facts = [
    [total, years.length ? `${t.factAll}, ${Math.min(...years)}–${Math.max(...years)}` : t.factAll],
    [intl, t.factIntl],
    [gp, t.factGp],
  ].filter(([n]) => n > 0);
  const who = [filled(profile.age) && t.age(profile.age), pick(lang, profile.agency, profile.agencyEn)].filter(Boolean);
  const socials = [
    ["Facebook", profile.facebookUrl],
    ["Instagram", profile.instagramUrl],
    ["TikTok", profile.tiktokUrl],
  ].filter(([, u]) => /^https?:\/\//.test(u || ""));

  return (
    <Page lang={lang} setLang={setLang} hero={<Hero hero={hero} total={total} lang={lang} />}>
      <section className="wrap about">
        <div>
          <h2>{t.about}</h2>
          {who.length > 0 && <p className="who">{who.join(", ")}</p>}
        </div>
        <div className="about-body">
          <p>{pick(lang, profile.bio, profile.bioEn)}</p>
          {loaded && (
            <dl className="facts">
              {facts.map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
            </dl>
          )}
        </div>
      </section>

      {photos.length > 0 && (
        <section className="wrap" id="gallery">
          <h2>{t.onStage}</h2>
          <Photos items={photos} onOpen={open} />
        </section>
      )}

      {best.length > 0 && (
        <section className="wrap best">
          <figure className="trophy">
            <img src="/trophy.webp" loading="lazy" alt={lang === "en" ? "Gold first place trophy" : "Нэгдүгээр байрын алтан цом"} />
          </figure>
          <div>
            <h2>{t.highlights}</h2>
            <ol className="best-list">
              {best.map((a) => (
                <li key={a.id}>
                  <Link to={`/achievements/${a.id}`}>
                    <b>{awardText(lang, a)}</b>
                    <span>{pick(lang, a.title, a.titleEn)}, {a.year}</span>
                    {a.types.length > 0 && <small>{a.types.map((x) => term(lang, x)).join(", ")}</small>}
                  </Link>
                </li>
              ))}
            </ol>
            <Link className="btn btn-ink" to="/achievements">{t.allAwards(total)}</Link>
          </div>
        </section>
      )}

      <section className="contact" id="collaborate">
        <div className="wrap contact-grid">
          <div>
            <h2>{t.inviteTitle}</h2>
            <p className="lead">{t.inviteLead}</p>
            <dl className="ways">
              {filled(profile.parentPhone) && (
                <div><dt>{t.parentPhone}</dt><dd><a href={`tel:${profile.parentPhone.replace(/\s+/g, "")}`}>{profile.parentPhone}</a></dd></div>
              )}
              {filled(profile.email) && (
                <div><dt>{t.email}</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>
              )}
              {socials.length > 0 && (
                <div><dt>{t.social}</dt><dd className="social">
                  {socials.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>)}
                </dd></div>
              )}
            </dl>
          </div>
          <InquiryForm lang={lang} />
        </div>
      </section>
      {box}
    </Page>
  );
}

/* ---------- Амжилтууд ---------- */

const NO_FILTER = { q: "", year: "", scope: "", cat: "" };

export function Achievements({ data, lang, setLang }) {
  const { achievements, loaded } = data;
  const t = T[lang];
  const [f, setF] = useState(NO_FILTER);
  const [box, open] = useLightbox(lang);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const years = [...new Set(achievements.map((a) => Number(a.year)))].sort((a, b) => b - a);

  const q = f.q.trim().toLowerCase();
  const hit = achievements.filter(
    (a) =>
      (!f.year || String(a.year) === f.year) &&
      (!f.scope || getScope(a) === f.scope) &&
      (!f.cat || a.category === f.cat) &&
      (!q ||
        [a.title, a.titleEn, a.award, awardText("en", a), a.type, term("en", a.type), a.location, a.locationEn]
          .join(" ")
          .toLowerCase()
          .includes(q))
  );
  const groups = groupEvents(hit);

  return (
    <Page lang={lang} setLang={setLang} title={t.navAwards}>
      <div className="wrap list-page">
        <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="grow"><span>{t.search}</span><input type="search" value={f.q} onChange={set("q")} /></label>
          <label><span>{t.year}</span>
            <select value={f.year} onChange={set("year")}>
              <option value="">{t.allYears}</option>
              {years.map((y) => <option key={y}>{y}</option>)}
            </select></label>
          <label><span>{t.scope}</span>
            <select value={f.scope} onChange={set("scope")}>
              <option value="">{t.all}</option>
              {SCOPES.map((s) => <option key={s} value={s}>{term(lang, s)}</option>)}
            </select></label>
          <label><span>{t.category}</span>
            <select value={f.cat} onChange={set("cat")}>
              <option value="">{t.all}</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{term(lang, c)}</option>)}
            </select></label>
        </form>
        <p className="count" role="status">{loaded ? t.count(hit.length, groups.length) : t.loading}</p>

        {loaded && !hit.length && (
          <p className="empty">{t.none} <button type="button" onClick={() => setF(NO_FILTER)}>{t.clear}</button></p>
        )}
        {years.filter((y) => groups.some((g) => g.year === y)).map((y) => (
          <section className="year" key={y}>
            <h2>{y}</h2>
            <div>
              {groups.filter((g) => g.year === y).map((g) => (
                <EventRow key={g.key} group={g} lang={lang} onOpen={open} />
              ))}
            </div>
          </section>
        ))}
      </div>
      {box}
    </Page>
  );
}

function EventRow({ group, lang, onOpen }) {
  const t = T[lang];
  const first = group.items[0];
  const title = pick(lang, first.title, first.titleEn);
  const pics = group.items.flatMap(getImages).map((src) => ({ src, cap: `${title}, ${group.year}` }));
  const meta = [...new Set([getScope(first), filled(first.category)])].filter(Boolean).map((x) => term(lang, x));
  return (
    <article className="event">
      <div className="text"><h3>{title}</h3><p>{meta.join(", ")}</p></div>
      <div className="entries">
        {group.items.map((a) => (
          <Link key={a.id} className={`entry ${filled(a.type) ? "" : "solo"}`} to={`/achievements/${a.id}`}>
            {filled(a.type) && <><span>{term(lang, a.type)}</span><i /></>}
            <b className={medal(a.award) && `medal ${medal(a.award)}`}>{awardText(lang, a)}</b>
          </Link>
        ))}
      </div>
      {pics.length > 0 && (
        <button type="button" className="thumb" aria-label={`${t.viewPhotos}: ${title}`} onClick={() => onOpen(pics)}>
          <img src={pics[0].src} loading="lazy" alt="" />
          <span>{t.photos(pics.length)}</span>
        </button>
      )}
    </article>
  );
}

export function AchievementDetail({ data, lang, setLang }) {
  const { achievements, loaded } = data;
  const t = T[lang];
  const { id } = useParams();
  const [box, open] = useLightbox(lang);
  const a = achievements.find((x) => x.id === id);

  if (!a) {
    return (
      <Page lang={lang} setLang={setLang} title={t.navAwards}>
        <div className="wrap detail">
          <p role="status">{loaded ? t.notFound : t.loading}</p>
          {loaded && <Link className="btn btn-ink" to="/achievements">{t.back}</Link>}
        </div>
      </Page>
    );
  }

  const title = pick(lang, a.title, a.titleEn);
  const video = youTubeId(a.link);
  const note = pick(lang, a.note, a.noteEn);
  const pics = getImages(a).map((src) => ({ src, cap: `${title}, ${a.year}` }));
  const rows = [
    [t.date, showDate(a)],
    [t.discipline, term(lang, a.type)],
    [t.scope, term(lang, getScope(a))],
    [t.category, term(lang, a.category)],
    [t.type, term(lang, a.eventType || "Тэмцээн / Уралдаан")],
    [t.location, pick(lang, a.location, a.locationEn)],
  ].filter(([, v]) => v);

  return (
    <Page lang={lang} setLang={setLang}>
      <div className="wrap detail">
        <Link className="back" to="/achievements">{t.back}</Link>
        <h1>{awardText(lang, a)}</h1>
        <p className="detail-title">{title}</p>
        {a.verified && <p className="verified">{t.verified}</p>}
        <dl className="detail-facts">
          {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {note && <p className="note">{note}</p>}
        {video && (
          <div className="video">
            <iframe
              src={`https://www.youtube.com/embed/${video}`}
              title={title}
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        {!video && /^https?:\/\//.test(a.link || "") && (
          <a className="btn btn-ink" href={a.link} target="_blank" rel="noreferrer">{t.watch}</a>
        )}
        {pics.length > 0 && <Photos items={pics} onOpen={open} />}
      </div>
      {box}
    </Page>
  );
}

export function NotFound({ lang, setLang }) {
  const t = T[lang];
  return (
    <Page lang={lang} setLang={setLang} title="404">
      <div className="wrap detail"><p>{t.noPage}</p><Link className="btn btn-ink" to={HOME}>{t.brand}</Link></div>
    </Page>
  );
}
