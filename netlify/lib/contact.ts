/**
 * Contact form handler, independent of Netlify so it can be tested with fakes.
 * netlify/functions/contact.mts wires it to Netlify Blobs and SMTP.
 *
 * Anti-spam layers, cheapest first:
 *  1. Same-origin, JSON-only, size-capped requests.
 *  2. Per-IP limits (3 per 10 minutes, 8 per day). IPs are stored only as salted hashes.
 *  3. A signed form token from GET /api/contact. It must be at least 3 seconds old
 *     (bots submit instantly) and at most 24 hours old, and it can't be forged.
 *  4. A hidden honeypot field: if filled, the request "succeeds" but nothing is sent.
 *  5. Strict validation: lengths, a real-looking email, a known interest, at most
 *     3 links, and no line breaks in header fields (stops header injection).
 *  6. A site-wide daily cap on emails sent, so even a distributed attack can't
 *     flood the inbox.
 * Mail always goes From/To the configured addresses. The visitor's address is
 * only used as Reply-To, so the form can't be used to send mail to other people.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { ENQUIRY_LIMITS as L, HONEYPOT_FIELD, TOKEN_MIN_AGE, type EnquiryError } from '../../src/lib/enquiry';

export interface KV {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
}

export interface OutgoingMail {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

export interface Deps {
  kv: KV;
  send(mail: OutgoingMail): Promise<void>;
  ip: string;
  now(): number;
  interests: readonly string[];
  mailFrom: string;
  mailTo: string;
  secret: string;
  dailyLimit: number;
  log?(message: string): void;
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
export const TOKEN_MAX_AGE = DAY;
const IP_BURST = { count: 3, window: 10 * MINUTE };
const IP_DAILY = 8;
const MAX_BODY_BYTES = 16 * 1024;

/* ------------------------------------------------------------------ tokens */

const sign = (secret: string, payload: string) =>
  createHmac('sha256', secret).update(payload).digest('base64url');

export function issueToken(secret: string, now: number): string {
  const payload = `${now}.${randomBytes(9).toString('base64url')}`;
  return `${payload}.${sign(secret, payload)}`;
}

export function checkToken(token: unknown, secret: string, now: number): 'ok' | 'too_fast' | 'token' {
  if (typeof token !== 'string' || token.length > 200) return 'token';
  const cut = token.lastIndexOf('.');
  if (cut < 0) return 'token';
  const payload = token.slice(0, cut);
  const given = Buffer.from(token.slice(cut + 1));
  const expected = Buffer.from(sign(secret, payload));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return 'token';
  const issued = Number(payload.split('.')[0]);
  if (!Number.isFinite(issued)) return 'token';
  const age = now - issued;
  if (age < TOKEN_MIN_AGE) return 'too_fast';
  if (age > TOKEN_MAX_AGE) return 'token';
  return 'ok';
}

/* -------------------------------------------------------------- validation */

export interface Enquiry {
  name: string;
  email: string;
  company: string;
  interest: string;
  message: string;
}

const HEADER_UNSAFE = /[\u0000-\u001f\u007f\u2028\u2029]/;
const URL_LIKE = /\b(?:https?:\/\/|www\.)\S/i;
const countLinks = (s: string) => (s.match(/\b(?:https?:\/\/|www\.)\S+/gi) ?? []).length;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export function validate(data: Record<string, unknown>, interests: readonly string[]): Enquiry | null {
  const name = text(data.name);
  const email = text(data.email);
  const company = text(data.company);
  const interest = text(data.interest);
  // Normalise line endings and remove control characters other than newlines and tabs.
  const message = text(data.message)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '');

  if (!name || name.length > L.name || HEADER_UNSAFE.test(name) || URL_LIKE.test(name)) return null;
  if (email.length > L.email || HEADER_UNSAFE.test(email) || !EMAIL.test(email)) return null;
  if (company.length > L.company || HEADER_UNSAFE.test(company) || company.includes('://')) return null;
  if (!interests.includes(interest)) return null;
  if (message.length < L.messageMin || message.length > L.message) return null;
  if (countLinks(message) > L.links) return null;

  return { name, email, company, interest, message };
}

