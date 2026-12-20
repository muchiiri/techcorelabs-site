/**
 * In-page search over content.json. The site is one story, so every result is a
 * chapter to jump to; entries are fine-grained (a service, an industry, a value…)
 * so a query like "kubernetes" or "healthcare" finds the right chapter.
 */
import { chapterName, chapters, contact, site } from '@/content';

export type SearchEntry = {
  chapter: number;
  /** What matched: a chapter, service, industry, value… */
  title: string;
  /** Where it lives, shown under the title. */
  where: string;
  text: string;
  /** Ranking boost: chapter headings beat chips. */
  weight: number;
};

export type SearchResult = SearchEntry & { snippet: Array<{ text: string; hit: boolean }> };

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

let index: Array<SearchEntry & { hay: string; titleF: string }> | null = null;

function buildIndex() {
  const out: SearchEntry[] = [];
  chapters.forEach((c, i) => {
    const name = chapterName(c);
    const add = (title: string, text: string, weight = 1) => out.push({ chapter: i, title, where: name, text, weight });
    out.push({ chapter: i, title: name, where: `Chapter ${String(i + 1).padStart(2, '0')}`, text: [c.h1, c.lead].filter(Boolean).join(' '), weight: 4 });
    c.card && add(c.card.title, c.card.rows.join(' · '), 2);
    c.chips?.forEach((chip) => add(chip, c.h1));
    c.diagramNodes?.forEach((n) => add(n, c.h1));
    c.flow?.forEach((n) => add(n, c.h1));
    c.rack?.forEach((n) => add(n, c.h1));
    for (const list of [c.stages, c.industries, c.values]) list?.forEach((n) => add(n.name, n.text, 2));
    Object.values(c.symbolMapping ?? {}).forEach((v) => {
      const [title, text = ''] = v.split(' — ');
      add(title, text);
    });
    if (c.id === 'contact') {
      add(site.talk.emailLabel, contact.email, 2);
      add(site.talk.phoneLabel, contact.phone, 2);
      add(site.enquiry.title, site.enquiry.line, 2);
    }
  });
  return out.map((e) => ({ ...e, hay: fold(`${e.title} ${e.text} ${e.where}`), titleF: fold(e.title) }));
}

/** Text around the first hit, split into plain and highlighted runs. */
function snippet(text: string, words: string[]): SearchResult['snippet'] {
  const f = fold(text);
  let first = -1;
  for (const w of words) {
    const at = f.indexOf(w);
    if (at >= 0 && (first < 0 || at < first)) first = at;
  }
  const start = first > 40 ? text.lastIndexOf(' ', first - 30) + 1 : 0;
  const end = Math.min(text.length, start + 110);
  const piece = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  // Folding keeps string length for Latin text, so offsets line up with the original.
  const pf = fold(piece);
  const marks = new Array<boolean>(piece.length).fill(false);
  for (const w of words) {
    for (let at = pf.indexOf(w); at >= 0; at = pf.indexOf(w, at + w.length)) marks.fill(true, at, at + w.length);
  }
  const runs: SearchResult['snippet'] = [];
  for (let k = 0; k < piece.length; k++) {
    const last = runs[runs.length - 1];
    if (last && last.hit === marks[k]) last.text += piece[k];
    else runs.push({ text: piece[k], hit: marks[k] });
  }
  return runs;
}

export function search(query: string, limit = 7): SearchResult[] {
  const words = fold(query).split(/[^\p{L}\p{N}+@.]+/u).filter((w) => w.length > 0);
  if (!words.length) return [];
  index ??= buildIndex();
  const scored: Array<[number, (typeof index)[number]]> = [];
  for (const e of index) {
    if (!words.every((w) => e.hay.includes(w))) continue;
    let score = e.weight;
    for (const w of words) {
      if (e.titleF.startsWith(w)) score += 6;
      else if (e.titleF.includes(` ${w}`)) score += 4;
      else if (e.titleF.includes(w)) score += 2;
    }
    scored.push([score, e]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1].chapter - b[1].chapter);
  // One result per title, so repeated chips don't crowd the list.
  const seen = new Set<string>();
  const results: SearchResult[] = [];
  for (const [, e] of scored) {
    const key = `${e.chapter}|${e.titleF}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push({ chapter: e.chapter, title: e.title, where: e.where, text: e.text, weight: e.weight, snippet: snippet(e.text, words) });
    if (results.length >= limit) break;
  }
  return results;
}
