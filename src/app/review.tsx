import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';

import { allPacks } from '../data/packs';
import type { Phrase } from '../data/lessons';
import { comparePhrase, type Comparison } from '../lib/compare';
import {
  LEARNED_SCORE,
  buildQueue,
  emptyProgress,
  learnedInPack,
  learnedTotal,
  loadLang,
  loadProgress,
  recordResult,
  saveLang,
  streak,
  type Lang,
  type Progress,
} from '../lib/progress';
import { useVoiceRecorder } from '../lib/voice';
import PronunciationResult from '../components/pronunciation-result';

function speak(text: string, slow = false) {
  const clean = text
    .replace(/…/g, '')
    .replace(/ \/ /g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  Speech.stop();
  Speech.speak(clean, { language: 'fr-FR', rate: slow ? 0.6 : 0.9 });
}

export default function ReviewScreen() {
  const voice = useVoiceRecorder();
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  const [lang, setLangState] = useState<Lang>('en');

  // The practice session: null = not started.
  const [queue, setQueue] = useState<Phrase[] | null>(null);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Comparison | null>(null);
  const [revealed, setRevealed] = useState(false); // the learner asked to see the answer
  const [passed, setPassed] = useState(false); // this phrase was said well
  const [goodCount, setGoodCount] = useState(0);
  const [finished, setFinished] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProgress().then(setProgress);
      loadLang().then(setLangState);
    }, []),
  );

  const setLang = (l: Lang) => {
    setLangState(l);
    saveLang(l);
  };

  const todayQueue = buildQueue(allPacks, progress);
  const totals = learnedTotal(progress, allPacks);
  const days = streak(progress);
  const current = queue && !finished ? queue[index] : null;

  const resetCard = () => {
    setResult(null);
    setRevealed(false);
    setPassed(false);
  };

  const startSession = () => {
    setQueue(buildQueue(allPacks, progress));
    setIndex(0);
    setGoodCount(0);
    setFinished(false);
    resetCard();
  };

  const endSession = () => {
    Speech.stop();
    setQueue(null);
    setFinished(false);
    resetCard();
    loadProgress().then(setProgress);
  };

  const next = () => {
    if (!queue) return;
    Speech.stop();
    if (passed) setGoodCount((g) => g + 1);
    resetCard();
    if (index + 1 >= queue.length) setFinished(true);
    else setIndex(index + 1);
  };

  const sayIt = async () => {
    if (!current) return;
    if (voice.recording) {
      const heard = await voice.stop('fr');
      if (!heard) return;
      const cmp = comparePhrase(current.fr, heard.text, {
        words: heard.words,
        frenchProb: heard.frenchProb,
      });
      setResult(cmp);
      if (!cmp.notFrench) {
        setProgress(await recordResult(current.fr, cmp.score));
        if (cmp.score >= LEARNED_SCORE) setPassed(true);
      }
      return;
    }
    if (voice.busy) return;
    await voice.start();
  };

  // "Show answer": the learner could not remember it. It counts as a miss.
  const reveal = async () => {
    if (!current || revealed) return;
    setRevealed(true);
    speak(current.fr);
    if (!passed) setProgress(await recordResult(current.fr, 0));
  };

  const canGoNext = passed || revealed || (result !== null && !result.notFrench);

  const langToggle = (
    <View style={styles.langRow}>
      <TouchableOpacity
        style={[styles.langBtn, lang === 'en' && styles.langBtnActive]}
        onPress={() => setLang('en')}
      >
        <Text style={[styles.langText, lang === 'en' && styles.langTextActive]}>English</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.langBtn, lang === 'tl' && styles.langBtnActive]}
        onPress={() => setLang('tl')}
      >
        <Text style={[styles.langText, lang === 'tl' && styles.langTextActive]}>Tagalog</Text>
      </TouchableOpacity>
    </View>
  );

  // ---------- session finished ----------
  if (queue && finished) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.center}>
          <Text style={styles.bigEmoji}>🎉</Text>
          <Text style={styles.title}>{lang === 'tl' ? 'Tapos na ang practice!' : 'Practice done!'}</Text>
          <Text style={styles.summary}>
            {goodCount} / {queue.length} {lang === 'tl' ? 'ang nasabi mo nang maayos' : 'phrases said well'}
          </Text>
          <Text style={styles.summarySmall}>
            {lang === 'tl'
              ? 'Ang mga mahirap ay babalik bukas. Ang mga madali ay babalik pagkalipas ng ilang araw.'
              : 'The tricky ones come back tomorrow. The easy ones come back in a few days.'}
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={endSession}>
            <Text style={styles.primaryText}>{lang === 'tl' ? 'Bumalik' : 'Back'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ---------- one phrase ----------
  if (queue && current) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.sessionHeader}>
          <Text style={styles.counter}>
            {index + 1} / {queue.length}
          </Text>
          <TouchableOpacity onPress={endSession}>
            <Text style={styles.endText}>{lang === 'tl' ? 'Tapusin' : 'End'}</Text>
          </TouchableOpacity>
        </View>
        {langToggle}

        <ScrollView contentContainerStyle={styles.cardArea}>
          <Text style={styles.prompt}>{lang === 'tl' ? 'Sabihin sa French:' : 'Say in French:'}</Text>
          <Text style={styles.meaningBig}>{lang === 'en' ? current.en : current.tl}</Text>

          {(revealed || passed) && (
            <View style={styles.answerBox}>
              <Text style={styles.answerFr}>{current.fr}</Text>
              <Text style={styles.say}>{current.say}</Text>
              <View style={styles.audioRow}>
                <TouchableOpacity style={styles.audioBtn} onPress={() => speak(current.fr)}>
                  <Text style={styles.audioText}>🔊 Listen</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.audioBtn} onPress={() => speak(current.fr, true)}>
                  <Text style={styles.audioText}>🐢 Slow</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {voice.recording && <Text style={styles.status}>🔴 Listening… say it in French, then tap Stop</Text>}
          {voice.busy && <Text style={styles.statusGrey}>Listening to what you said…</Text>}

          {result && !voice.recording && <PronunciationResult result={result} lang={lang} />}

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.primaryBtn, voice.recording && styles.stopBtn]}
              onPress={sayIt}
              disabled={voice.busy}
            >
              <Text style={styles.primaryText}>
                {voice.recording ? '⏹ Stop' : result && !passed ? '🔁 Try again' : '🎤 Say it'}
              </Text>
            </TouchableOpacity>

            {!revealed && !passed && !voice.recording && (
              <TouchableOpacity style={styles.secondaryBtn} onPress={reveal}>
                <Text style={styles.secondaryText}>
                  {lang === 'tl' ? '👀 Ipakita ang sagot' : '👀 Show answer'}
                </Text>
              </TouchableOpacity>
            )}

            {canGoNext && !voice.recording && (
              <TouchableOpacity style={styles.nextBtn} onPress={next}>
                <Text style={styles.nextText}>
                  {index + 1 >= queue.length ? (lang === 'tl' ? 'Tapos ✔' : 'Finish ✔') : lang === 'tl' ? 'Susunod ▶' : 'Next ▶'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ---------- home: progress overview ----------
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.homeArea}>
        <Text style={styles.title}>{lang === 'tl' ? 'Ang progreso mo' : 'Your progress'}</Text>
        {langToggle}

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>🔥 {days}</Text>
            <Text style={styles.statLabel}>{lang === 'tl' ? 'araw na magkakasunod' : 'day streak'}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>
              ✅ {totals.learned}/{totals.total}
            </Text>
            <Text style={styles.statLabel}>{lang === 'tl' ? 'natutunan' : 'learned'}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>📅 {todayQueue.length}</Text>
            <Text style={styles.statLabel}>{lang === 'tl' ? 'para ngayon' : 'for today'}</Text>
          </View>
        </View>

        {todayQueue.length > 0 ? (
          <TouchableOpacity style={styles.primaryBtn} onPress={startSession}>
            <Text style={styles.primaryText}>
              ▶ {lang === 'tl' ? 'Simulan ang practice ngayon' : 'Start today’s practice'} ({todayQueue.length})
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.doneBox}>
            <Text style={styles.doneText}>
              {lang === 'tl'
                ? '🎉 Tapos ka na para ngayon! Bumalik bukas.'
                : '🎉 You are all caught up for today! Come back tomorrow.'}
            </Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>{lang === 'tl' ? 'Mga lesson' : 'Lessons'}</Text>
        {allPacks.map((p) => {
          const { learned, total } = learnedInPack(progress, p);
          const pct = total ? Math.round((learned / total) * 100) : 0;
          return (
            <View key={p.id} style={styles.packCard}>
              <View style={styles.packHeader}>
                <Text style={styles.packTitle}>{p.title}</Text>
                <Text style={styles.packCount}>
                  {learned}/{total}
                </Text>
              </View>
              <View style={styles.barBg}>
                <View style={[styles.barFill, { width: `${pct}%` }]} />
              </View>
            </View>
          );
        })}

        <Text style={styles.help}>
          {lang === 'tl'
            ? 'Ang bawat practice ay may bago at mga lumang parirala. Kapag maayos mong nasabi, mas matagal bago ito bumalik.'
            : 'Each practice mixes a few new phrases with older ones. The better you say a phrase, the longer until it comes back.'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 12 },
  center: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 16 },
  homeArea: { paddingBottom: 30 },
  cardArea: { paddingBottom: 30 },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  bigEmoji: { fontSize: 64, marginBottom: 8 },
  summary: { fontSize: 20, fontWeight: '700', marginTop: 8, textAlign: 'center' },
  summarySmall: { color: '#6b7280', textAlign: 'center', marginVertical: 14 },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 10 },
  langBtn: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#2563eb' },
  langBtnActive: { backgroundColor: '#2563eb' },
  langText: { color: '#2563eb', fontWeight: '600' },
  langTextActive: { color: '#fff' },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  stat: { flex: 1, backgroundColor: '#f1f5f9', borderRadius: 12, padding: 12, alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: '800', color: '#111827' },
  statLabel: { fontSize: 12, color: '#6b7280', marginTop: 2, textAlign: 'center' },
  primaryBtn: { backgroundColor: '#2563eb', borderRadius: 24, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center', marginTop: 8 },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  stopBtn: { backgroundColor: '#dc2626' },
  secondaryBtn: { backgroundColor: '#f1f5f9', borderRadius: 24, paddingVertical: 12, alignItems: 'center', marginTop: 8 },
  secondaryText: { color: '#374151', fontWeight: '700' },
  nextBtn: { backgroundColor: '#16a34a', borderRadius: 24, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  nextText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  doneBox: { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 16, marginTop: 8 },
  doneText: { color: '#166534', fontWeight: '700', textAlign: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: 22, marginBottom: 8, color: '#1e3a8a' },
  packCard: { backgroundColor: '#f1f5f9', borderRadius: 12, padding: 12, marginBottom: 8 },
  packHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  packTitle: { fontWeight: '700', color: '#111827', flex: 1 },
  packCount: { fontWeight: '700', color: '#1e3a8a' },
  barBg: { height: 8, borderRadius: 4, backgroundColor: '#e2e8f0', marginTop: 8, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: '#22c55e' },
  help: { color: '#6b7280', marginTop: 16, textAlign: 'center' },
  sessionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  counter: { fontWeight: '800', color: '#1e3a8a', fontSize: 16 },
  endText: { color: '#b91c1c', fontWeight: '700' },
  prompt: { color: '#6b7280', textAlign: 'center', marginTop: 10 },
  meaningBig: { fontSize: 26, fontWeight: '800', textAlign: 'center', marginVertical: 14, color: '#111827' },
  answerBox: { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 12, marginBottom: 6 },
  answerFr: { fontSize: 20, fontWeight: '800', color: '#166534' },
  say: { color: '#2563eb', marginTop: 4 },
  audioRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  audioBtn: { backgroundColor: '#dbeafe', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  audioText: { color: '#1e40af', fontWeight: '600' },
  status: { color: '#b91c1c', marginTop: 8, fontWeight: '600', textAlign: 'center' },
  statusGrey: { color: '#6b7280', marginTop: 8, textAlign: 'center' },
  actions: { marginTop: 10 },
});
