import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Pack, Phrase } from '../data/lessons';

// Everything the app remembers about the learner is stored on the phone (nothing is sent anywhere).

export type Lang = 'en' | 'tl';

export const LEARNED_SCORE = 0.85; // a phrase said at least this well counts as learned
export const NEW_PER_DAY = 5; // new phrases added to each daily practice
const INTERVALS = [0, 1, 2, 4, 8, 16]; // days until the next review, by box number (0 to 5)

export type PhraseProgress = {
  best: number; // best pronunciation score so far (0 to 1)
  attempts: number;
  box: number; // 1 to 5: the higher, the longer until the next review
  due: string; // next review day, YYYY-MM-DD
  first: string; // day of the first attempt
  last: string; // day of the latest attempt
};
export type Progress = { phrases: Record<string, PhraseProgress>; days: string[] };

const PROGRESS_KEY = 'progress-v1';
const LANG_KEY = 'lang-v1';

export const emptyProgress = (): Progress => ({ phrases: {}, days: [] });

// ---------- dates (local time, as YYYY-MM-DD) ----------

const pad = (n: number) => String(n).padStart(2, '0');

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const x = new Date(y, m - 1, d + n);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
}

// ---------- saving and loading ----------

export async function loadProgress(): Promise<Progress> {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      return {
        phrases: data && typeof data.phrases === 'object' && data.phrases ? data.phrases : {},
        days: Array.isArray(data?.days) ? data.days : [],
      };
    }
  } catch {
    // unreadable data: start fresh
  }
  return emptyProgress();
}

async function saveProgress(p: Progress): Promise<void> {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // the app keeps working even if saving fails
  }
}

export async function loadLang(): Promise<Lang> {
  try {
    return (await AsyncStorage.getItem(LANG_KEY)) === 'tl' ? 'tl' : 'en';
  } catch {
    return 'en';
  }
}

export async function saveLang(lang: Lang): Promise<void> {
  try {
    await AsyncStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

// ---------- recording an attempt (spaced repetition) ----------

// A good attempt moves the phrase to a higher box (reviewed less often).
// A poor attempt sends it back to box 1 (reviewed again tomorrow).
export async function recordResult(fr: string, score: number): Promise<Progress> {
  const p = await loadProgress();
  const t = today();
  const old = p.phrases[fr];
  const good = score >= LEARNED_SCORE;
  const box = good ? Math.min((old?.box ?? 0) + 1, 5) : 1;
  p.phrases[fr] = {
    best: Math.max(old?.best ?? 0, score),
    attempts: (old?.attempts ?? 0) + 1,
    box,
    due: addDays(t, INTERVALS[box]),
    first: old?.first ?? t,
    last: t,
  };
  if (!p.days.includes(t)) p.days.push(t);
  p.days = p.days.slice(-400);
  await saveProgress(p);
  return p;
}

// ---------- reading progress ----------

export function isLearned(p: Progress, fr: string): boolean {
  return (p.phrases[fr]?.best ?? 0) >= LEARNED_SCORE;
}

// Days practiced in a row. The streak stays alive until midnight if you haven't practiced yet today.
export function streak(p: Progress): number {
  const set = new Set(p.days);
  let day = today();
  if (!set.has(day)) day = addDays(day, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export const packPhrases = (pack: Pack): Phrase[] => pack.sections.flatMap((s) => s.phrases);

export function learnedInPack(p: Progress, pack: Pack): { learned: number; total: number } {
  const phrases = packPhrases(pack);
  return { learned: phrases.filter((ph) => isLearned(p, ph.fr)).length, total: phrases.length };
}

export function learnedTotal(p: Progress, packs: Pack[]): { learned: number; total: number } {
  return packs.reduce(
    (acc, pack) => {
      const x = learnedInPack(p, pack);
      return { learned: acc.learned + x.learned, total: acc.total + x.total };
    },
    { learned: 0, total: 0 },
  );
}

// Today's practice: phrases due for review (oldest first), then a few new phrases.
export function buildQueue(packs: Pack[], p: Progress, newPerDay = NEW_PER_DAY): Phrase[] {
  const t = today();
  const all = packs.flatMap(packPhrases);
  const due = all
    .filter((ph) => p.phrases[ph.fr] && p.phrases[ph.fr].due <= t)
    .sort((a, b) => p.phrases[a.fr].due.localeCompare(p.phrases[b.fr].due));
  const startedToday = all.filter((ph) => p.phrases[ph.fr]?.first === t).length;
  const room = Math.max(0, newPerDay - startedToday);
  const fresh = all.filter((ph) => !p.phrases[ph.fr]).slice(0, room);
  return [...due, ...fresh];
}
