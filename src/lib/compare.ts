// Compares what the learner said (the speech-to-text transcript) with the target phrase.
// It marks every word of the target as heard (ok) or missed.

export type WordResult = { word: string; ok: boolean };
export type Comparison = { score: number; words: WordResult[]; heard: string };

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

function compareOne(target: string, heard: string): Comparison {
  const t = words(target);
  const h = words(heard).map(norm);
  const tn = t.map(norm);

  // Longest common subsequence, so word order counts.
  const dp: number[][] = Array.from({ length: t.length + 1 }, () => new Array(h.length + 1).fill(0));
  for (let i = 1; i <= t.length; i++) {
    for (let j = 1; j <= h.length; j++) {
      dp[i][j] = same(tn[i - 1], h[j - 1])
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const ok: boolean[] = new Array(t.length).fill(false);
  let i = t.length;
  let j = h.length;
  while (i > 0 && j > 0) {
    if (same(tn[i - 1], h[j - 1])) {
      ok[i - 1] = true;
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  const matched = ok.filter(Boolean).length;
  return {
    score: t.length ? matched / t.length : 0,
    words: t.map((word, k) => ({ word, ok: ok[k] })),
    heard,
  };
}

// A phrase can have alternatives ("Bonjour Madame / Bonjour Monsieur"): the best one counts.
export function comparePhrase(target: string, heard: string): Comparison {
  const variants = target.split(' / ');
  let best = compareOne(variants[0], heard);
  for (const v of variants.slice(1)) {
    const c = compareOne(v, heard);
    if (c.score > best.score) best = c;
  }
  return best;
}
