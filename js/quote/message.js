// Builds the structured Arabic WhatsApp / text message for a quotation request. Pure function.
import { PRODUCT_MAP, OPENING_MAP, GLASS_MAP, OPTION_MAP, profilesFor, profileLabel } from '../config/catalog.js';
import { SITE } from '../config/site.js';

const money = (n) => `${new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(n)} جنيه`;
const num = (n) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }).format(n);

export function buildMessage({ ref, customer, items, estimate }) {
  const lines = [];
  lines.push(`طلب عرض سعر من موقع ${SITE.brand.en} | ${SITE.brand.ar}`);
  lines.push(`رقم الطلب: ${ref}`);
  lines.push(`الاسم: ${customer.name}`);
  lines.push(`الموبايل: ${customer.mobile}`);
  if (customer.area) lines.push(`المنطقة: ${customer.area}`);
  lines.push('', 'الطلبات:');
  items.forEach((it, i) => {
    const p = PRODUCT_MAP[it.productId];
    const l = estimate.lines[i];
    lines.push(`${i + 1}) ${p.name.ar} — الكمية: ${it.qty} — العرض ${num(it.width)} × الارتفاع ${num(it.height)} سم`);
    const spec = [
      profilesFor(it.productId, it.openingId).length ? `القطاع: ${it.profileId ? profileLabel(it.profileId) : 'حسب توصية الورشة'}` : null,
      it.openingId && `فتح: ${OPENING_MAP[it.openingId]?.name.ar}`,
      it.glassId && GLASS_MAP[it.glassId]?.name.ar,
      ...Object.entries(it.options || {}).filter(([, v]) => v).map(([k, v]) => OPTION_MAP[k].name.ar + (v > 1 ? ` (${v})` : '')),
    ].filter(Boolean);
    if (spec.length) lines.push(`   المواصفات: ${spec.join('، ')}`);
    if (it.notes) lines.push(`   ملاحظات: ${it.notes}`);
    if (l?.status === 'priced') lines.push(`   تقدير: ${money(l.subtotal)}`);
  });
  lines.push('');
  if (estimate.status === 'priced') lines.push(`الإجمالي التقديري: ${money(estimate.total)}${estimate.isSample ? ' (بيانات أسعار تجريبية)' : ''}`);
  else lines.push('التسعير: يحتاج تسعير يدوي من الورشة');
  lines.push('السعر تقديري ومبدئي ويتأكد بعد المراجعة والمعاينة من فريق ROYAL.');
  return lines.join('\n');
}
