import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn();
let enquiryDir: string;

beforeEach(async () => {
  // The route saves every enquiry; keep test records out of the real store under ~/.local/share.
  enquiryDir = await mkdtemp(join(tmpdir(), 'orchestra-enquiries-'));
  vi.stubEnv('ENQUIRY_DATA_DIR', enquiryDir);
  // Fresh module per test: the rate windows live in module state.
  vi.resetModules();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await rm(enquiryDir, { recursive: true, force: true });
});

async function callRoute(body: unknown, headers: Record<string, string> = {}) {
  const { POST } = await import('./route');
  const req = new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  return POST(req);
}

function relayed() {
  const [, init] = fetchMock.mock.calls[0]! as [string, RequestInit];
  return JSON.parse(String(init.body)) as { name: string; email: string; message: string; source: string };
}

describe('POST /api/contact', () => {
  it('accepts the site on its outreach host and refuses other origins', async () => {
    const body = { name: 'Ada', email: 'ada@analytical.engines', message: 'A reasonable length message about agents.' };
    expect((await callRoute(body, { origin: 'https://hyperdrift.eu' })).status).toBe(200);
    expect((await callRoute(body, { origin: 'https://hyperdrift.eu.example' })).status).toBe(403);
  });
  it('relays a valid submission, folding situation and company into the message', async () => {
    const res = await callRoute({
      name: 'Ada',
      email: 'ada@analytical.engines',
      company: 'Analytical Engines',
      situation: 'Automating a workflow',
      message: 'A reasonable length message about agents.',
    });
    expect(res.status).toBe(200);
    const { id } = await res.json();
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(relayed()).toEqual({
      name: 'Ada',
      email: 'ada@analytical.engines',
      message: `Enquiry ID: ${id}\nWhere you are: Automating a workflow\nCompany: Analytical Engines\n\nA reasonable length message about agents.`,
      source: 'hyperdrift',
    });
    const [file] = await readdir(enquiryDir);
    expect(JSON.parse(await readFile(join(enquiryDir, file!), 'utf8'))).toMatchObject({ id, email: 'ada@analytical.engines', delivery: 'sent' });
  });

  it('relays a quote request that carries no message', async () => {
    const res = await callRoute({ name: 'Ada', email: 'ada@analytical.engines', situation: 'Continued use of Traction', traction_board: 'analytical' });
    expect(res.status).toBe(200);
    const { id } = await res.json();
    expect(relayed().message).toBe(`Enquiry ID: ${id}\nWhere you are: Continued use of Traction\nTraction board (visitor supplied): analytical`);
  });

  it('joins a received enquiry to its stored ID and source without leaking the browser session', async () => {
    const session = crypto.randomUUID();
    const res = await callRoute({ name: 'Ada', email: 'ada@analytical.engines', message: 'A reasonable length message.', session, campaign: { utm_source: 'editorial', utm_campaign: 'integration', validation_run: 'preview-check' } });
    const { id } = await res.json();
    expect(relayed().message).toBe(`Enquiry ID: ${id}\nutm_source: editorial\nutm_campaign: integration\nvalidation_run: preview-check\n\nA reasonable length message.`);
    expect(relayed().message).not.toContain(session);
    const saved = JSON.parse(await readFile(join(enquiryDir, `${id}.json`), 'utf8'));
    expect(saved).toMatchObject({ id, qualification: 'unreviewed', campaign: { utm_source: 'editorial', utm_campaign: 'integration', validation_run: 'preview-check' } });
  });

  it('keeps HD acquisition and public source context in the saved record and relay', async () => {
    const handoff = { source_site: 'hyperdrift', source_path: '/blog/the-agent-is-the-session', referring_domain: 'www.google.com' };
    const campaign = { utm_source: 'google', utm_campaign: 'original' };
    const res = await callRoute({ name: 'Preview', email: 'founder@analytical.engines', message: 'A scoped integration enquiry.', handoff, campaign });
    expect(res.status).toBe(200);
    const { id } = await res.json();
    expect(relayed().message).toContain('From Hyperdrift: https://hyperdrift.io/blog/the-agent-is-the-session');
    expect(relayed().message).toContain('Original referring domain: www.google.com');
    expect(relayed().message).toContain('utm_source: google');
    expect(JSON.parse(await readFile(join(enquiryDir, `${id}.json`), 'utf8'))).toMatchObject({ id, handoff, campaign, delivery: 'sent' });
  });

  it('retains editable board context without treating it as membership or payment', async () => {
    const res = await callRoute({ name: 'Preview', email: 'founder@analytical.engines', message: 'Discuss continued use of my board.', traction_board: 'yourapp', situation: 'Continued use of Traction' });
    expect(res.status).toBe(200);
    const { id } = await res.json();
    expect(relayed().message).toContain('Traction board (visitor supplied): yourapp');
    expect(JSON.parse(await readFile(join(enquiryDir, `${id}.json`), 'utf8'))).toMatchObject({ id, traction_board: 'yourapp', delivery: 'sent' });
    fetchMock.mockClear();
    const bad = await callRoute({ name: 'Preview', email: 'founder@analytical.engines', message: 'Discuss continued use of my board.', traction_board: '../another/board' });
    expect(bad.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 400 for an invalid submission without calling the relay', async () => {
    const res = await callRoute({ name: '', email: 'nope', message: 'x' });
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('accepts HD series enquiries without inventing a saved name and retains the product link', async () => {
    const handoff = { source_site: 'hyperdrift', source_path: '/blog/series/stillness', source_project: 'stillness' };
    const product_url = 'https://example.com/product';
    const res = await callRoute({ email: 'founder@analytical.engines', message: 'A scoped integration enquiry.', handoff, product_url });
    expect(res.status).toBe(200);
    const { id } = await res.json();
    expect(relayed().name).toBe('Website enquiry');
    expect(relayed().message).toContain(`Product: ${product_url}`);
    expect(JSON.parse(await readFile(join(enquiryDir, `${id}.json`), 'utf8'))).toMatchObject({ id, name: '', handoff, product_url, delivery: 'sent' });
  });

  it('rejects non-web product links before saving or relaying the enquiry', async () => {
    const res = await callRoute({ email: 'founder@analytical.engines', message: 'A scoped integration enquiry.', product_url: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await readdir(enquiryDir)).toEqual([]);
  });

  it('answers an invalid submission without listing the fields', async () => {
    const res = await callRoute({ email: 'nope', message: 'x' });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid submission' });
  });

  it('returns 502 when the relay fails', async () => {
    fetchMock.mockResolvedValue(new Response('nope', { status: 500 }));
    const res = await callRoute({ name: 'Ada', email: 'ada@analytical.engines', message: 'A reasonable length message.' });
    expect(res.status).toBe(502);
  });
});

describe('POST /api/contact abuse guards', () => {
  const enquiry = { name: 'Ada', email: 'ada@analytical.engines', message: 'A reasonable length message.' };

  it('drops a filled honeypot with the normal answer, saving and relaying nothing', async () => {
    const res = await callRoute({ ...enquiry, website: 'https://spam.example' });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, id: expect.any(String) });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await readdir(enquiryDir)).toEqual([]);
  });

  it('drops reserved test domains on real delivery without saving, relaying or mailing', async () => {
    for (const email of ['alice@example.com', 'bob@mail.example.org', 'scan@security.test', 'x@host.invalid', 'y@app.localhost']) {
      vi.resetModules();
      const res = await callRoute({ ...enquiry, email });
      expect(res.status, email).toBe(200);
      expect((await res.json()).ok).toBe(true);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await readdir(enquiryDir)).toEqual([]);
  });

  it('keeps reserved domains working in preview delivery', async () => {
    vi.stubEnv('CONTACT_DELIVERY', 'preview');
    const res = await callRoute({ ...enquiry, email: 'alice@example.com' });
    expect(await res.json()).toMatchObject({ ok: true, preview: true });
    expect(await readdir(enquiryDir)).toHaveLength(1);
  });

  it('limits each connection to five posts in ten minutes, whatever it claims as its first hop', async () => {
    for (let i = 0; i < 5; i++) expect((await callRoute({}, { 'x-forwarded-for': `203.0.113.${i}, 198.51.100.7` })).status).toBe(400);
    const limited = await callRoute(enquiry, { 'x-forwarded-for': '203.0.113.99, 198.51.100.7' });
    expect(limited.status).toBe(429);
    expect((await limited.json()).error).toEqual(expect.any(String));
    expect((await callRoute(enquiry, { 'x-forwarded-for': '198.51.100.8' })).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('stops real delivery at thirty enquiries an hour across connections', async () => {
    for (let i = 0; i < 30; i++) expect((await callRoute(enquiry, { 'x-forwarded-for': `198.51.100.${i}` })).status).toBe(200);
    expect((await callRoute(enquiry, { 'x-forwarded-for': '198.51.100.200' })).status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(30);
  });

  it('sends the relay key only when CONTACT_RELAY_KEY is set', async () => {
    await callRoute(enquiry);
    expect((fetchMock.mock.calls[0]![1] as RequestInit).headers).not.toHaveProperty('x-contact-relay-key');
    vi.resetModules();
    vi.stubEnv('CONTACT_RELAY_KEY', 'shared-test-key');
    await callRoute(enquiry);
    expect((fetchMock.mock.calls[1]![1] as RequestInit).headers).toMatchObject({ 'x-contact-relay-key': 'shared-test-key' });
  });
});
