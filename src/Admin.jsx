import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { app, db } from "./firebase";
import { initialAchievements } from "./data/initialAchievements";
import { compressImageToBase64 } from "./utils/imageCompress";
import {
  CATEGORIES,
  EVENT_TYPES,
  SCOPES,
  exactDate,
  filled,
  getImages,
  getScope,
  showDate,
  youTubeId,
} from "./content";
import "./admin.css";
import PdfDocument from "./PdfDocument"; // print.css нь admin.css-ийн дараа орох ёстой

const auth = getAuth(app);
const DOC_LIMIT = 1_000_000; // Firestore-ийн нэг баримт 1 MiB хүртэл
const TABS = ["awards", "offers", "photos", "hero", "profile", "pdf"];

const AUTH_ERRORS = {
  "auth/too-many-requests": "Олон удаа буруу оруулсан байна. Хэсэг хүлээгээд дахин оролдоно уу.",
  "auth/network-request-failed": "Интернэт холболтоо шалгаад дахин оролдоно уу.",
  "auth/invalid-email": "И-мэйл хаягаа шалгана уу.",
};
const saveError = (err) =>
  err.code === "permission-denied"
    ? "Хадгалах эрх алга. Дахин нэвтэрч үзнэ үү."
    : `Хадгалж чадсангүй: ${err.message}`;

export default function Admin({ data, reload }) {
  const [user, setUser] = useState(undefined);

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    document.title = "Удирдлага, О.Чингүүн";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  if (user === undefined) return <div className="adm"><p className="wait" role="status">Шалгаж байна</p></div>;
  return user ? <Panel data={data} reload={reload} /> : <Login />;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (job, done) => {
    setBusy(true);
    setNote("");
    try {
      await job();
      if (done) setNote(done);
    } catch (err) {
      setNote(AUTH_ERRORS[err.code] || "И-мэйл эсвэл нууц үг буруу байна.");
    } finally {
      setBusy(false);
    }
  };

  const forgot = () => {
    if (!email.trim()) return setNote("Эхлээд и-мэйлээ бичнэ үү.");
    run(
      () => sendPasswordResetEmail(auth, email.trim()),
      "Энэ и-мэйл бүртгэлтэй бол нууц үг сэргээх линк очно."
    );
  };

  return (
    <div className="adm">
      <div id="login">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => signInWithEmailAndPassword(auth, email.trim(), password));
          }}
        >
          <h1>О.Чингүүн</h1>
          <p>Сайтын удирдлагад нэвтрэх</p>
          <label>И-мэйл<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Нууц үг<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <button className="btn primary" disabled={busy}>Нэвтрэх</button>
          <button type="button" className="link" disabled={busy} onClick={forgot}>Нууц үгээ мартсан</button>
          <p className="hint" role="status">{note}</p>
        </form>
      </div>
    </div>
  );
}

