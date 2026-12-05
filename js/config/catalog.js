// Product configuration only. NO prices here (see pricing.js).
// Every entry is plain JSON-serialisable data so it can later come from an API / admin dashboard.
//
// availability: 'available' | 'tbc' (to be confirmed by ROYAL) | 'unavailable' (hidden)
// All entries are initial/configurable categories until the business confirms them.

export const PRODUCTS = [
  {
    id: 'window', slug: 'windows', art: 'window',
    name: { ar: 'شباك ألوميتال', en: 'Aluminum Window' },
    short: { ar: 'شبابيك بتصميمات عصرية وعزل ممتاز', en: 'Modern windows with great insulation' },
    desc: {
      ar: 'شبابيك ألوميتال بقطاعات وزجاج حسب احتياجك، بمقاسات مفصّلة على الطبيعة.',
      en: 'Aluminum windows with profiles and glass chosen to your needs, made to measure.',
    },
    availability: 'tbc',
    profiles: ['sliding', 'hinged', 'thermal'], // system families offered (see PROFILES)
    openings: ['fixed', 'sliding', 'hinged'],
    glass: ['single', 'double', 'tempered', 'reflective'],
    options: ['mosquito-net', 'handle', 'lock', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 30, maxW: 400, minH: 30, maxH: 300 },
  },
  {
    id: 'door', slug: 'doors', art: 'door',
    name: { ar: 'باب ألوميتال', en: 'Aluminum Door' },
    short: { ar: 'أبواب متينة للشرفات والمداخل والغرف', en: 'Sturdy doors for balconies, entrances and rooms' },
    desc: {
      ar: 'أبواب ألوميتال للبلكونات والمداخل والغرف بتشطيبات وأقفال متنوعة.',
      en: 'Aluminum doors for balconies, entrances and rooms with varied finishes and locks.',
    },
    availability: 'tbc',
    profiles: ['sliding', 'hinged', 'thermal'], // system families offered (see PROFILES)
    openings: ['hinged', 'sliding', 'folding'],
    glass: ['single', 'double', 'tempered', 'reflective'],
    options: ['handle', 'lock', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 50, maxW: 400, minH: 150, maxH: 320 },
  },
  {
    id: 'sliding', slug: 'sliding-windows', art: 'sliding',
    name: { ar: 'شباك جرار', en: 'Sliding Window' },
    short: { ar: 'سحب سلس يوفر مساحة', en: 'Smooth sliding that saves space' },
    desc: {
      ar: 'شبابيك جرار بحركة سلسة، مناسبة للمساحات الضيقة والإطلالات الواسعة.',
      en: 'Smooth sliding windows, ideal for tight spaces and wide views.',
    },
    availability: 'tbc',
    profiles: ['sliding', 'thermal'], // system families offered (see PROFILES)
    openings: ['sliding'],
    glass: ['single', 'double', 'tempered', 'reflective'],
    options: ['mosquito-net', 'handle', 'lock', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 60, maxW: 450, minH: 40, maxH: 250 },
  },
  {
    id: 'hinged', slug: 'hinged-windows', art: 'hinged',
    name: { ar: 'شباك مفصلي', en: 'Hinged Window' },
    short: { ar: 'فتح كامل وإحكام ممتاز', en: 'Full opening with a tight seal' },
    desc: {
      ar: 'شبابيك مفصلية بفتح كامل وإحكام عالي ضد الهواء والأتربة.',
      en: 'Hinged windows with full opening and a tight seal against air and dust.',
    },
    availability: 'tbc',
    profiles: ['hinged', 'thermal'], // system families offered (see PROFILES)
    openings: ['hinged', 'fixed'],
    glass: ['single', 'double', 'tempered', 'reflective'],
    options: ['mosquito-net', 'handle', 'lock', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 30, maxW: 200, minH: 30, maxH: 250 },
  },
  {
    id: 'kitchen', slug: 'kitchens', art: 'kitchen',
    name: { ar: 'مطبخ ألوميتال', en: 'Aluminum Kitchen' },
    short: { ar: 'مطابخ مقاومة للرطوبة والصدأ', en: 'Moisture- and rust-resistant kitchens' },
    desc: {
      ar: 'مطابخ ألوميتال مقاومة للرطوبة، بتقسيم داخلي حسب مساحة المطبخ. السعر بالمتر الطولي.',
      en: 'Moisture-resistant aluminum kitchens with interior layout fitted to your space. Priced per linear meter.',
    },
    availability: 'tbc',
    profiles: [], // system families offered (see PROFILES)
    openings: [],
    glass: [],
    options: ['handle', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 100, maxW: 1500, minH: 60, maxH: 300 },
    labels: { width: { ar: 'الطول الكلي (سم)', en: 'Total length (cm)' }, height: { ar: 'الارتفاع (سم)', en: 'Height (cm)' } },
  },
  {
    id: 'partition', slug: 'partitions', art: 'partition',
    name: { ar: 'قاطع ألوميتال', en: 'Aluminum Partition' },
    short: { ar: 'قواطع للمكاتب والمحلات والمنازل', en: 'Partitions for offices, shops and homes' },
    desc: {
      ar: 'قواطع ألوميتال وزجاج للمكاتب والمحلات والمساحات المفتوحة.',
      en: 'Aluminum and glass partitions for offices, shops and open spaces.',
    },
    availability: 'tbc',
    profiles: [], // system families offered (see PROFILES)
    openings: ['fixed', 'sliding', 'folding'],
    glass: ['single', 'double', 'tempered', 'reflective'],
    options: ['handle', 'lock', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 50, maxW: 1000, minH: 100, maxH: 400 },
  },
  {
    id: 'facade', slug: 'facades', art: 'facade',
    name: { ar: 'واجهة زجاج وألوميتال', en: 'Glass & Aluminum Facade' },
    short: { ar: 'واجهات زجاجية للمحلات والمباني', en: 'Glass facades for shops and buildings' },
    desc: {
      ar: 'واجهات زجاج وألوميتال للمحلات والمباني التجارية والإدارية.',
      en: 'Glass and aluminum facades for shops, commercial and office buildings.',
    },
    availability: 'tbc',
    profiles: [], // system families offered (see PROFILES)
    openings: ['fixed', 'hinged'],
    glass: ['double', 'tempered', 'reflective'],
    options: ['handle', 'lock', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 100, maxW: 2000, minH: 100, maxH: 800 },
  },
  {
    id: 'custom', slug: 'custom', art: 'custom',
    name: { ar: 'شغل ألوميتال مخصص', en: 'Custom Aluminum Work' },
    short: { ar: 'أي تصميم خاص حسب طلبك', en: 'Any special design to your request' },
    desc: {
      ar: 'شغل مخصص (سلالم، حواجز، برجولات، تصميمات خاصة). يتم التسعير يدويًا بعد مراجعة التفاصيل.',
      en: 'Custom work (railings, pergolas, special designs). Priced manually after reviewing the details.',
    },
    availability: 'tbc',
    manualOnly: true,
    profiles: [], // system families offered (see PROFILES)
    openings: [],
    glass: [],
    options: [],
    limits: { minW: 10, maxW: 3000, minH: 10, maxH: 1000 },
  },
];

