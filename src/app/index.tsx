import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import Markdown from 'react-native-markdown-display';
import { File } from 'expo-file-system';

import { API_URL, API_HEADERS } from '../config';
import { allPacks, glossaryText } from '../data/packs';
import { buildLearnerSummary, loadWeakWords } from '../lib/learner';
import { loadLang, loadProgress, saveLang } from '../lib/progress';
import { speakFrench, stopSpeaking, useSpeaking } from '../lib/speak';
import TeacherAvatar, { type AvatarState } from '../components/teacher-avatar';
import { ConsentGate, PrivacyButton } from '../components/privacy-notice';

type Msg = { role: 'user' | 'assistant'; content: string; error?: boolean; voice?: boolean };
type Lang = 'en' | 'tl';
type Mode = 'chat' | 'roleplay';
type Focus = { fr: string; en: string; tl: string };

// The employer's French line is the first **bold** text in a role-play reply.
function employerLine(text: string): string | null {
  const m = text.match(/\*\*([\s\S]+?)\*\*/);
  return m ? m[1].trim() : null;
}

export default function ChatScreen() {
  const params = useLocalSearchParams<{
    fr?: string;
    en?: string;
    tl?: string;
    lang?: string;
    nonce?: string;
  }>();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  const [lang, setLangState] = useState<Lang>('en');
  // The chosen explanation language is remembered and shared with the other screens.
  const setLang = (l: Lang) => {
    setLangState(l);
    saveLang(l);
  };
  useEffect(() => {
    loadLang().then(setLangState);
  }, []);
  const [mode, setMode] = useState<Mode>('chat');
  const [focus, setFocus] = useState<Focus | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const speaking = useSpeaking();

  const avatarState: AvatarState = recording
    ? 'listening'
    : transcribing || loading
      ? 'thinking'
      : speaking
        ? 'speaking'
        : 'idle';

  // Tapping the teacher repeats the last French line (or says hello).
  const tapTeacher = () => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && !messages[i].error) {
        const line = employerLine(messages[i].content);
        if (line) return speakFrench(line);
        break;
      }
    }
    speakFrench('Bonjour ! Je suis votre professeur de français.');
  };

  // Ask the backend for the teacher's next message.
  const callTeacher = async (
    history: Msg[],
    ctx: { lang: Lang; mode: Mode; focus: Focus | null; fromVoice?: boolean },
  ) => {
    setLoading(true);
    try {
      // What the app knows about the learner, so the teacher adapts to them.
      const learner = buildLearnerSummary(await loadProgress(), allPacks, await loadWeakWords());
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...API_HEADERS },
        body: JSON.stringify({
          messages: history
            .filter((m) => !m.error)
            .map((m) => ({ role: m.role, content: m.content })),
          explain_lang: ctx.lang,
          mode: ctx.mode,
          focus: ctx.focus,
          glossary: glossaryText(),
          from_voice: !!ctx.fromVoice,
          learner,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setMessages([...history, { role: 'assistant', content: data.reply }]);
      if (ctx.mode === 'roleplay') {
        const line = employerLine(data.reply);
        if (line) speakFrench(line);
      }
    } catch {
      setMessages([
        ...history,
        { role: 'assistant', content: '⚠️ Cannot reach the teacher. Is the server running?', error: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // "Practice with the teacher" on a lesson phrase opens this screen with parameters.
  useEffect(() => {
    if (!params.nonce || !params.fr) return;
    const l: Lang = params.lang === 'tl' ? 'tl' : 'en';
    const f: Focus = { fr: params.fr, en: params.en ?? '', tl: params.tl ?? '' };
    setLang(l);
    setMode('roleplay');
    setFocus(f);
    setMessages([]);
    setInput('');
    callTeacher([], { lang: l, mode: 'roleplay', focus: f });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.nonce]);

  const send = async (textOverride?: string, fromVoice = false) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    const next: Msg[] = [...messages, { role: 'user', content: text, voice: fromVoice }];
    setMessages(next);
    setInput('');
    await callTeacher(next, { lang, mode, focus, fromVoice });
  };

  const endRoleplay = () => {
    setMode('chat');
    setFocus(null);
    setMessages([]);
  };

  const startRecording = async () => {
    stopSpeaking(); // stop the teacher's voice before recording
    try {
      const perm = await AudioModule.requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Microphone', 'Please allow microphone access to speak with the teacher.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecording(true);
    } catch (e) {
      Alert.alert('Recording problem', String(e));
    }
  };

  const stopRecording = async () => {
    setRecording(false);
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
      const uri = recorder.uri;
      if (!uri) return;

      setTranscribing(true);
      const audioBase64 = await new File(uri).base64();
      const res = await fetch(`${API_URL}/transcribe-base64`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...API_HEADERS },
        body: JSON.stringify({
          audio_base64: audioBase64,
          language: mode === 'roleplay' ? 'fr' : null, // French practice: expect French
          extension: '.' + (uri.split('.').pop() ?? 'm4a'),
        }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}: ${(await res.text()).slice(0, 300)}`);
      const data = await res.json();
      setTranscribing(false);

      if (data.text && data.text.trim()) {
        await send(data.text, true);
      } else {
        Alert.alert('Nothing heard', 'I could not hear anything. Try again, a bit closer to the microphone.');
      }
    } catch (e) {
      setTranscribing(false);
      Alert.alert('Voice problem', String(e));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TeacherAvatar state={avatarState} size={120} onPress={tapTeacher} />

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

      <PrivacyButton />

      {mode === 'roleplay' && focus && (
        <View style={styles.banner}>
          <Text style={styles.bannerText} numberOfLines={2}>
            🎭 Role-play: {focus.fr}
          </Text>
          <TouchableOpacity onPress={endRoleplay}>
            <Text style={styles.bannerEnd}>End</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        style={styles.list}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        ListEmptyComponent={
          <Text style={styles.hint}>
            Bonjour ! Ask me anything, in English or Tagalog. Or open the Lessons tab and tap "Practice with the
            teacher". Tap the 🎤 to speak, or tap me to hear French.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.botBubble]}>
            {item.role === 'user' ? (
              <Text style={styles.userText}>
                {item.voice ? '🎤 ' : ''}
                {item.content}
              </Text>
            ) : (
              <View>
                <Markdown style={markdownStyles}>{item.content}</Markdown>
                {mode === 'roleplay' && employerLine(item.content) ? (
                  <TouchableOpacity onPress={() => speakFrench(employerLine(item.content) as string)}>
                    <Text style={styles.replay}>🔊 Listen again</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            )}
          </View>
        )}
      />

      {loading && <ActivityIndicator style={{ margin: 8 }} />}
      {transcribing && <Text style={styles.status}>Listening to what you said…</Text>}
      {recording && <Text style={styles.status}>🔴 Recording… tap ⏹ when you finish</Text>}

      <KeyboardAvoidingView behavior="padding">
        <View style={styles.inputRow}>
          <TouchableOpacity
            style={[styles.micBtn, recording && styles.micBtnActive]}
            onPress={recording ? stopRecording : startRecording}
            disabled={loading || transcribing}
          >
            <Text style={styles.micText}>{recording ? '⏹' : '🎤'}</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Write here..."
            onSubmitEditing={() => send()}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => send()}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <ConsentGate />
    </SafeAreaView>
  );
}

const markdownStyles = StyleSheet.create({
  body: { color: '#111827', fontSize: 16 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 12 },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 8 },
  langBtn: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#2563eb' },
  langBtnActive: { backgroundColor: '#2563eb' },
  langText: { color: '#2563eb', fontWeight: '600' },
  langTextActive: { color: '#fff' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 10,
    marginBottom: 6,
    gap: 8,
  },
  bannerText: { flex: 1, color: '#92400e', fontWeight: '600' },
  bannerEnd: { color: '#b91c1c', fontWeight: '700' },
  list: { flex: 1 },
  hint: { color: '#6b7280', textAlign: 'center', marginTop: 16, paddingHorizontal: 20 },
  bubble: { padding: 10, borderRadius: 14, marginVertical: 4, maxWidth: '85%' },
  userBubble: { backgroundColor: '#2563eb', alignSelf: 'flex-end' },
  botBubble: { backgroundColor: '#f1f5f9', alignSelf: 'flex-start' },
  userText: { color: '#fff', fontSize: 16 },
  status: { textAlign: 'center', color: '#6b7280', marginVertical: 4 },
  replay: { color: '#2563eb', fontWeight: '600', marginTop: 6 },
  inputRow: { flexDirection: 'row', gap: 8, paddingTop: 8 },
  micBtn: { backgroundColor: '#dbeafe', borderRadius: 20, width: 44, alignItems: 'center', justifyContent: 'center' },
  micBtnActive: { backgroundColor: '#fecaca' },
  micText: { fontSize: 20 },
  input: { flex: 1, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 16 },
  sendBtn: { backgroundColor: '#2563eb', borderRadius: 20, paddingHorizontal: 18, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: '700' },
});
