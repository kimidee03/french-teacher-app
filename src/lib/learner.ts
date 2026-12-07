import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Pack } from '../data/lessons';
import { LEARNED_SCORE, learnedTotal, packPhrases, streak, today, type Progress } from './progress';

// What the app knows about the learner, so the teacher can adapt.
// Everything stays on the phone; only a short text summary goes to the teacher with each message.

const WEAK_KEY = 'weak-words-v1';

type WeakWords = Record<string, { misses: number; last: string }>;

export async function loadWeakWords(): Promise<WeakWords> {
  try {
    const raw = await AsyncStorage.getItem(WEAK_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') return data;
    }
  } catch {
    // unreadable: start fresh
  }
  return {};
}

const clean = (w: string) =>
  w
    .toLowerCase()
    .replace(/[.,!?;:"«»()]/g, '')
    .trim();

// Called after each pronunciation check. Words said badly or unclearly count as a miss;
// a clean pronunciation removes one miss, so a word leaves the list once it is mastered.
export async function recordWordResults(
  words: { word: string; ok: boolean; unclear?: boolean }[],
): Promise<void> {
  try {
    const weak = await loadWeakWords();
    const t = today();
    for (const w of words) {
      const key = clean(w.word);
      if (key.length < 3) continue; // tiny words (le, la, de) are not worth tracking
      const bad = !w.ok || !!w.unclear;
      if (bad) {
        weak[key] = { misses: (weak[key]?.misses ?? 0) + 1, last: t };
      } else if (weak[key]) {
        weak[key].misses -= 1;
        if (weak[key].misses <= 0) delete weak[key];
      }
    }
    // keep the list short: the 40 words missed most
    const top = Object.entries(weak)
      .sort((a, b) => b[1].misses - a[1].misses)
      .slice(0, 40);
    await AsyncStorage.setItem(WEAK_KEY, JSON.stringify(Object.fromEntries(top)));
  } catch {
    // the app keeps working even if saving fails
  }
}

export function levelOf(learned: number): string {
  if (learned < 8) return 'complete beginner (A0)';
  if (learned < 30) return 'beginner (A1)';
  return 'elementary (A1 to A2)';
}

// A short text for the teacher, e.g.
// "Level: beginner (A1). Phrases learned: 12 of 85. Practiced 4 days (streak 2). ..."
export function buildLearnerSummary(progress: Progress, packs: Pack[], weak: WeakWords): string {
  const { learned, total } = learnedTotal(progress, packs);
  const parts = [`Level: ${levelOf(learned)}.`, `Phrases learned: ${learned} of ${total}.`];

  const days = progress.days.length;
  if (days > 0) parts.push(`Practiced on ${days} day${days > 1 ? 's' : ''} (current streak ${streak(progress)}).`);
  else parts.push('New learner: no practice yet.');

  const hard = packs
    .flatMap(packPhrases)
    .filter((ph) => {
      const p = progress.phrases[ph.fr];
      return p && p.attempts > 0 && p.best < LEARNED_SCORE;
    })
    .sort((a, b) => progress.phrases[a.fr].best - progress.phrases[b.fr].best)
    .slice(0, 3)
    .map((ph) => ph.fr);
  if (hard.length) parts.push(`Phrases still hard for the learner: ${hard.join(' | ')}.`);

  const words = Object.entries(weak)
    .filter(([, v]) => v.misses >= 2)
    .sort((a, b) => b[1].misses - a[1].misses)
    .slice(0, 5)
    .map(([w]) => w);
  if (words.length) parts.push(`Words often mispronounced: ${words.join(', ')}.`);

  return parts.join(' ');
}
