/**
 * Rules shared by the enquiry form (browser) and the contact function (server),
 * so the limits users see match the limits the server enforces.
 */
export const ENQUIRY_ENDPOINT = '/api/contact';

export const ENQUIRY_LIMITS = {
  name: 100,
  email: 254,
  company: 150,
  messageMin: 10,
  message: 5000,
  /** Most links allowed in a message: link-stuffing is the usual spam signature. */
  links: 3,
} as const;

/**
 * Name of the hidden honeypot field. Humans never see it; bots fill it in.
 * Deliberately not a name browsers autofill (like "website" or "url").
 */
export const HONEYPOT_FIELD = 'hp_reference';

/** A form token must be at least this old (ms) before it is accepted: bots submit instantly. */
export const TOKEN_MIN_AGE = 3_000;

export type EnquiryError =
  | 'rate_limited'
  | 'busy'
  | 'too_fast'
  | 'token'
  | 'invalid'
  | 'origin'
  | 'unavailable'
  | 'send_failed';
