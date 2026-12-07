import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, SectionList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';

import { allPacks } from '../data/packs';
import type { Phrase } from '../data/lessons';
import { comparePhrase, type Comparison } from '../lib/compare';
import {
  emptyProgress,
  isLearned,
  learnedInPack,
  loadLang,
  loadProgress,
  recordResult,
  saveLang,
  type Lang,
  type Progress,
} from '../lib/progress';
import { useVoiceRecorder } from '../lib/voice';
import { recordWordResults } from '../lib/learner';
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

export default function LessonsScreen() {
  const router = useRouter();
  const voice = useVoiceRecorder();
  const [packIndex, setPackIndex] = useState(0);
  const [lang, setLangState] = useState<Lang>('en');
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  const [activeFr, setActiveFr] = useState<string | null>(null); // phrase being recorded
  const [results, setResults] = useState<Record<string, Comparison>>({});

  // Reload the saved progress and language each time this tab is opened.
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

  const pack = allPacks[packIndex];
  const sections = pack.sections.map((s) => ({ title: s.title, data: s.phrases }));

  const practice = (item: Phrase) => {
    router.navigate({
      pathname: '/',
      params: { fr: item.fr, en: item.en, tl: item.tl, lang, nonce: String(Date.now()) },
    });
  };

  // Tap once to start recording, tap again to stop and check the pronunciation.
  const sayIt = async (item: Phrase) => {
    if (voice.recording && activeFr === item.fr) {
      const heard = await voice.stop('fr');
      setActiveFr(null);
      if (heard) {
        const result = comparePhrase(item.fr, heard.text, {
          words: heard.words,
          frenchProb: heard.frenchProb,
        });
        setResults((prev) => ({ ...prev, [item.fr]: result }));
        if (!result.notFrench) {
          setProgress(await recordResult(item.fr, result.score));
          recordWordResults(result.words);
        }
      }
      return;
    }
    if (voice.recording || voice.busy) return;
    const started = await voice.start();
    if (started) setActiveFr(item.fr);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.packRow}>
        {allPacks.map((p, i) => {
          const { learned, total } = learnedInPack(progress, p);
          return (
            <TouchableOpacity
              key={p.id}
              style={[styles.packBtn, i === packIndex && styles.packBtnActive]}
              onPress={() => setPackIndex(i)}
            >
              <Text style={[styles.packText, i === packIndex && styles.packTextActive]}>{p.title}</Text>
              <Text style={[styles.packCount, i === packIndex && styles.packTextActive]}>
                {learned}/{total} learned
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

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

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.fr}
        extraData={[results, activeFr, voice.recording, voice.busy, progress]}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item }) => {
          const isRecording = voice.recording && activeFr === item.fr;
          const result = results[item.fr];
          const learned = isLearned(progress, item.fr);
          return (
            <View style={[styles.card, learned && styles.cardLearned]}>
              <Text style={styles.fr}>
                {learned ? '✅ ' : ''}
                {item.fr}
              </Text>
              <Text style={styles.meaning}>{lang === 'en' ? item.en : item.tl}</Text>

              <View style={styles.audioRow}>
                <TouchableOpacity style={styles.audioBtn} onPress={() => speak(item.fr)}>
                  <Text style={styles.audioText}>🔊 Listen</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.audioBtn} onPress={() => speak(item.fr, true)}>
                  <Text style={styles.audioText}>🐢 Slow</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.audioBtn, styles.sayBtn, isRecording && styles.sayBtnActive]}
                  onPress={() => sayIt(item)}
                  disabled={voice.busy || (voice.recording && !isRecording)}
                >
                  <Text style={styles.audioText}>{isRecording ? '⏹ Stop' : '🎤 Say it'}</Text>
                </TouchableOpacity>
              </View>

              {isRecording && <Text style={styles.status}>🔴 Listening… say the phrase, then tap Stop</Text>}

              {result && !isRecording && <PronunciationResult result={result} lang={lang} />}

              <Text style={styles.say}>{item.say}</Text>
              {item.note ? <Text style={styles.note}>💡 {item.note}</Text> : null}
              <TouchableOpacity style={styles.practiceBtn} onPress={() => practice(item)}>
                <Text style={styles.practiceText}>🎭 Practice with the teacher</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
      {voice.busy && <Text style={styles.busy}>Listening to what you said…</Text>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 12 },
  packRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 8 },
  packBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#f1f5f9', alignItems: 'center' },
  packBtnActive: { backgroundColor: '#1e3a8a' },
  packText: { color: '#1e3a8a', fontWeight: '700' },
  packCount: { color: '#1e3a8a', fontSize: 12, marginTop: 2 },
  packTextActive: { color: '#fff' },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 8 },
  langBtn: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#2563eb' },
  langBtnActive: { backgroundColor: '#2563eb' },
  langText: { color: '#2563eb', fontWeight: '600' },
  langTextActive: { color: '#fff' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: 16, marginBottom: 6, color: '#1e3a8a' },
  card: { backgroundColor: '#f1f5f9', borderRadius: 12, padding: 12, marginBottom: 8 },
  cardLearned: { backgroundColor: '#f0fdf4' },
  fr: { fontSize: 18, fontWeight: '700', color: '#111827' },
  meaning: { fontSize: 16, color: '#374151', marginTop: 2 },
  audioRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  audioBtn: { backgroundColor: '#dbeafe', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  audioText: { color: '#1e40af', fontWeight: '600' },
  sayBtn: { backgroundColor: '#dcfce7' },
  sayBtnActive: { backgroundColor: '#fecaca' },
  status: { color: '#b91c1c', marginTop: 6, fontWeight: '600' },
  say: { fontSize: 14, color: '#2563eb', marginTop: 6 },
  note: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  practiceBtn: { backgroundColor: '#fef3c7', borderRadius: 16, paddingVertical: 8, marginTop: 10, alignItems: 'center' },
  practiceText: { color: '#92400e', fontWeight: '700' },
  busy: { textAlign: 'center', color: '#6b7280', paddingVertical: 6 },
});
