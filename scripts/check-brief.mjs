import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(join(root, file), 'utf8');
const page = await read('src/pages/Brief.tsx');
const app = await read('src/App.tsx');
const css = await read('src/styles/brief.css');
assert(app.includes('path="/ko/brief"') && app.includes('path="/en/brief"'));
assert(page.includes('getCampaignParams()') && page.includes('mainSitePath(lang,'));
assert(page.includes('resource_download_click') && page.includes('resource_consult_click'));
assert(!/<(?:input|form|textarea)\b/.test(page), 'Resource must remain ungated');
assert(!/fetch\(|localStorage|sessionStorage|\/api\//.test(page), 'No storage or API in resource');
assert(css.includes(':focus-visible') && css.includes('prefers-reduced-motion'));
const sitemap = await read('dist/sitemap.xml');
for (const lang of ['ko', 'en']) {
  const html = await read(`dist/${lang}/brief/index.html`);
  assert(html.includes(`<html lang="${lang}"`));
  assert(html.includes(`<link rel="canonical" href="https://bbbb.beauty/${lang}/brief/"`));
  for (const locale of ['ko', 'en']) assert(html.includes(`hreflang="${locale}" href="https://bbbb.beauty/${locale}/brief/"`));
  assert.equal((html.match(/class="brief-topic"/g) || []).length, 6);
  assert(html.includes(`/resources/medical-visual-brief-${lang}.pdf`));
  assert(html.includes('download>') && !/<(?:input|form|textarea)\b/.test(html));
  assert(sitemap.includes(`https://bbbb.beauty/${lang}/brief/`));
  for (const llms of ['llms.txt', 'llms-full.txt']) assert((await read(`dist/${llms}`)).includes(`https://bbbb.beauty/${lang}/brief/`));
}
// Exercise the exact existing campaign helper in isolation with no browser/network.
const analytics = await read('src/analytics.ts');
const keys = analytics.match(/const CAMPAIGN_KEYS = (\[[^;]+\]) as const;/)?.[1];
const body = analytics.match(/export function getCampaignParams\(\): Record<string, string> \{([\s\S]*?)\n\}/)?.[1].replace(/const result: Record<string, string>/, 'const result');
assert(keys && body);
const campaign = new Function('window', `const CAMPAIGN_KEYS = ${keys}; ${body}`);
const kept = campaign({ location: { href: 'https://sales.bbbb.beauty/en/brief/?utm_source=partner&utm_medium=referral&utm_campaign=brief&utm_content=v1&email=person@example.com&token=secret&utm_term=no' } });
assert.deepEqual(kept, { utm_source: 'partner', utm_medium: 'referral', utm_campaign: 'brief', utm_content: 'v1' });
assert.deepEqual(campaign({ location: { href: 'https://bbbb.beauty/ko/brief/?utm_source=person%40example.com&utm_content=' + 'a'.repeat(81) } }), {});
console.log('PASS: bilingual routes, six full static topics, download links, canonical/hreflang, sitemap/llms, no form/API/storage, exact campaign allowlist, focus/reduced motion. PDF files and browser layout are parent QA.');
