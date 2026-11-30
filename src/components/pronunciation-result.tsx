import { View, Text, StyleSheet } from 'react-native';

import type { Comparison } from '../lib/compare';
import type { Lang } from '../lib/progress';

// Set to true to see how sure the speech recognition was about each word (a number from 0 to 100).
const SHOW_CONFIDENCE = false;

export function verdictText(score: number, lang: Lang): string {
  if (score >= 0.85) return lang === 'tl' ? '🎉 Magaling!' : '🎉 Excellent!';
  if (score >= 0.5)
    return lang === 'tl'
      ? '👍 Malapit na! Ulitin ang mga pulang salita.'
      : '👍 Almost there! Try the red words again.';
  return lang === 'tl' ? '🔁 Subukan ulit, dahan-dahan.' : '🔁 Let’s try again, slowly.';
}

export default function PronunciationResult({ result, lang }: { result: Comparison; lang: Lang }) {
  return (
    <View style={styles.box}>
      {result.notFrench ? (
        <Text style={styles.verdict}>
          {lang === 'tl'
            ? '🇫🇷 Hindi ito mukhang French. Pakinggan muna, tapos sabihin sa French.'
            : '🇫🇷 That did not sound like French. Listen first, then say it in French.'}
        </Text>
      ) : (
        <>
          <View style={styles.chips}>
            {result.words.map((w, k) => (
              <Text
                key={k}
                style={[styles.chip, !w.ok ? styles.miss : w.unclear ? styles.unclear : styles.ok]}
              >
                {w.word}
                {SHOW_CONFIDENCE && w.prob !== undefined ? ` ${Math.round(w.prob * 100)}` : ''}
              </Text>
            ))}
          </View>
          <Text style={styles.legend}>🟩 clear  🟧 unclear, say it more carefully  🟥 not heard</Text>
          <Text style={styles.verdict}>
            {verdictText(result.score, lang)} ({Math.round(result.score * 100)}%)
          </Text>
        </>
      )}
      <Text style={styles.heard}>I heard: “{result.heard}”</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: '#fff', borderRadius: 10, padding: 10, marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 10, overflow: 'hidden', fontSize: 15, fontWeight: '600' },
  ok: { backgroundColor: '#dcfce7', color: '#166534' },
  miss: { backgroundColor: '#fee2e2', color: '#991b1b' },
  unclear: { backgroundColor: '#ffedd5', color: '#9a3412' },
  legend: { marginTop: 6, fontSize: 12, color: '#6b7280' },
  verdict: { marginTop: 8, fontWeight: '700', color: '#111827' },
  heard: { marginTop: 2, color: '#6b7280', fontStyle: 'italic' },
});