// ---------------------------------------------------------------------------------------------------------
// Aluminum profile systems offered in the calculator. Names/families come from ROYAL's own list; NO technical data
// (dimensions, glass thickness, weight limits, ratings) is stored because none has been confirmed.
//   availability: 'available' (ROYAL confirmed it supplies it) | 'tbc' (shown with a "to be confirmed" badge) |
//                 'unavailable' (hidden). Switch entries here when ROYAL confirms what it actually stocks.
//   system: 'sliding' | 'hinged' | 'thermal' (thermal break).
//   desc (optional): add a short, verified description {ar,en} only when a datasheet supports it.
// Prices live in pricing.js: a system with no entry there is flagged "needs workshop confirmation" (manual quote).
// ---------------------------------------------------------------------------------------------------------
export const PROFILE_BRANDS = [
  { id: 'ps', name: { ar: 'PS – السلام', en: 'PS – Al Salam' } },
  { id: 'mac', name: { ar: 'الشريف علي حسن (MAC)', en: 'Al-Sherif Ali Hassan (MAC)' } },
  { id: 'alumil', name: { ar: 'ALUMIL', en: 'ALUMIL' } },
];

export const SYSTEM_TYPES = {
  sliding: { ar: 'جرار', en: 'Sliding' },
  hinged: { ar: 'مفصلي', en: 'Hinged' },
  thermal: { ar: 'كسر حراري', en: 'Thermal break' },
};