export function compose(e: Enquiry, deps: Pick<Deps, 'mailFrom' | 'mailTo'>, siteHost: string): OutgoingMail {
  const subject = `Website enquiry: ${e.interest} from ${e.name}`.slice(0, 160);
  const lines = [
    'New project enquiry from the website.',
    '',
    `Name:     ${e.name}`,
    `Email:    ${e.email}`,
    `Company:  ${e.company || '(not given)'}`,
    `Interest: ${e.interest}`,
    '',
    'Message:',
    e.message,
    '',
    '--',
    `Sent from the contact form on ${siteHost}. Reply to this email to answer ${e.name}.`,
  ];
  return { from: deps.mailFrom, to: deps.mailTo, replyTo: e.email, subject, text: lines.join('\n') };
}

/* ----------------------------------------------------------------- handler */

const json = (status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

const fail = (status: number, error: EnquiryError, headers?: Record<string, string>) =>
  json(status, { ok: false, error }, headers);

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

async function readBody(req: Request): Promise<string | null> {
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return null;
  const buf = await req.arrayBuffer();
  if (buf.byteLength > MAX_BODY_BYTES) return null;
  return new TextDecoder().decode(buf);
}

export async function handleContact(req: Request, deps: Deps): Promise<Response> {
  const log = deps.log ?? (() => {});
  const now = deps.now();

  if (req.method === 'GET') {
    return json(200, { token: issueToken(deps.secret, now) });
  }
  if (req.method !== 'POST') return json(405, { ok: false }, { Allow: 'GET, POST' });
  if (!sameOrigin(req)) return fail(403, 'origin');
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return fail(415, 'invalid');

  const raw = await readBody(req);
  if (raw === null) return fail(413, 'invalid');
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fail(400, 'invalid');
    data = parsed as Record<string, unknown>;
  } catch {
    return fail(400, 'invalid');
  }

  try {
    // Per-IP limits. Every POST attempt counts, valid or not, so probing is throttled too.
    const ipKey = `ip/${createHash('sha256').update(`${deps.secret}|${deps.ip}`).digest('hex').slice(0, 32)}`;
    const rec = (await deps.kv.get(ipKey)) as { t?: unknown } | null;
    const hits = (Array.isArray(rec?.t) ? (rec.t as unknown[]) : [])
      .filter((t): t is number => typeof t === 'number' && now - t < DAY);
    const burst = hits.filter((t) => now - t < IP_BURST.window);
    if (burst.length >= IP_BURST.count || hits.length >= IP_DAILY) {
      const oldest = burst.length >= IP_BURST.count ? Math.min(...burst) + IP_BURST.window : Math.min(...hits) + DAY;
      log('contact: rate limited (ip)');
      return fail(429, 'rate_limited', { 'Retry-After': String(Math.max(60, Math.ceil((oldest - now) / 1000))) });
    }
    hits.push(now);
    await deps.kv.set(ipKey, { t: hits });

    const token = checkToken(data.token, deps.secret, now);
    if (token !== 'ok') {
      log(`contact: rejected (${token})`);
      return fail(400, token);
    }

    // Honeypot: pretend it worked so the bot learns nothing.
    if (text(data[HONEYPOT_FIELD])) {
      log('contact: honeypot triggered');
      return json(200, { ok: true });
    }

    const enquiry = validate(data, deps.interests);
    if (!enquiry) {
      log('contact: rejected (invalid)');
      return fail(400, 'invalid');
    }

    // Site-wide daily cap, counted before sending so failures can't be used to bypass it.
    const dayKey = `day/${new Date(now).toISOString().slice(0, 10)}`;
    const day = (await deps.kv.get(dayKey)) as { count?: unknown } | null;
    const count = typeof day?.count === 'number' ? day.count : 0;
    if (count >= deps.dailyLimit) {
      log('contact: daily cap reached');
      return fail(429, 'busy');
    }
    await deps.kv.set(dayKey, { count: count + 1 });

    try {
      await deps.send(compose(enquiry, deps, new URL(req.url).host));
    } catch (err) {
      log(`contact: SMTP send failed: ${err instanceof Error ? err.message : String(err)}`);
      return fail(502, 'send_failed');
    }
    log('contact: enquiry sent');
    return json(200, { ok: true });
  } catch (err) {
    // Storage unavailable: fail closed. The form then shows the email address instead.
    log(`contact: storage error: ${err instanceof Error ? err.message : String(err)}`);
    return fail(503, 'unavailable');
  }
}
