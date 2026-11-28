import { useState } from 'react';
import { View, Text, TouchableOpacity, SectionList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';

import { housekeepingPack } from '../data/lessons';

type Lang = 'en' | 'tl';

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
  const [lang, setLang] = useState<Lang>('en');

  const sections = housekeepingPack.sections.map((s) => ({
    title: s.title,
    data: s.phrases,
  }));

  const practice = (item: { fr: string; en: string; tl: string }) => {
    router.navigate({
      pathname: '/',
      params: { fr: item.fr, en: item.en, tl: item.tl, lang, nonce: String(Date.now()) },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{housekeepingPack.title}</Text>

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
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.fr}>{item.fr}</Text>
            <Text style={styles.meaning}>{lang === 'en' ? item.en : item.tl}</Text>
            <View style={styles.audioRow}>
              <TouchableOpacity style={styles.audioBtn} onPress={() => speak(item.fr)}>
                <Text style={styles.audioText}>🔊 Listen</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.audioBtn} onPress={() => speak(item.fr, true)}>
                <Text style={styles.audioText}>🐢 Slow</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.say}>{item.say}</Text>
            {item.note ? <Text style={styles.note}>💡 {item.note}</Text> : null}
            <TouchableOpacity style={styles.practiceBtn} onPress={() => practice(item)}>
              <Text style={styles.practiceText}>🎭 Practice with the teacher</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 12 },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 8 },
  langBtn: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#2563eb' },
  langBtnActive: { backgroundColor: '#2563eb' },
  langText: { color: '#2563eb', fontWeight: '600' },
  langTextActive: { color: '#fff' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: 16, marginBottom: 6, color: '#1e3a8a' },
  card: { backgroundColor: '#f1f5f9', borderRadius: 12, padding: 12, marginBottom: 8 },
  fr: { fontSize: 18, fontWeight: '700', color: '#111827' },
  meaning: { fontSize: 16, color: '#374151', marginTop: 2 },
  audioRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  audioBtn: { backgroundColor: '#dbeafe', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  audioText: { color: '#1e40af', fontWeight: '600' },
  say: { fontSize: 14, color: '#2563eb', marginTop: 6 },
  note: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  practiceBtn: { backgroundColor: '#fef3c7', borderRadius: 16, paddingVertical: 8, marginTop: 10, alignItems: 'center' },
  practiceText: { color: '#92400e', fontWeight: '700' },
});