export const PROFILES = [
  { id: 'ps-6600', brandId: 'ps', system: 'sliding', availability: 'tbc', name: { ar: 'PS 6600', en: 'PS 6600' }, label: ' PS 6600' },
  { id: 'ps-9600', brandId: 'ps', system: 'sliding', availability: 'tbc', name: { ar: 'PS 9600', en: 'PS 9600' }, label: ' PS 9600' },
  { id: 'ps-9900', brandId: 'ps', system: 'sliding', availability: 'tbc', name: { ar: 'PS 9900', en: 'PS 9900' }, label: ' PS 9900' },
  { id: 'ps-4800', brandId: 'ps', system: 'hinged', availability: 'tbc', name: { ar: 'PS 4800', en: 'PS 4800' }, label: ' PS 4800' },
  { id: 'ps-5600', brandId: 'ps', system: 'hinged', availability: 'tbc', name: { ar: 'PS 5600', en: 'PS 5600' }, label: ' PS 5600' },
  { id: 'mac-tango-60', brandId: 'mac', system: 'sliding', availability: 'tbc', name: { ar: 'Tango 60', en: 'Tango 60' }, label: 'MAC Tango 60' },
  { id: 'mac-tempo-84', brandId: 'mac', system: 'sliding', availability: 'tbc', name: { ar: 'Tempo 84', en: 'Tempo 84' }, label: 'MAC Tempo 84' },
  { id: 'mac-jumbo-100', brandId: 'mac', system: 'sliding', availability: 'tbc', name: { ar: 'Jumbo 100', en: 'Jumbo 100' }, label: 'MAC Jumbo 100' },
  { id: 'mac-tendu-120', brandId: 'mac', system: 'sliding', availability: 'tbc', name: { ar: 'Tendu 120', en: 'Tendu 120' }, label: 'MAC Tendu 120' },
  { id: 'mac-sonata-45', brandId: 'mac', system: 'hinged', availability: 'tbc', name: { ar: 'Sonata 45', en: 'Sonata 45' }, label: 'MAC Sonata 45' },
  { id: 'mac-rock-60', brandId: 'mac', system: 'hinged', availability: 'tbc', name: { ar: 'Rock 60', en: 'Rock 60' }, label: 'MAC Rock 60' },
  { id: 'mac-samba-40', brandId: 'mac', system: 'hinged', availability: 'tbc', name: { ar: 'Samba 40', en: 'Samba 40' }, label: 'MAC Samba 40' },
  { id: 'alumil-m9200', brandId: 'alumil', system: 'sliding', availability: 'tbc', name: { ar: 'M9200', en: 'M9200' }, label: 'ALUMIL M9200' },
  { id: 'alumil-m12000', brandId: 'alumil', system: 'sliding', availability: 'tbc', name: { ar: 'M12000', en: 'M12000' }, label: 'ALUMIL M12000' },
  { id: 'alumil-m14600', brandId: 'alumil', system: 'sliding', availability: 'tbc', name: { ar: 'M14600', en: 'M14600' }, label: 'ALUMIL M14600' },
  { id: 'alumil-m940', brandId: 'alumil', system: 'hinged', availability: 'tbc', name: { ar: 'M940', en: 'M940' }, label: 'ALUMIL M940' },
  { id: 'alumil-m9400', brandId: 'alumil', system: 'hinged', availability: 'tbc', name: { ar: 'M9400', en: 'M9400' }, label: 'ALUMIL M9400' },
  { id: 'alumil-m15000', brandId: 'alumil', system: 'hinged', availability: 'tbc', name: { ar: 'M15000', en: 'M15000' }, label: 'ALUMIL M15000' },
  { id: 'alumil-m9650-alutherm', brandId: 'alumil', system: 'thermal', availability: 'tbc', name: { ar: 'M9650 Alutherm', en: 'M9650 Alutherm' }, label: 'ALUMIL M9650 Alutherm' },
].map((p) => ({ ...p, label: p.label.trim() }));

export const OPENINGS = [
  { id: 'fixed', name: { ar: 'ثابت', en: 'Fixed' } },
  { id: 'sliding', name: { ar: 'جرار', en: 'Sliding' } },
  { id: 'hinged', name: { ar: 'مفصلي (فتح)', en: 'Hinged' } },
  { id: 'folding', name: { ar: 'مطوي (أكورديون)', en: 'Folding' } },
];

export const GLASS = [
  { id: 'single', name: { ar: 'زجاج مفرد', en: 'Single glass' }, desc: { ar: 'زجاج شفاف عادي.', en: 'Standard clear glass.' } },
  { id: 'double', name: { ar: 'زجاج دبل', en: 'Double glass' }, desc: { ar: 'طبقتان بينهما فراغ لعزل أفضل للصوت والحرارة.', en: 'Two panes with a gap for better sound/heat insulation.' } },
  { id: 'tempered', name: { ar: 'زجاج سيكوريت', en: 'Tempered glass' }, desc: { ar: 'مقوّى لأمان ومتانة أعلى.', en: 'Toughened for extra safety and strength.' } },
  { id: 'reflective', name: { ar: 'زجاج عاكس', en: 'Reflective glass' }, desc: { ar: 'يقلل الإبهار ويزيد الخصوصية.', en: 'Reduces glare and adds privacy.' } },
];

