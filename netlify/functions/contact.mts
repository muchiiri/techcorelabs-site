/**
 * POST /api/contact: sends the project enquiry form as an email over SMTP.
 * GET  /api/contact: issues the signed form token the form must send back.
 *
 * Settings come from environment variables (see .env.example). On Netlify, set them
 * under Site configuration → Environment variables, with the "Functions" scope.
 * The logic and the anti-spam rules live in ../lib/contact.ts.
 */
import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
import nodemailer, { type Transporter } from 'nodemailer';
import content from '../../content/content.json';
import { handleContact } from '../lib/contact';

interface Settings {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
  secret: string;
  dailyLimit: number;
}

function readSettings(): Settings {
  const env = (name: string) => process.env[name]?.trim() ?? '';
  const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'MAIL_TO'];
  const missing = required.filter((n) => !env(n));
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  const port = Number(env('SMTP_PORT') || 587);
  const user = env('SMTP_USER');
  const pass = env('SMTP_PASS');
  return {
    host: env('SMTP_HOST'),
    port,
    secure: env('SMTP_SECURE') ? env('SMTP_SECURE').toLowerCase() === 'true' : port === 465,
    user,
    pass,
    from: env('MAIL_FROM'),
    to: env('MAIL_TO'),
    // Signs form tokens and salts IP hashes. Falls back to a value derived from the
    // SMTP credentials so the form works even if CONTACT_FORM_SECRET isn't set.
    secret:
      env('CONTACT_FORM_SECRET') ||
      createHash('sha256').update(`tcl-contact|${user}|${pass}`).digest('hex'),
    dailyLimit: Number(env('CONTACT_DAILY_LIMIT')) || 50,
  };
}

let transporter: Transporter | undefined;
function getTransporter(s: Settings): Transporter {
  transporter ??= nodemailer.createTransport({
    host: s.host,
    port: s.port,
    secure: s.secure,
    // On 587, refuse to send unless the server upgrades to TLS (STARTTLS).
    requireTLS: !s.secure,
    auth: { user: s.user, pass: s.pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return transporter;
}

export default async (req: Request, context: Context): Promise<Response> => {
  let settings: Settings;
  try {
    settings = readSettings();
  } catch (err) {
    console.error(`contact: ${(err as Error).message}`);
    return new Response(JSON.stringify({ ok: false, error: 'unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const store = getStore({ name: 'contact-form', consistency: 'strong' });

  return handleContact(req, {
    kv: {
      get: (key) => store.get(key, { type: 'json' }),
      set: async (key, value) => {
        await store.setJSON(key, value);
      },
    },
    send: async (mail) => {
      await getTransporter(settings).sendMail(mail);
    },
    ip: context.ip,
    now: Date.now,
    interests: content.site.enquiry.interests,
    mailFrom: settings.from,
    mailTo: settings.to,
    secret: settings.secret,
    dailyLimit: settings.dailyLimit,
    log: (message) => console.log(message),
  });
};

export const config: Config = {
  path: '/api/contact',
  method: ['GET', 'POST'],
};
