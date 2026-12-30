export const IS_ADMIN = (import.meta.env.VITE_APP_MODE || "public") === "admin";
// Admin хувилбарт "/" нь удирдлага тул нийтийн нүүр хуудас "/preview" дээр байна.
export const HOME = IS_ADMIN ? "/preview" : "/";

export const T = {
  mn: {
    skip: "Агуулга руу очих",
    brand: "О.Чингүүн",
    navAwards: "Амжилтууд",
    navPhotos: "Зураг",
    navContact: "Хамтрах",
    navAdmin: "Удирдлага",
    invite: "Тоглолтод урих",
    seeAwards: (n) => (n ? `${n} амжилтыг үзэх` : "Амжилтыг үзэх"),
    soundOn: "Дуу нээх",
    soundOff: "Дуу хаах",
    about: "Чингүүний тухай",
    age: (n) => `${n} настай`,
    factAll: "Амжилт",
    factIntl: "Олон улсын наадмаас",
    factGp: "Гран-при",
    onStage: "Тайзан дээр",
    highlights: "Онцлох амжилт",
    allAwards: (n) => `Бүх ${n} амжилт`,
    inviteTitle: "Чингүүнийг урих",
    inviteLead:
      "Эвент, тоглолт, брэндийн хамтын ажиллагаа, ТВ нэвтрүүлгийн урилгаа эцэг эхэд нь утсаар эсвэл энд бичиж үлдээгээрэй.",
    parentPhone: "Эцэг эхийн утас",
    email: "И-мэйл",
    social: "Сошиал",
    fName: "Таны нэр",
    fOrg: "Байгууллага, төсөл (заавал биш)",
    fContact: "Утас эсвэл и-мэйл",
    fType: "Хамтрах төрөл",
    fMsg: "Хэзээ, хаана, ямар арга хэмжээ вэ",
    fSend: "Санал илгээх",
    fSending: "Илгээж байна",
    sent: "Санал илгээгдлээ. Эцэг эх нь үзээд тантай холбогдоно.",
    sendFailed: "Санал илгээгдсэнгүй. Интернэтээ шалгаад дахин илгээнэ үү, эсвэл утсаар холбогдоорой.",
    search: "Хайх",
    year: "Он",
    scope: "Хамрах хүрээ",
    category: "Чиглэл",
    allYears: "Бүх он",
    all: "Бүгд",
    count: (n, g) => `${g} наадам, уралдаанаас ${n} амжилт`,
    none: "Ийм амжилт олдсонгүй.",
    clear: "Шүүлтүүрийг цэвэрлэх",
    photos: (n) => `${n} зураг`,
    viewPhotos: "Зураг үзэх",
    prev: "Өмнөх",
    next: "Дараах",
    close: "Хаах",
    back: "Бүх амжилт",
    notFound: "Энэ амжилт олдсонгүй. Устсан эсвэл линк нь буруу байна.",
    noPage: "Ийм хуудас алга.",
    loading: "Ачаалж байна",
    date: "Огноо",
    type: "Төрөл",
    discipline: "Үзүүлбэр",
    location: "Байршил",
    verified: "Баталгаажсан амжилт",
    watch: "Бичлэг үзэх",
    footer: "Очирпүрэвийн Чингүүн",
  },
  en: {
    skip: "Skip to content",
    brand: "Chinguun O.",
    navAwards: "Achievements",
    navPhotos: "Photos",
    navContact: "Contact",
    navAdmin: "Admin",
    invite: "Invite to perform",
    seeAwards: (n) => (n ? `See ${n} awards` : "See awards"),
    soundOn: "Sound on",
    soundOff: "Sound off",
    about: "About Chinguun",
    age: (n) => `${n} years old`,
    factAll: "Awards",
    factIntl: "From international events",
    factGp: "Grand Prix",
    onStage: "On stage",
    highlights: "Highlights",
    allAwards: (n) => `All ${n} awards`,
    inviteTitle: "Invite Chinguun",
    inviteLead:
      "For events, performances, brand work and TV, call Chinguun’s parents or send a request here.",
    parentPhone: "Parents’ phone",
    email: "Email",
    social: "Social",
    fName: "Your name",
    fOrg: "Organisation or project (optional)",
    fContact: "Phone or email",
    fType: "Type of work",
    fMsg: "When, where and what kind of event",
    fSend: "Send request",
    fSending: "Sending",
    sent: "Your request was sent. Chinguun’s parents will get back to you.",
    sendFailed: "Your request was not sent. Check your connection and try again, or call instead.",
    search: "Search",
    year: "Year",
    scope: "Level",
    category: "Category",
    allYears: "All years",
    all: "All",
    count: (n, g) => `${n} awards from ${g} events`,
    none: "No awards match.",
    clear: "Clear filters",
    photos: (n) => `${n} photos`,
    viewPhotos: "View photos",
    prev: "Previous",
    next: "Next",
    close: "Close",
    back: "All achievements",
    notFound: "This achievement was not found. It was removed or the link is wrong.",
    noPage: "This page does not exist.",
    loading: "Loading",
    date: "Date",
    type: "Type",
    discipline: "Performance",
    location: "Location",
    verified: "Verified achievement",
    watch: "Watch video",
    footer: "Chinguun Ochirpurev",
  },
};

