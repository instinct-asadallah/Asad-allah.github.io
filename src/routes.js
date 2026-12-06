// Real URLs for the inner views. The slug is the public address, the id is the key in the case-file data.
export const caseSlugs = {
  governorate: "damascus-governorate-land-system",
  wafa: "wafa-telecom-ecare-kiosk",
  bayvero: "bayvero-car-repair-saas",
  "backup-pos": "backup-pos",
  vocabmaster: "vocabmaster",
  sheikh: "sheikh-al-jabal",
  clinics: "clinic-saas",
  "divpos-rescue": "divpos-rescue",
  marketing: "marketing",
  neonradar: "neonradar",
};

const slugToId = Object.fromEntries(Object.entries(caseSlugs).map(([id, slug]) => [slug, id]));
const BASE = import.meta.env?.BASE_URL || "/";

const stripBase = (pathname) => {
  let p = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, "");
  return p.replace(/\/+$/, "");
};

// "/work/clinic-saas/" -> { name: "cases", caseId: "clinics" }; "/" -> null
export const pathToView = (pathname) => {
  const [a, b] = stripBase(pathname).split("/");
  if (a === "work") return { name: "cases", caseId: b ? slugToId[b] || null : null };
  if (a === "services") return { name: "services", caseId: null };
  if (a === "about") return { name: "about", caseId: null };
  return null;
};

export const viewToPath = (view) => {
  if (!view) return BASE;
  if (view.name === "cases") return view.caseId && caseSlugs[view.caseId] ? `${BASE}work/${caseSlugs[view.caseId]}/` : `${BASE}work/`;
  if (view.name === "services") return `${BASE}services/`;
  if (view.name === "about") return `${BASE}about/`;
  return BASE;
};
