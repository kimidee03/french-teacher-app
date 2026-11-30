// Compares what the learner said (the speech-to-text result) with the target phrase.
// Every word of the target is marked: heard clearly (ok), heard but unclear, or missed.

export type WordResult = { word: string; ok: boolean; unclear?: boolean; prob?: number };
export type Comparison = {
  score: number;
  words: WordResult[];
  heard: string;
  notFrench?: boolean; // the speech did not sound like French at all
};
export type HeardWord = { word: string; prob: number }; // prob = how sure Whisper was (0 to 1)

// Tuning knobs. If the check is too strict or too forgiving, change these two numbers.
export const UNCLEAR_BELOW = 0.5; // a heard word with confidence under this counts as "unclear"
export const NOT_FRENCH_BELOW = 0.2; // French probability under this means "that was not French"

type HeardTok = { n: string; prob: number };

// "Où" -> "ou", "l’éponge" -> "leponge": lowercase, no accents, no punctuation.
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// Split into words. Hyphens split words too ("allez-vous" -> "allez", "vous").
function words(s: string): string[] {
  return s
    .replace(/…/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => norm(w).length > 0);
}

// Heard words with their confidence. Pieces split at an apostrophe are joined again:
// "d'" + "entretien" and also "d" + "'Apone".
function toHeardTokens(heard: string, hw?: HeardWord[]): HeardTok[] {
  if (!hw || hw.length === 0) {
    return words(heard)
      .map((w) => ({ n: norm(w), prob: 1 }))
      .filter((t) => t.n.length > 0);
  }
  const merged: HeardWord[] = [];
  for (let i = 0; i < hw.length; i++) {
    let cur = hw[i];
    while (i + 1 < hw.length && (/['’]$/.test(cur.word) || /^['’]/.test(hw[i + 1].word))) {
      const next = hw[++i];
      cur = { word: cur.word + next.word, prob: Math.min(cur.prob, next.prob) };
    }
    merged.push(cur);
  }
  return merged
    .flatMap((w) => words(w.word).map((part) => ({ n: norm(part), prob: w.prob })))
    .filter((t) => t.n.length > 0);
}

function distance(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

// Same word? Long words may differ by one letter (small transcription differences).
function same(a: string, b: string): boolean {
  if (a === b) return true;
  return a.length >= 6 && b.length >= 6 && distance(a, b) <= 1;
}

function compareOne(target: string, h: HeardTok[], heard: string): Comparison {
  const t = words(target);
  const tn = t.map(norm);

  // Longest common subsequence, so word order counts.
  const dp: number[][] = Array.from({ length: t.length + 1 }, () => new Array(h.length + 1).fill(0));
  for (let i = 1; i <= t.length; i++) {
    for (let j = 1; j <= h.length; j++) {
      dp[i][j] = same(tn[i - 1], h[j - 1].n)
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const ok: boolean[] = new Array(t.length).fill(false);
  const prob: number[] = new Array(t.length).fill(1);
  let i = t.length;
  let j = h.length;
  while (i > 0 && j > 0) {
    if (same(tn[i - 1], h[j - 1].n)) {
      ok[i - 1] = true;
      prob[i - 1] = h[j - 1].prob;
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  // A clearly heard word counts 1, an unclear one counts half, a missed one counts 0.
  let points = 0;
  const result: WordResult[] = t.map((word, k) => {
    const unclear = ok[k] && prob[k] < UNCLEAR_BELOW;
    if (ok[k]) points += unclear ? 0.5 : 1;
    return { word, ok: ok[k], unclear, prob: ok[k] ? prob[k] : undefined };
  });
  return { score: t.length ? points / t.length : 0, words: result, heard };
}

// A phrase can have alternatives ("Bonjour Madame / Bonjour Monsieur"): the best one counts.
// opts.words      = per-word confidence from the server
// opts.frenchProb = how likely it is that the learner really spoke French (0 to 1)
export function comparePhrase(
  target: string,
  heard: string,
  opts?: { words?: HeardWord[]; frenchProb?: number },
): Comparison {
  const variants = target.split(' / ');
  const tokens = toHeardTokens(heard, opts?.words);
  let best = compareOne(variants[0], tokens, heard);
  for (const v of variants.slice(1)) {
    const c = compareOne(v, tokens, heard);
    if (c.score > best.score) best = c;
  }
  if (opts?.frenchProb !== undefined && opts.frenchProb < NOT_FRENCH_BELOW) {
    return {
      score: 0,
      words: best.words.map((w) => ({ word: w.word, ok: false })),
      heard,
      notFrench: true,
    };
  }
  return best;
}
