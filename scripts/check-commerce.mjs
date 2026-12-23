import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import handler from '../api/brief.js';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { services, serviceProblemPaths } = await vite.ssrLoadModule('/src/data/services.ts');
const { projects, projectEvidence, brand } = await vite.ssrLoadModule('/src/data/brand.ts');
const { entitySummary } = await vite.ssrLoadModule('/src/structuredData.ts');
// Do not invoke config closeBundle here: it would overwrite the finished SEO pages.
await vite.watcher.close();
await vite.ws.close();
assert.equal(services.length, 5);
assert.equal(new Set(services.map(s => s.id)).size, 5);
assert.equal(serviceProblemPaths.length, 6);
assert.equal(projects.length, 8);
for (const project of projects) {
  const e = projectEvidence(project);
  for (const field of ['type','commission','scope','review','deliverables','claims']) {
    assert.ok(e[field].ko && e[field].en, project.slug + ':' + field);
  }
  assert.match(e.commission.en, /Not a client commission/);
  assert.match(e.claims.en, /No clinical efficacy claims/);
}
assert.equal(brand.full, 'bbbb MEDICAL VISUAL');
assert.equal(brand.description.en, 'Medical visualization studio translating pharma, biotech, and medical beauty technologies into clear, credible visual experiences.');
assert.ok(Array.isArray(entitySummary().sameAs));
assert.ok(!entitySummary().sameAs.some(url => url.includes('/in/')));
assert.ok(entitySummary().sameAs.includes('https://www.linkedin.com/company/bbbb-medical-visual/'));
assert.equal(brand.social.find(item => item.label === 'Company LinkedIn')?.href, 'https://www.linkedin.com/company/bbbb-medical-visual/');
assert.ok(brand.social.some(item => item.label === 'Founder LinkedIn' && item.href.includes('/in/')));
assert.deepEqual(entitySummary().description, brand.description);
assert.equal(entitySummary().services.length, 5);
const sitemap = await readFile('dist/sitemap.xml','utf8');
for (const lang of ['ko','en']) {
  for (const service of services) {
    const route = `/${lang}/services/${service.id}/`;
    const html = await readFile(`dist${route}index.html`,'utf8');
    assert.ok(html.includes(service.title[lang]));
    assert.ok(html.includes(service.review[lang]));
    assert.ok(html.includes(`service=${service.id}#contact`));
    assert.ok(sitemap.includes(route));
  }
  for (const project of projects) {
    const html = await readFile(`dist/${lang}/work/${project.slug}/index.html`,'utf8');
    assert.ok(html.indexOf('project-evidence') < html.indexOf('<figure'));
    assert.ok(html.includes(projectEvidence(project).claims[lang]));
  }
}
const backendResults=[];
const savedFetch = globalThis.fetch;
globalThis.fetch = async () => ({ ok: true });
delete process.env.TURNSTILE_SECRET_KEY;
let counter=0;
async function request(body, origin='https://bbbb.beauty') {
  const res={code:0, headers:{}, status(code){this.code=code;return this;},setHeader(k,v){this.headers[k]=v;return this;},end(raw){this.body=JSON.parse(raw);}};
  await handler({method:'POST',headers:{origin,'x-forwarded-for':`local-qa-${++counter}`},body},res);
  backendResults.push(res.code);
  return res;
}
const payload={lead_id:'local-qa',form_started_at:Date.now()-10000,organization:'LOCAL QA',name:'QA',email:'qa@example.invalid',product:'QA',deliverable:'MoA Film',message:'Local test only'};
assert.equal((await request({})).code,400);
delete process.env.BBBB_CRM_URL;delete process.env.BBBB_CRM_INGEST_TOKEN;
assert.equal((await request(payload)).code,503);
process.env.BBBB_CRM_URL='https://local-mock.invalid';process.env.BBBB_CRM_INGEST_TOKEN='local-test-not-a-credential';
const stored=await request(payload);assert.equal(stored.code,201);assert.equal(stored.body.status,'stored');assert.equal(stored.body.lead_id,payload.lead_id);
assert.equal((await request(payload,'https://outside.invalid')).code,403);
globalThis.fetch=async()=>({ok:false});assert.equal((await request(payload)).code,502);
globalThis.fetch=savedFetch;
console.log(JSON.stringify({services:5,problemPaths:6,projectEvidence:8,staticServicePages:10,staticProjectPages:16,backendMockStatuses:backendResults,networkRequests:0,status:'passed'},null,2));
