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
    profiles: ['series-a', 'series-b', 'series-c'],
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
    profiles: ['series-a', 'series-b', 'series-c'],
    openings: ['hinged', 'sliding', 'folding'],
    glass: ['single', 'double', 'tempered', 'reflective'],
    options: ['handle', 'lock', 'accessories', 'special-color', 'reinforcement'],
    limits: { minW: 50, maxW: 400, minH: 150, maxH: 320 },
  },
  {
    id: 'sliding', slug: 'sliding-windows', art: 'sliding',
    name: { ar: 'شباك سحب', en: 'Sliding Window' },
    short: { ar: 'سحب سلس يوفر مساحة', en: 'Smooth sliding that saves space' },
    desc: {
      ar: 'شبابيك سحب بحركة سلسة، مناسبة للمساحات الضيقة والإطلالات الواسعة.',
      en: 'Smooth sliding windows, ideal for tight spaces and wide views.',
    },
    availability: 'tbc',
    profiles: ['series-a', 'series-b', 'series-c'],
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
    profiles: ['series-a', 'series-b', 'series-c'],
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
    profiles: ['series-a', 'series-b'],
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
    profiles: ['series-a', 'series-b', 'series-c'],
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
    profiles: ['series-b', 'series-c'],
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
    profiles: ['series-a', 'series-b', 'series-c'],
    openings: [],
    glass: [],
    options: [],
    limits: { minW: 10, maxW: 3000, minH: 10, maxH: 1000 },
  },
];

export const PROFILES = [
  {
    id: 'series-a', availability: 'tbc', brand: null, image: null,
    name: { ar: 'نظام اقتصادي (مثال)', en: 'Economy system (example)' },
    desc: { ar: 'قطاع اقتصادي مناسب للاستخدام العادي.', en: 'Economical profile for everyday use.' },
  },
  {
    id: 'series-b', availability: 'tbc', brand: null, image: null,
    name: { ar: 'نظام متوسط (مثال)', en: 'Standard system (example)' },
    desc: { ar: 'قطاع بسُمك ومتانة أعلى وعزل أفضل.', en: 'Thicker, sturdier profile with better insulation.' },
  },
  {
    id: 'series-c', availability: 'tbc', brand: null, image: null,
    name: { ar: 'نظام بريميوم (مثال)', en: 'Premium system (example)' },
    desc: { ar: 'قطاع ثقيل لأعلى متانة وأفضل مظهر.', en: 'Heavy-duty profile for top durability and finish.' },
  },
];

export const OPENINGS = [
  { id: 'fixed', name: { ar: 'ثابت', en: 'Fixed' } },
  { id: 'sliding', name: { ar: 'سحب', en: 'Sliding' } },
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
export const OPENING_MAP = byId(OPENINGS);
export const GLASS_MAP = byId(GLASS);
export const OPTION_MAP = byId(OPTIONS);

const visible = (x) => x && x.availability !== 'unavailable';

export function profilesFor(productId) {
  const p = PRODUCT_MAP[productId];
  return p ? p.profiles.map((i) => PROFILE_MAP[i]).filter(visible) : [];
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

export const PRODUCT_SLUG_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p.id]));