// Optional extras. `scope`: how the option is chosen in the UI ('toggle' | 'qty').
// `products` (optional) further restricts where it can appear; `openings` restricts by opening system.
export const OPTIONS = [
  { id: 'mosquito-net', name: { ar: 'سلك ناموسية', en: 'Mosquito net' }, desc: { ar: 'سلك ناموسية متحرك أو ثابت.', en: 'Fixed or sliding insect screen.' }, input: 'toggle', openings: ['sliding', 'hinged'] },
  { id: 'handle', name: { ar: 'مقابض مميزة', en: 'Upgraded handles' }, desc: { ar: 'مقبض بتصميم مميز لكل ضلفة.', en: 'Upgraded handle per leaf.' }, input: 'qty' },
  { id: 'lock', name: { ar: 'قفل أمان إضافي', en: 'Extra security lock' }, desc: { ar: 'قفل إضافي لزيادة الأمان.', en: 'Additional lock for extra security.' }, input: 'qty' },
  { id: 'accessories', name: { ar: 'طقم إكسسوارات', en: 'Accessories set' }, desc: { ar: 'عجل وقفل ومسكات حسب النظام.', en: 'Rollers, lock and hardware per system.' }, input: 'toggle' },
  { id: 'special-color', name: { ar: 'لون خاص / خشبي', en: 'Special / wood-grain color' }, desc: { ar: 'ألوان خاصة بخلاف الأبيض والطبيعي.', en: 'Colors beyond standard white/natural.' }, input: 'toggle' },
  { id: 'reinforcement', name: { ar: 'تقوية إضافية', en: 'Extra reinforcement' }, desc: { ar: 'تقوية داخلية للمقاسات الكبيرة.', en: 'Internal reinforcement for large sizes.' }, input: 'toggle' },
];

const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
export const PRODUCT_MAP = byId(PRODUCTS);
export const PROFILE_MAP = byId(PROFILES);
export const BRAND_MAP = byId(PROFILE_BRANDS);
/** Short language-neutral label used in summaries, messages and payloads, e.g. "ALUMIL M9400". */
export const profileLabel = (id) => PROFILE_MAP[id]?.label || '';
export const OPENING_MAP = byId(OPENINGS);
export const GLASS_MAP = byId(GLASS);
export const OPTION_MAP = byId(OPTIONS);

const visible = (x) => x && x.availability !== 'unavailable';

/** Systems offered for a product, narrowed by the chosen opening (sliding -> sliding + thermal break; hinged -> hinged + thermal break). */
export function profilesFor(productId, openingId) {
  const p = PRODUCT_MAP[productId];
  if (!p) return [];
  let types = p.profiles;
  if (openingId === 'sliding') types = types.filter((x) => x === 'sliding' || x === 'thermal');
  else if (openingId === 'hinged') types = types.filter((x) => x === 'hinged' || x === 'thermal');
  return PROFILES.filter((x) => visible(x) && types.includes(x.system));
}
export function openingsFor(productId) {
  const p = PRODUCT_MAP[productId];
  return p ? p.openings.map((i) => OPENING_MAP[i]) : [];
}
export function glassFor(productId, openingId) {
  const p = PRODUCT_MAP[productId];
  if (!p) return [];
  // A fixed / sliding system may restrict glass here later; default: all product glass.
  void openingId;
  return p.glass.map((i) => GLASS_MAP[i]);
}
export function optionsFor(productId, openingId) {
  const p = PRODUCT_MAP[productId];
  if (!p) return [];
  return p.options
    .map((i) => OPTION_MAP[i])
    .filter((o) => !o.openings || !p.openings.length || (openingId && o.openings.includes(openingId)));
}

/** Main categories shown in the calculator. Sliding / hinged windows are not separate categories: they are opening systems
 *  inside "window" (legacy ids stay in PRODUCTS so old links and saved drafts keep working, see LEGACY_PRODUCTS). */
export const LEGACY_PRODUCTS = { sliding: { productId: 'window', openingId: 'sliding' }, hinged: { productId: 'window', openingId: 'hinged' } };
export const QUOTE_PRODUCTS = PRODUCTS.filter((p) => !LEGACY_PRODUCTS[p.id]);

export const PRODUCT_SLUG_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p.id]));
