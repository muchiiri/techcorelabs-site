// Typed access to content/content.json — the single source of page copy.
import raw from '@content/content.json';

type Named = { name: string; text: string };
type CardContent = { title: string; rows: string[] };

export type ChapterId =
  | 'overview'
  | 'who-we-are'
  | 'consulting'
  | 'digital-engineering'
  | 'data-intelligence'
  | 'ai-automation'
  | 'cloud-infrastructure'
  | 'approach'
  | 'industries'
  | 'values'
  | 'contact';

export type Chapter = {
  id: ChapterId;
  eyebrow: string;
  h1: string;
  lead?: string;
  ctas?: string[];
  chips?: string[];
  card?: CardContent;
  symbolMapping?: Record<string, string>;
  diagramNodes?: string[];
  note?: string;
  exampleChat?: string[];
  flow?: string[];
  rack?: string[];
  stages?: Named[];
  industries?: Named[];
  values?: Named[];
};

export type Content = Omit<typeof raw, 'chapters'> & { chapters: Chapter[] };

export const content = raw as Content;
export const site = content.site;
export const contact = content.contact;
export const chapters = content.chapters;

export const CHAPTER_IDS = chapters.map((c) => c.id);

/** "04 / Division 01 · Digital Engineering" → "Digital Engineering" */
export function chapterName(c: Chapter): string {
  const afterSlash = c.eyebrow.split('/').slice(1).join('/').trim();
  const parts = afterSlash.split('·');
  return parts[parts.length - 1].trim();
}

/** Two-digit chapter number, "04". */
export const chapterNumber = (i: number) => String(i + 1).padStart(2, '0');

export function chapterById<T extends ChapterId>(id: T): Chapter {
  const c = chapters.find((ch) => ch.id === id);
  if (!c) throw new Error(`Missing chapter "${id}" in content.json`);
  return c;
}

export const chapterIndex = (id: string) => CHAPTER_IDS.indexOf(id as ChapterId);

/** Phone number in tel: form (digits and leading +). */
export const phoneHref = `tel:${contact.phone.replace(/[^\d+]/g, '')}`;