// Өгөгдлийн санд монголоор хадгалагддаг тогтмол утгуудын англи нэр
const EN = {
  "Олон улсын": "International",
  "Улсын хэмжээнд": "National",
  "Нийслэлийн": "City",
  "Дүүргийн": "District",
  "Сургууль / Дотоод": "School",
  "Үндэсний бүжиг": "National dance",
  "Спорт бүжиг": "Dancesport",
  "Урлаг / Бүжиг": "Arts and dance",
  "Тайз / Амбассадор": "Stage and ambassador",
  "Боловсрол": "Academic",
  "Тэмцээн / Уралдаан": "Competition",
  "Эвент / Тоглолт": "Event or performance",
  "Нэвтрүүлэг / ТВ": "TV programme",
  "Брэнд амбассадор": "Brand ambassador",
  "Реклам / Зураг авалт": "Advertising or shoot",
  "Реклам / Брэнд амбассадор": "Advertising or brand ambassador",
  "Уран бүтээл / Клип": "Creative project or music video",
  "Үзэсгэлэн / Наадам": "Exhibition or festival",
  "Сургалт / Семинар": "Training or seminar",
  "Бусад": "Other",
  "Гоцлол": "Solo",
  "Соло": "Solo",
  "Junior гоцлол": "Junior solo",
  "Хос": "Couple",
  "Цөөхүүл": "Small group",
  "Хамтлаг": "Ensemble",
  "Бие биелгээ, синхрон": "Biyelgee, synchronised",
  "Стандарт, Латин Америк": "Standard, Latin",
  "Хос, Стандарт": "Couple, Standard",
  "Хос, Латин Америк": "Couple, Latin",
  "Preteen насны ангилал": "Preteen category",
  "Гран-при": "Grand Prix",
  "Алтан цом": "Gold cup",
  "Ялагчийн цом": "Winner’s cup",
  "Ялагчийн титэм, Алтан медаль": "Winner’s crown, gold medal",
  "Тэргүүн байр": "First place",
  "Алт": "Gold",
  "Алтан медаль": "Gold medal",
  "Мөнгөн медаль": "Silver medal",
  "Хүрэл медаль": "Bronze medal",
  "Стандарт-Алт, Латин Америк-Алт": "Standard gold, Latin gold",
  "Стандарт-Мөнгө, Латин Америк-Мөнгө": "Standard silver, Latin silver",
};

export const CATEGORIES = [
  "Үндэсний бүжиг",
  "Спорт бүжиг",
  "Олон улсын",
  "Урлаг / Бүжиг",
  "Тайз / Амбассадор",
  "Боловсрол",
];
export const EVENT_TYPES = [
  "Тэмцээн / Уралдаан",
  "Эвент / Тоглолт",
  "Нэвтрүүлэг / ТВ",
  "Брэнд амбассадор",
  "Реклам / Зураг авалт",
  "Үзэсгэлэн / Наадам",
  "Сургалт / Семинар",
  "Бусад",
];
export const SCOPES = [
  "Олон улсын",
  "Улсын хэмжээнд",
  "Нийслэлийн",
  "Дүүргийн",
  "Сургууль / Дотоод",
];
export const INQUIRY_TYPES = [
  "Эвент / Тоглолт",
  "Реклам / Брэнд амбассадор",
  "Нэвтрүүлэг / ТВ",
  "Уран бүтээл / Клип",
  "Бусад",
];

export const DEFAULT_HERO = {
  title: "Очирпүрэвийн",
  titleEn: "Chinguun",
  highlight: "Чингүүн",
  highlightEn: "Ochirpurev",
  subtitle:
    "Үндэсний бүжиг, бие биелгээ, спорт бүжгээр дотоод, гадаадын тайзнаа Монголоо төлөөлөн бүжиглэдэг 14 настай бүжигчин.",
  subtitleEn:
    "A 14-year-old Mongolian dancer performing national dance, biyelgee, and Standard and Latin dancesport on stages at home and abroad.",
  stageImage: "",
  heroImage: "",
  bannerVideoUrl: "",
};

