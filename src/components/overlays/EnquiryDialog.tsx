'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { contact, site } from '@/content';
import { cn } from '@/lib/cn';
import {
  ENQUIRY_ENDPOINT,
  ENQUIRY_LIMITS as L,
  HONEYPOT_FIELD,
  TOKEN_MIN_AGE,
  type EnquiryError,
} from '@/lib/enquiry';
import { CloseIcon } from '../icons';

/**
 * Project enquiry form. Posts JSON to the contact function (netlify/functions/contact.mts),
 * which emails it over SMTP. Opening the dialog fetches a signed form token; the server
 * also checks a honeypot field, rate limits and the content (see netlify/lib/contact.ts).
 */
type Status = 'idle' | 'sending' | 'sent' | 'error' | 'limited';

interface FormToken {
  value: string;
  at: number;
}

async function fetchToken(): Promise<FormToken | null> {
  try {
    const res = await fetch(ENQUIRY_ENDPOINT, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: unknown };
    return typeof data.token === 'string' ? { value: data.token, at: Date.now() } : null;
  } catch {
    return null;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function EnquiryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const token = useRef<Promise<FormToken | null> | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const e = site.enquiry;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      if (status !== 'sending') setStatus('idle');
      token.current ??= fetchToken();
      d.showModal();
      d.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  async function post(payload: Record<string, string>): Promise<{ ok: boolean; error?: EnquiryError }> {
    let t = await (token.current ??= fetchToken());
    if (!t) {
      token.current = fetchToken();
      t = await token.current;
    }
    if (!t) return { ok: false, error: 'unavailable' };
    // A token younger than the minimum age is refused, so wait out the remainder.
    const wait = TOKEN_MIN_AGE + 250 - (Date.now() - t.at);
    if (wait > 0) await sleep(wait);
    const res = await fetch(ENQUIRY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, token: t.value }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: EnquiryError };
    return { ok: res.ok && data.ok === true, error: data.error };
  }

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    if (!form.reportValidity()) return;
    setStatus('sending');
    const payload = Object.fromEntries(
      [...new FormData(form).entries()].map(([k, v]) => [k, typeof v === 'string' ? v : '']),
    );
    try {
      let result = await post(payload);
      if (!result.ok && result.error === 'token') {
        // Token expired or the server's secret changed: get a fresh one and retry once.
        token.current = fetchToken();
        result = await post(payload);
      }
      if (result.ok) {
        form.reset();
        token.current = null; // each enquiry uses a fresh token
        setStatus('sent');
      } else {
        setStatus(result.error === 'rate_limited' || result.error === 'busy' ? 'limited' : 'error');
      }
    } catch {
      setStatus('error');
    }
  }

  const field =
    'block w-full rounded-xl border border-ui-field bg-ui-surface px-3.5 text-[15px] text-ui-ink placeholder:text-ui-placeholder focus:border-ui-ink';
  const label = 'mb-1.5 block text-[13px] font-semibold';

  return (
    <dialog
      ref={ref}
      aria-labelledby="enquiry-title"
      onClose={onClose}
      data-lenis-prevent
      className="m-auto max-h-[calc(100dvh-32px)] w-[min(500px,calc(100vw-32px))] overflow-auto rounded-[18px] bg-ui-surface p-6 text-ui-ink shadow-float mob:p-5"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-lg text-ui-muted hover:text-ui-ink"
      >
        <CloseIcon />
      </button>
      <h2 id="enquiry-title" className="display m-0 mb-1.5 pr-10 text-[30px]">
        {e.title}
      </h2>

      {status === 'sent' ? (
        <div role="status" className="mt-4">
          <p className="m-0 text-[15px] leading-normal">{e.success}</p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-ui-primary font-semibold text-ui-on-primary"
          >
            Close
          </button>
        </div>
      ) : (
        <>
          <p className="m-0 mb-5 text-[15px] leading-normal text-ui-muted">{e.line}</p>
          <form method="POST" action={ENQUIRY_ENDPOINT} onSubmit={submit} className="flex flex-col gap-4">
            {/* Honeypot: off-screen rather than display:none, since some bots skip hidden fields. */}
            <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
              <label>
                Leave this field empty
                <input name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-4 mob:grid-cols-1">
              <div>
                <label htmlFor="enq-name" className={label}>
                  {e.fields.name}
                </label>
                <input
                  id="enq-name"
                  name="name"
                  required
                  maxLength={L.name}
                  autoComplete="name"
                  className={cn(field, 'h-11')}
                />
              </div>
              <div>
                <label htmlFor="enq-email" className={label}>
                  {e.fields.email}
                </label>
                <input
                  id="enq-email"
                  name="email"
                  type="email"
                  required
                  maxLength={L.email}
                  autoComplete="email"
                  className={cn(field, 'h-11')}
                />
              </div>
            </div>
            <div>
              <label htmlFor="enq-company" className={label}>
                {e.fields.company}
              </label>
              <input
                id="enq-company"
                name="company"
                maxLength={L.company}
                autoComplete="organization"
                className={cn(field, 'h-11')}
              />
            </div>
            <div>
              <label htmlFor="enq-interest" className={label}>
                {e.fields.interest}
              </label>
              <select id="enq-interest" name="interest" className={cn(field, 'h-11')} defaultValue={e.interests[0]}>
                {e.interests.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="enq-message" className={label}>
                {e.fields.message}
              </label>
              <textarea
                id="enq-message"
                name="message"
                required
                minLength={L.messageMin}
                maxLength={L.message}
                rows={4}
                className={cn(field, 'resize-y py-2.5')}
              />
            </div>

            {(status === 'error' || status === 'limited') && (
              <p role="alert" className="m-0 rounded-xl bg-ui-danger-bg px-3.5 py-3 text-sm leading-normal text-ui-danger-ink">
                {status === 'limited' ? e.limited : e.error}{' '}
                <a className="font-semibold underline" href={`mailto:${contact.email}?subject=New%20project`}>
                  {contact.email}
                </a>
                .
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="flex h-12 items-center justify-center rounded-full bg-ui-primary text-[15px] font-semibold text-ui-on-primary hover:bg-ui-primary-hover disabled:opacity-60"
            >
              {status === 'sending' ? e.sending : e.submit}
            </button>
            <p className="m-0 text-center text-[13px] text-ui-muted">
              {e.alternative}{' '}
              <a className="font-semibold text-ui-ink underline-offset-2 hover:underline" href={`mailto:${contact.email}?subject=New%20project`}>
                {contact.email}
              </a>
            </p>
          </form>
        </>
      )}
    </dialog>
  );
}