function Panel({ data, reload }) {
  const { achievements, hero, profile, gallery, loaded } = data;
  const { hash } = useLocation();
  const tab = TABS.includes(hash.slice(1)) ? hash.slice(1) : "awards";
  const [inquiries, setInquiries] = useState(null);
  const [toast, setToast] = useState(null);
  const [dirty, setDirty] = useState({});

  const say = (text, undo) => setToast({ text, undo, id: Date.now() });
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? 9000 : 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    getDocs(collection(db, "inquiries"))
      .then((snap) =>
        setInquiries(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
        )
      )
      .catch((err) => {
        console.error("Саналууд уншихад алдаа:", err);
        setInquiries(false);
      });
  }, []);

  const anyDirty = Object.values(dirty).some(Boolean);
  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);
  const mark = (k) => (v) => setDirty((d) => (d[k] === v ? d : { ...d, [k]: v }));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tab]);

  const saveSetting = async (name, value, done) => {
    try {
      await setDoc(doc(db, "site_settings", name), value, { merge: true });
      await reload(name);
      say(done);
      return true;
    } catch (err) {
      say(saveError(err));
      return false;
    }
  };

  const fresh = (inquiries || []).filter((x) => x.status !== "Хариулсан").length;
  const nav = [
    ["awards", "Амжилтууд", loaded && achievements.length],
    ["offers", "Саналууд", inquiries && (fresh ? `${fresh} шинэ` : inquiries.length), fresh > 0],
    ["photos", "Зургийн цомог", loaded && `${gallery.length}/12`],
    ["hero", "Нүүр хэсэг"],
    ["profile", "Хувийн хэрэг"],
    ["pdf", "PDF тодорхойлолт"],
  ];
  // Бөглөж байсан маягт хэсэг солиход алга болохгүйн тулд бүгдийг нь нээлттэй байлгаад нууна.
  const pane = (id, node) => <section id={`tab-${id}`} hidden={tab !== id}>{node}</section>;

  return (
    <>
      <div className="print-only-doc"><PdfDocument profile={profile} hero={hero} achievements={achievements} /></div>
      <div className={`adm no-print ${dirty[tab] ? "has-save" : ""}`}>
        <div id="app">
          <aside>
            <Link className="logo" to="#awards">О.Чингүүн</Link>
            <nav aria-label="Удирдлагын цэс">
              {nav.map(([id, label, n, isNew]) => (
                <Link key={id} to={`#${id}`} aria-current={tab === id ? "page" : undefined}>
                  {label} {n !== undefined && n !== false && n !== null && <span className={isNew ? "new" : ""}>{n}</span>}
                </Link>
              ))}
            </nav>
            <div className="aside-end">
              <Link to="/preview">Сайтыг үзэх</Link>
              <button type="button" onClick={() => signOut(auth)}>Гарах</button>
            </div>
          </aside>

          <main>
            {pane("awards", <Awards list={achievements} loaded={loaded} reload={reload} say={say} />)}
            {pane("offers", <Offers list={inquiries} setList={setInquiries} say={say} />)}
            {pane("photos", <GalleryForm gallery={gallery} save={saveSetting} mark={mark("photos")} say={say} />)}
            {pane("hero", loaded && <HeroForm hero={hero} save={saveSetting} mark={mark("hero")} say={say} />)}
            {pane("profile", loaded && <ProfileForm profile={profile} save={saveSetting} mark={mark("profile")} />)}
            {pane("pdf", (
              <>
                <header><h1>PDF тодорхойлолт</h1><button className="btn primary" onClick={() => window.print()}>PDF болгож татах</button></header>
                <p className="lead">Нээгдэх цонхноос “Save as PDF” сонгоно. Мэдээлэл нь Хувийн хэрэг, Амжилтууд хэсгээс, цээж зураг нь Нүүр хэсгээс орж ирнэ.</p>
                <div className="paper"><PdfDocument profile={profile} hero={hero} achievements={achievements} /></div>
              </>
            ))}
          </main>
        </div>
        {toast && (
          <div id="toast" role="status" key={toast.id}>
            <span>{toast.text}</span>
            {toast.undo && <button type="button" onClick={() => { toast.undo(); setToast(null); }}>Буцаах</button>}
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- Зураг сонгогч ---------- */

function Picker({ images, onChange, max, options, say }) {
  const [busy, setBusy] = useState(false);
  const latest = useRef(images);
  useEffect(() => {
    latest.current = images;
  }, [images]);

  const add = async (e) => {
    const input = e.target;
    const files = [...input.files];
    const fit = files.slice(0, max - images.length);
    if (files.length > fit.length) say(`Хамгийн ихдээ ${max} зураг орно.`);
    setBusy(true);
    try {
      const out = [];
      for (const f of fit) out.push(await compressImageToBase64(f, options));
      onChange([...latest.current, ...out].slice(0, max));
    } catch (err) {
      say(err.message);
    } finally {
      setBusy(false);
      input.value = "";
    }
  };
  const swap = (i) => {
    const next = [...images];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    onChange(next);
  };

  return (
    <div className="picker">
      {images.map((src, i) => (
        <div className="pic" key={i}>
          <img src={src} alt={`Зураг ${i + 1}`} />
          <div>
            {max > 1 && <button type="button" disabled={i === 0} aria-label={`Зураг ${i + 1}-ийг урагшлуулах`} onClick={() => swap(i)}>Урагш</button>}
            <button type="button" aria-label={`Зураг ${i + 1}-ийг хасах`} onClick={() => onChange(images.filter((_, x) => x !== i))}>Хасах</button>
          </div>
        </div>
      ))}
      {images.length < max && (
        <label className="addpic">
          {busy ? "Зураг боловсруулж байна" : "Зураг нэмэх"}
          {max > 1 && <span className="hint">{images.length}/{max}</span>}
          <input className="sr" type="file" accept="image/*" multiple={max > 1} disabled={busy} onChange={add} />
        </label>
      )}
    </div>
  );
}

/* ---------- Амжилтууд ---------- */

function Awards({ list, loaded, reload, say }) {
  const [q, setQ] = useState("");
  const [year, setYear] = useState("");
  const [miss, setMiss] = useState("");
  const [editing, setEditing] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const years = [...new Set(list.map((a) => Number(a.year)))].sort((a, b) => b - a);
  const isSeed = list.some((a) => a.id.startsWith("init-"));

  const needle = q.trim().toLowerCase();
  const hit = list.filter(
    (a) =>
      (!year || String(a.year) === year) &&
      (miss !== "img" || !getImages(a).length) &&
      (miss !== "en" || !filled(a.titleEn)) &&
      (!needle || [a.title, a.titleEn, a.type, a.award, a.category, a.location, getScope(a)].join(" ").toLowerCase().includes(needle))
  );

  const seed = async () => {
    setSeeding(true);
    try {
      // Жагсаалт холболт тасарснаас болж гарсан байж болно: сан үнэхээр хоосон үед л хадгална.
      const existing = await getDocs(collection(db, "achievements"));
      if (!existing.empty) return say("Санд амжилт байна. Жагсаалтыг дахин ачааллаа.");
      for (const { id: _id, ...rest } of initialAchievements) {
        await addDoc(collection(db, "achievements"), {
          ...rest,
          eventType: "Тэмцээн / Уралдаан",
          scope: getScope(rest),
          location: "",
          images: rest.imageUrl ? [rest.imageUrl] : [],
          createdAt: serverTimestamp(),
        });
      }
      say("Анхны амжилтууд хадгалагдлаа");
    } catch (err) {
      say(saveError(err));
    } finally {
      await reload("achievements");
      setSeeding(false);
    }
  };

  const remove = async (item) => {
    const { id, ...rest } = item;
    try {
      await deleteDoc(doc(db, "achievements", id));
      setEditing(null);
      await reload("achievements");
      say("Амжилт устлаа", async () => {
        try {
          await setDoc(doc(db, "achievements", id), rest);
          await reload("achievements");
        } catch (err) {
          say(saveError(err));
        }
      });
    } catch (err) {
      say(saveError(err));
    }
  };

  return (
    <>
      <header>
        <h1>Амжилтууд</h1>
        <button className="btn primary" disabled={!loaded || isSeed} onClick={() => setEditing({})}>Амжилт нэмэх</button>
      </header>
      {isSeed && (
        <div className="seed">
          <p>Санд амжилт алга эсвэл холболт тасарсан тул анхны жагсаалтыг харуулж байна. Засахын өмнө санд хадгална уу.</p>
          <button className="btn" disabled={seeding} onClick={seed}>{seeding ? "Хадгалж байна" : "Анхны жагсаалтыг хадгалах"}</button>
        </div>
      )}
      <div className="tools">
        <input type="search" placeholder="Наадам, шагнал, төрлөөр хайх" aria-label="Амжилт хайх" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Он" value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Бүх он</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
        <select aria-label="Дутуу мэдээлэл" value={miss} onChange={(e) => setMiss(e.target.value)}>
          <option value="">Бүх бүртгэл</option>
          <option value="img">Зураггүй</option>
          <option value="en">Англи нэргүй</option>
        </select>
        <p role="status">{!loaded ? "Ачаалж байна" : hit.length === list.length ? `Нийт ${list.length}` : `${list.length}-аас ${hit.length}`}</p>
      </div>
      <table className="awards">
        <thead><tr><th>Огноо</th><th>Наадам, эвент</th><th>Үзүүлбэр</th><th>Шагнал</th><th>Зураг</th><th><span className="sr">Үйлдэл</span></th></tr></thead>
        <tbody>
          {hit.map((a) => {
            const imgs = getImages(a);
            return (
              <tr key={a.id}>
                <td>{showDate(a)}</td>
                <td><b>{a.title}</b><small>{getScope(a)}</small></td>
                <td>{filled(a.type)}</td>
                <td>{a.award}</td>
                <td>{imgs.length ? <span className="pics"><img src={imgs[0]} alt="" loading="lazy" />{imgs.length}</span> : <span className="none">Зураггүй</span>}</td>
                <td><button className="btn" disabled={isSeed} aria-label={`Засах: ${a.title}, ${filled(a.type) || a.award}`} onClick={() => setEditing(a)}>Засах</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {loaded && !hit.length && <p className="empty">Ийм амжилт олдсонгүй. Хайлт, шүүлтүүрээ өөрчилнө үү.</p>}
      {editing && (
        <Editor
          key={editing.id || "new"}
          item={editing}
          onClose={() => setEditing(null)}
          onRemove={() => remove(editing)}
          onSaved={async (text) => { setEditing(null); await reload("achievements"); say(text); }}
          say={say}
        />
      )}
    </>
  );
}

const REQUIRED = { title: "Наадмын нэрээ бичнэ үү", award: "Авсан шагналаа бичнэ үү", year: "2015–2040 хооронд он бичнэ үү" };

function Editor({ item, onClose, onSaved, onRemove, say }) {
  const isNew = !item.id;
  const [f, setF] = useState(() => ({
    title: item.title || "",
    titleEn: item.titleEn || "",
    award: item.award || "",
    awardEn: item.awardEn || "",
    type: filled(item.type),
    year: String(item.year || new Date().getFullYear()),
    eventDate: exactDate(item),
    scope: isNew ? "Улсын хэмжээнд" : getScope(item),
    category: item.category || "Үндэсний бүжиг",
    eventType: item.eventType || "Тэмцээн / Уралдаан",
    location: item.location || "",
    locationEn: item.locationEn || "",
    link: item.link || "",
    note: item.note || "",
    noteEn: item.noteEn || "",
    images: getImages(item),
    verified: isNew ? true : !!item.verified,
  }));
  const [touched, setTouched] = useState(false);
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  const dlg = useRef(null);

  useEffect(() => {
    if (!dlg.current.open) dlg.current.showModal();
  }, []);

  const put = (patch) => {
    setTouched(true);
    setF((s) => ({ ...s, ...patch }));
    setBad((b) => b.filter((k) => !(k in patch)));
  };
  const bind = (k) => ({ name: k, value: f[k], onChange: (e) => put({ [k]: e.target.value }) });
  const need = (k) => ({ ...bind(k), "aria-invalid": bad.includes(k) || undefined });
  const err = (k) => bad.includes(k) && <em>{REQUIRED[k]}</em>;
  const tryClose = () => {
    if (!touched || window.confirm("Хадгалаагүй өөрчлөлтөө орхих уу?")) onClose();
  };

  const save = async (e) => {
    e.preventDefault();
    const y = Number(f.year);
    const miss = Object.keys(REQUIRED).filter((k) => (k === "year" ? !(Number.isInteger(y) && y >= 2015 && y <= 2040) : !f[k].trim()));
    setBad(miss);
    if (miss.length) return e.currentTarget.elements[miss[0]].focus();
    setBusy(true);
    const payload = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));
    payload.year = y;
    payload.imageUrl = ""; // images-д байгаа; давхардуулбал баримт 1 MiB хэтэрнэ
    try {
      if (isNew) await addDoc(collection(db, "achievements"), { ...payload, createdAt: serverTimestamp() });
      else await updateDoc(doc(db, "achievements", item.id), payload);
      await onSaved(isNew ? "Амжилт нэмэгдлээ" : "Амжилт засагдлаа");
    } catch (e2) {
      say(saveError(e2));
      setBusy(false);
    }
  };

  return (
    <dialog
      id="editor"
      ref={dlg}
      aria-labelledby="ed-h"
      onCancel={(e) => { if (e.target === dlg.current) { e.preventDefault(); tryClose(); } }}
      onMouseDown={(e) => e.target === dlg.current && tryClose()}
    >
      <form id="ed" noValidate onSubmit={save}>
        <header>
          <h2 id="ed-h">{isNew ? "Амжилт нэмэх" : "Амжилт засах"}</h2>
          <button type="button" className="btn" onClick={tryClose}>Хаах</button>
        </header>
        <div className="ed-body">
          <label className={bad.includes("title") ? "bad" : ""}>Наадам, эвентийн нэр<input {...need("title")} />{err("title")}</label>
          <div className="two">
            <label className={bad.includes("award") ? "bad" : ""}>Авсан шагнал<input list="aw" {...need("award")} />{err("award")}</label>
            <label>Үзүүлбэр<input list="ds" placeholder="Гоцлол, хос, хамтлаг" {...bind("type")} /></label>
            <label className={bad.includes("year") ? "bad" : ""}>Он<input type="number" min="2015" max="2040" {...need("year")} />{err("year")}</label>
            <label>Яг өдөр, мэдэхгүй бол хоосон
              <input
                type="date"
                value={f.eventDate}
                onChange={(e) => put(e.target.value ? { eventDate: e.target.value, year: e.target.value.slice(0, 4) } : { eventDate: "" })}
              />
            </label>
            <label>Хамрах хүрээ<select {...bind("scope")}>{SCOPES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Чиглэл<select {...bind("category")}>{CATEGORIES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Төрөл<select {...bind("eventType")}>{EVENT_TYPES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Байршил<input {...bind("location")} /></label>
          </div>
          <div className="field">
            <span>Зураг, эхнийх нь нүүр зураг болно</span>
            <Picker images={f.images} max={5} say={say} onChange={(images) => put({ images })}
              options={{ maxWidth: 1200, maxHeight: 1200, quality: 0.76, maxBytes: 185000 }} />
          </div>
          <label>YouTube линк<input type="url" {...bind("link")} /></label>
          <label>Тайлбар, сайтад харагдана<textarea rows={2} {...bind("note")} /></label>
          <details>
            <summary>Англи орчуулга</summary>
            <label>Нэр<input lang="en" {...bind("titleEn")} /></label>
            <label>Шагнал<input lang="en" {...bind("awardEn")} /></label>
            <label>Байршил<input lang="en" {...bind("locationEn")} /></label>
            <label>Тайлбар<textarea lang="en" rows={2} {...bind("noteEn")} /></label>
          </details>
          <label className="check"><input type="checkbox" checked={f.verified} onChange={(e) => put({ verified: e.target.checked })} /> Баталгаажсан амжилт</label>
        </div>
        <footer>
          {!isNew && <button type="button" className="btn danger" disabled={busy} onClick={onRemove}>Устгах</button>}
          <button className="btn primary" disabled={busy}>{busy ? "Хадгалж байна" : "Хадгалах"}</button>
        </footer>
        <datalist id="aw">{["Гран-при", "Алтан цом", "Алтан медаль", "Мөнгөн медаль", "Хүрэл медаль"].map((x) => <option key={x} value={x} />)}</datalist>
        <datalist id="ds">{["Гоцлол", "Хос, Стандарт", "Хос, Латин Америк", "Цөөхүүл", "Хамтлаг"].map((x) => <option key={x} value={x} />)}</datalist>
      </form>
    </dialog>
  );
}

/* ---------- Саналууд ---------- */

function Offers({ list, setList, say }) {
  const toggle = async (o) => {
    const status = o.status === "Хариулсан" ? "Шинэ" : "Хариулсан";
    try {
      await updateDoc(doc(db, "inquiries", o.id), { status });
      setList((l) => l.map((x) => (x.id === o.id ? { ...x, status } : x)));
    } catch (err) {
      say(saveError(err));
    }
  };
  const reach = (c = "") => {
    if (/^\S+@\S+\.\S+$/.test(c.trim())) return `mailto:${c.trim()}`;
    const digits = c.replace(/[^\d+]/g, "");
    return digits.length >= 6 ? `tel:${digits}` : null;
  };

  return (
    <>
      <header><h1>Саналууд</h1></header>
      {list === null && <p role="status">Ачаалж байна</p>}
      {list === false && <p className="empty">Саналуудыг уншиж чадсангүй. Хуудсаа дахин ачаална уу.</p>}
      {list && !list.length && <p className="empty">Санал ирээгүй байна. Сайтын “Чингүүнийг урих” маягтаар ирсэн санал энд харагдана.</p>}
      {(list || []).map((o) => {
        const done = o.status === "Хариулсан";
        const when = o.createdAt?.seconds ? new Date(o.createdAt.seconds * 1000).toLocaleDateString("sv") : "";
        const href = reach(o.contact);
        return (
          <article className={`offer ${done ? "" : "is-new"}`} key={o.id}>
            <div>
              <h2>{[o.name, o.organization].filter(Boolean).join(", ")}</h2>
              <p>{[o.type, when].filter(Boolean).join(", ")}</p>
              <p className="msg">{o.message}</p>
            </div>
            <div className="acts">
              {href ? <a className="btn" href={href}>{o.contact}</a> : <span>{o.contact}</span>}
              <button className="btn" onClick={() => toggle(o)}>{done ? "Шинэ болгох" : "Хариулсан"}</button>
            </div>
          </article>
        );
      })}
    </>
  );
}

/* ---------- Тохиргооны маягтууд ---------- */

function useDraft(saved, mark) {
  const [f, setF] = useState(saved);
  useEffect(() => {
    setF(saved);
    mark(false);
    // Зөвхөн санд хадгалагдсан утга шинэчлэгдэхэд маягтыг сэргээнэ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved]);
  const put = (patch) => {
    setF((s) => ({ ...s, ...patch }));
    mark(true);
  };
  const bind = (k) => ({ value: f[k] || "", onChange: (e) => put({ [k]: e.target.value }) });
  return { f, put, bind };
}

function SaveBar({ busy }) {
  return <div className="save"><span>Хадгалаагүй өөрчлөлт байна</span><button className="btn primary" disabled={busy}>{busy ? "Хадгалж байна" : "Хадгалах"}</button></div>;
}

function SettingsForm({ onSave, children }) {
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="page-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSave();
        setBusy(false);
      }}
    >
      {children}
      <SaveBar busy={busy} />
    </form>
  );
}

function GalleryForm({ gallery, save, mark, say }) {
  const [images, setImages] = useState(gallery);
  useEffect(() => {
    setImages(gallery);
    mark(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gallery]);
  const onSave = () => {
    const size = images.reduce((n, s) => n + s.length, 0);
    if (size > DOC_LIMIT) return say("Зургуудын нийт хэмжээ хэтэрсэн. Хуучин том зургийг хасаад дахин нэмнэ үү.");
    return save("gallery", { images }, "Цомог хадгалагдлаа");
  };
  return (
    <>
      <header><h1>Зургийн цомог</h1></header>
      <p className="lead">Нүүр хуудасны “Тайзан дээр” хэсэгт энэ дарааллаар харагдана. 3-аас цөөн зурагтай бол амжилтуудын зураг харагдана.</p>
      <SettingsForm onSave={onSave}>
        <div className="wide">
          <Picker images={images} max={12} say={say} onChange={(x) => { setImages(x); mark(true); }}
            options={{ maxWidth: 1000, maxHeight: 1000, quality: 0.76, maxBytes: 80000 }} />
        </div>
      </SettingsForm>
    </>
  );
}

function HeroForm({ hero, save, mark, say }) {
  const { f, put, bind } = useDraft(hero, mark);
  const url = (f.bannerVideoUrl || "").trim();
  const id = youTubeId(url);
  return (
    <>
      <header><h1>Нүүр хэсэг</h1></header>
      <SettingsForm
        onSave={() => {
          if (url && !id) return say("YouTube линкээ шалгана уу.");
          return save("hero", f, "Нүүр хэсэг хадгалагдлаа");
        }}
      >
        <fieldset>
          <legend>Нэр ба танилцуулга</legend>
          <div className="two">
            <label>Эцгийн нэр<input {...bind("title")} /></label>
            <label>Нэр<input required {...bind("highlight")} /></label>
            <label>Нэр, англи<input lang="en" {...bind("titleEn")} /></label>
            <label>Овог, англи<input lang="en" {...bind("highlightEn")} /></label>
          </div>
          <label>Танилцуулга<textarea rows={3} required {...bind("subtitle")} /></label>
          <label>Танилцуулга, англи<textarea rows={3} lang="en" {...bind("subtitleEn")} /></label>
        </fieldset>
        <fieldset>
          <legend>Тайзны зураг ба бичлэг</legend>
          <p className="hint">Хэвтээ зураг тохиромжтой. Зураг оруулаагүй бол “Хүн домог” наадмын зураг харагдана.</p>
          <Picker images={f.stageImage ? [f.stageImage] : []} max={1} say={say} onChange={(x) => put({ stageImage: x[0] || "" })}
            options={{ maxWidth: 1800, maxHeight: 1200, quality: 0.8, maxBytes: 450000 }} />
          <label>Дэвсгэр бичлэгийн YouTube линк<input type="url" placeholder="https://www.youtube.com/watch?v=..." aria-describedby="yt-note" {...bind("bannerVideoUrl")} /></label>
          <p className="hint" id="yt-note" role="status">
            {!url ? "Хоосон бол тайзны зураг харагдана." : id ? "Бичлэг танигдлаа. Сайтад зургийн оронд тоглоно." : "Энэ линкээс бичлэг танигдсангүй. YouTube-ийн Share товчноос хуулна уу."}
          </p>
        </fieldset>
        <fieldset>
          <legend>PDF-ийн цээж зураг</legend>
          <Picker images={f.heroImage ? [f.heroImage] : []} max={1} say={say} onChange={(x) => put({ heroImage: x[0] || "" })}
            options={{ maxWidth: 1100, maxHeight: 1300, quality: 0.8, maxBytes: 350000 }} />
        </fieldset>
      </SettingsForm>
    </>
  );
}

function ProfileForm({ profile, save, mark }) {
  const { f, bind } = useDraft(profile, mark);
  return (
    <>
      <header><h1>Хувийн хэрэг</h1></header>
      <SettingsForm onSave={() => save("profile", f, "Хувийн хэрэг хадгалагдлаа")}>
        <fieldset>
          <legend>Сайтад харагдана</legend>
          <div className="two">
            <label>Овог, нэр<input required {...bind("fullName")} /></label>
            <label>Овог, нэр, англи<input lang="en" {...bind("fullNameEn")} /></label>
            <label>Клуб, студи<input {...bind("agency")} /></label>
            <label>Клуб, студи, англи<input lang="en" {...bind("agencyEn")} /></label>
            <label>Нас<input inputMode="numeric" {...bind("age")} /></label>
          </div>
          <label>Намтар<textarea rows={4} {...bind("bio")} /></label>
          <label>Намтар, англи<textarea rows={4} lang="en" {...bind("bioEn")} /></label>
        </fieldset>
        <fieldset>
          <legend>Холбоо барих, сайтад харагдана</legend>
          <div className="two">
            <label>Эцэг эхийн утас<input type="tel" {...bind("parentPhone")} /></label>
            <label>И-мэйл<input type="email" {...bind("email")} /></label>
            <label>Facebook<input type="url" {...bind("facebookUrl")} /></label>
            <label>Instagram<input type="url" {...bind("instagramUrl")} /></label>
            <label>TikTok<input type="url" {...bind("tiktokUrl")} /></label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Зөвхөн PDF-д орно</legend>
          <p className="hint">Хүүхдийн сургууль, өөрийнх нь утас сайтын хуудсанд харагдахгүй.</p>
          <div className="two">
            <label>Сургууль<input {...bind("school")} /></label>
            <label>Анги<input {...bind("grade")} /></label>
            <label>Чингүүний утас<input type="tel" {...bind("phone")} /></label>
            <label>Хаана өгөх<input {...bind("documentOrg")} /></label>
          </div>
          <label>Баримтын гарчиг<input {...bind("documentTitle")} /></label>
        </fieldset>
      </SettingsForm>
    </>
  );
}