export const DEFAULT_PROFILE = {
  fullName: "Очирпүрэв Чингүүн",
  fullNameEn: "Chinguun Ochirpurev",
  age: "14",
  school: "",
  schoolEn: "",
  grade: "",
  agency: "",
  agencyEn: "",
  phone: "",
  parentPhone: "",
  email: "",
  facebookUrl: "",
  tiktokUrl: "",
  instagramUrl: "",
  bio: "Үндэсний бүжиг, бие биелгээ, спорт бүжиг (Стандарт, Латин Америк) болон тайзны урлагаар тууштай хичээллэж, дотоод болон олон улсын уралдаан наадмуудад Монгол Улсаа төлөөлөн амжилттай оролцож буй сурагч.",
  bioEn:
    "Chinguun trains in national dance, biyelgee, dancesport and stage performance, and has represented Mongolia at competitions and festivals at home and abroad.",
  documentOrg: "МОНГОЛЫН СУРАГЧДЫН ХОЛБООНД",
  documentTitle: "СУРАГЧИЙН ХУВИЙН ХЭРЭГ, АМЖИЛТЫН ТОДОРХОЙЛОЛТ",
};

/** Санд хоосон хадгалагдсан англи талбар анхны англи утгыг дарж бичихгүй. */
export function withDefaults(defaults, data) {
  const out = { ...defaults, ...data };
  for (const k of Object.keys(defaults)) {
    if (k.endsWith("En") && !String(out[k] || "").trim()) out[k] = defaults[k];
  }
  return out;
}

export const filled = (v) => {
  const s = String(v ?? "").trim();
  return s === "—" || s === "-" ? "" : s;
};
export const pick = (lang, mn, en) => (lang === "en" && filled(en)) || filled(mn);
export const term = (lang, s) => (lang === "en" && EN[filled(s)]) || filled(s);
export const awardText = (lang, a) => (lang === "en" && filled(a.awardEn)) || term(lang, a.award);
export const getImages = (a) =>
  Array.isArray(a.images) && a.images.length ? a.images : a.imageUrl ? [a.imageUrl] : [];

/** Хуучин admin өдөр нь мэдэгдэхгүй амжилтад оны 1-р сарын 1-ийг тавьдаг байсан тул түүнийг зөвхөн он гэж үзнэ. */
export const exactDate = (a) =>
  a.eventDate && !a.eventDate.endsWith("-01-01") ? a.eventDate : "";
export const showDate = (a) => exactDate(a) || String(a.year || "");

export function getScope(item) {
  if (item.scope) return item.scope;
  const text = `${item.title || ""} ${item.category || ""}`.toLowerCase();
  const has = (...w) => w.some((x) => text.includes(x));
  if (has("олон улс", "оу-ын", "world", "kuace", "шанхай", "хөх хот", "бали")) return "Олон улсын";
  if (has("үндэсний", "mongolia")) return "Улсын хэмжээнд";
  if (has("уб хотын", "нийслэл")) return "Нийслэлийн";
  if (has("сбд", "схд", "дүүрэг")) return "Дүүргийн";
  return "Улсын хэмжээнд";
}

export function medal(award = "") {
  const s = award.toLowerCase();
  if (/алт|гран-при|тэргүүн|ялагч|цом/.test(s)) return "gold";
  if (/(^|-)мөнгө/.test(s.trim())) return "silver";
  if (/хүрэл/.test(s)) return "bronze";
  return "";
}

/** Нэг оны нэг наадмын амжилтуудыг нэгтгэнэ. */
export function groupEvents(list) {
  const map = new Map();
  for (const a of list) {
    const key = `${a.year}|${(a.title || "").trim().toLowerCase()}`;
    if (!map.has(key)) map.set(key, { key, year: Number(a.year), items: [] });
    map.get(key).items.push(a);
  }
  return [...map.values()];
}

/** Онцлох амжилт: Гран-при, дараа нь титэм, цом; ижил шагналтай нэг наадмын үзүүлбэрүүд нэг мөр. */
export function pickHighlights(list, max = 4) {
  const rank = (a) => {
    const s = (a.award || "").toLowerCase();
    const base = s.includes("гран-при") ? 0 : s.includes("титэм") || s.includes("алтан цом") ? 2 : s.includes("ялагч") ? 4 : 99;
    return base + (getScope(a) === "Олон улсын" ? 0 : 1);
  };
  const map = new Map();
  for (const a of list) {
    if (rank(a) >= 99) continue;
    const key = `${a.year}|${a.title}|${a.award}`;
    if (!map.has(key)) map.set(key, { ...a, rank: rank(a), types: [] });
    if (filled(a.type)) map.get(key).types.push(a.type);
  }
  return [...map.values()].sort((a, b) => a.rank - b.rank || b.year - a.year).slice(0, max);
}

export function youTubeId(url) {
  const m = String(url || "").match(
    /(?:youtu\.be\/|youtube\.com\/(?:shorts|embed|live)\/|[?&]v=)([\w-]{6,})/
  );
  return m ? m[1] : null;
}
