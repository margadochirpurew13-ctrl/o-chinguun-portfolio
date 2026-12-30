import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "./firebase";
import { initialAchievements } from "./data/initialAchievements";
import { DEFAULT_HERO, DEFAULT_PROFILE, HOME, IS_ADMIN, T, withDefaults } from "./content";
import { AchievementDetail, Achievements, Home, NotFound } from "./Site";

// Admin код, Firebase Auth нь нийтийн сайтын багцад орохгүй.
const Admin = IS_ADMIN ? lazy(() => import("./Admin")) : null;

async function readSetting(name, defaults) {
  try {
    const snap = await getDoc(doc(db, "site_settings", name));
    return snap.exists() ? withDefaults(defaults, snap.data()) : defaults;
  } catch (err) {
    console.error(`Firestore ${name} уншихад алдаа:`, err);
    return defaults;
  }
}

async function readAchievements() {
  try {
    const snap = await getDocs(query(collection(db, "achievements"), orderBy("year", "desc")));
    // Анхны жагсаалт зөвхөн сан бүр хоосон үед. Нийлүүлбэл устгасан, нэр зассан амжилт буцаж гарч ирнэ.
    if (snap.empty) return initialAchievements;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.error("Firestore achievements уншихад алдаа:", err);
    return initialAchievements;
  }
}

const byYear = (list) => [...list].sort((a, b) => Number(b.year || 0) - Number(a.year || 0));

/** Хуудас солигдоход дээш, #хэсэг рүү ороход тэр хэсэг рүү гүйлгэнэ. */
function Scroll({ loaded }) {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (IS_ADMIN && pathname === "/") return;
    const el = hash && document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView();
    else if (!hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, key]);
  useEffect(() => {
    // Өгөгдөл ачаалсны дараа хуудасны өндөр өөрчлөгддөг тул #хэсгийг дахин олно.
    if (loaded && window.location.hash && !(IS_ADMIN && window.location.pathname === "/")) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, [loaded]);
  return null;
}

function AppRoutes() {
  const [achievements, setAchievements] = useState([]);
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [gallery, setGallery] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [lang, setLangState] = useState(() => (localStorage.getItem("portfolio_lang") === "en" ? "en" : "mn"));

  const setLang = (l) => {
    setLangState(l);
    localStorage.setItem("portfolio_lang", l);
  };

  const reload = useCallback(async (what) => {
    const jobs = {
      achievements: async () => setAchievements(byYear(await readAchievements())),
      hero: async () => setHero(await readSetting("hero", DEFAULT_HERO)),
      profile: async () => setProfile(await readSetting("profile", DEFAULT_PROFILE)),
      gallery: async () => {
        const { images } = await readSetting("gallery", { images: [] });
        setGallery(Array.isArray(images) ? images : []);
      },
    };
    await Promise.all((what ? [what] : Object.keys(jobs)).map((k) => jobs[k]()));
  }, []);

  useEffect(() => {
    reload().finally(() => setLoaded(true));
  }, [reload]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const p = { data: { achievements, hero, profile, gallery, loaded }, lang, setLang };
  return (
    <>
      <Scroll loaded={loaded} />
      <Routes>
        {IS_ADMIN && (
          <Route
            path="/"
            element={<Suspense fallback={<p role="status">{T.mn.loading}</p>}><Admin data={p.data} reload={reload} /></Suspense>}
          />
        )}
        <Route path={HOME} element={<Home {...p} />} />
        <Route path="/achievements" element={<Achievements {...p} />} />
        <Route path="/achievements/:id" element={<AchievementDetail {...p} />} />
        <Route path="*" element={<NotFound lang={lang} setLang={setLang} />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
