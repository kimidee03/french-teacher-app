import { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CONTACT_EMAIL, deleteLocalData, hasConsent, saveConsent, subscribeConsent } from '../lib/consent';
import { loadLang, saveLang, type Lang } from '../lib/progress';

const T: Record<
  Lang,
  {
    title: string;
    intro: string;
    points: { icon: string; head: string; body: string }[];
    agree: string;
    decline: string;
    declined: string;
    close: string;
    erase: string;
    eraseTitle: string;
    eraseBody: string;
    erased: string;
    privacy: string;
  }
> = {
  en: {
    title: 'Before we start 👋',
    intro:
      'Prof de Français is a test version made by a student, Emmanuel, for friends. Please read how your data is used.',
    points: [
      {
        icon: '🎤',
        head: 'Your voice',
        body: 'When you tap the microphone, your recording is sent to the teacher’s server, turned into text, and the audio is deleted right away.',
      },
      {
        icon: '💬',
        head: 'Your messages',
        body: 'What you type or say is sent as text to an AI service (another company) to write the teacher’s answer, together with a short summary of your level. Please do not write personal details such as your address, phone number, ID or passwords.',
      },
      {
        icon: '📱',
        head: 'On your phone',
        body: 'Your progress, difficult words and language choice are saved only on your phone.',
      },
      {
        icon: '🧑‍💻',
        head: 'The developer',
        body: 'While testing, the developer can see the text of messages in the server’s log window to fix problems. It is not kept in a database.',
      },
      {
        icon: '🗑️',
        head: 'Your choice',
        body: `You can erase everything saved on your phone at any time with the Privacy button on the Home screen. For any other question, write to ${CONTACT_EMAIL}.`,
      },
    ],
    agree: 'I agree and continue',
    decline: 'No thanks',
    declined:
      'Without your OK, the app cannot use your voice or messages. You can close the app, or change your mind with the button above.',
    close: 'Close',
    erase: 'Erase my data on this phone',
    eraseTitle: 'Erase everything?',
    eraseBody: 'Your progress, difficult words and settings will be deleted from this phone. This cannot be undone.',
    erased: 'Done. Everything was erased from this phone.',
    privacy: '🔒 Privacy',
  },
  tl: {
    title: 'Bago tayo magsimula 👋',
    intro:
      'Ang Prof de Français ay test version na ginawa ng isang estudyante, si Emmanuel, para sa mga kaibigan. Pakibasa kung paano ginagamit ang inyong data.',
    points: [
      {
        icon: '🎤',
        head: 'Ang boses mo',
        body: 'Kapag pinindot mo ang mikropono, ipinapadala ang recording mo sa server ng guro, ginagawang teksto, at agad na binubura ang audio.',
      },
      {
        icon: '💬',
        head: 'Ang mga mensahe mo',
        body: 'Ang isinusulat o sinasabi mo ay ipinapadala bilang teksto sa isang AI service (ibang kumpanya) para buuin ang sagot ng guro, kasama ang maikling buod ng level mo. Huwag magsulat ng personal na detalye tulad ng address, numero ng telepono, ID o password.',
      },
      {
        icon: '📱',
        head: 'Sa telepono mo',
        body: 'Ang progress, mga mahirap na salita at napiling wika ay naka-save lang sa telepono mo.',
      },
      {
        icon: '🧑‍💻',
        head: 'Ang developer',
        body: 'Habang sinusubukan ang app, makikita ng developer ang teksto ng mga mensahe sa log window ng server para ayusin ang mga problema. Hindi ito iniimbak sa database.',
      },
      {
        icon: '🗑️',
        head: 'Ikaw ang pipili',
        body: `Maaari mong burahin ang lahat ng naka-save sa telepono mo anumang oras gamit ang Privacy button sa Home. Para sa ibang tanong, sumulat sa ${CONTACT_EMAIL}.`,
      },
    ],
    agree: 'Sumasang-ayon ako, magpatuloy',
    decline: 'Hindi, salamat',
    declined:
      'Kung walang pahintulot mo, hindi magagamit ng app ang boses o mga mensahe mo. Maaari mong isara ang app, o magbago ng isip gamit ang button sa itaas.',
    close: 'Isara',
    erase: 'Burahin ang data sa telepono ko',
    eraseTitle: 'Burahin ang lahat?',
    eraseBody: 'Mabubura sa telepono na ito ang progress, mga mahirap na salita at settings mo. Hindi na ito maibabalik.',
    erased: 'Tapos na. Nabura na ang lahat sa telepono na ito.',
    privacy: '🔒 Privacy',
  },
};

function Notice({
  visible,
  firstRun,
  onAgree,
  onClose,
}: {
  visible: boolean;
  firstRun: boolean;
  onAgree?: () => void;
  onClose?: () => void;
}) {
  const [lang, setLang] = useState<Lang>('en');
  const [declined, setDeclined] = useState(false);
  useEffect(() => {
    loadLang().then(setLang);
  }, [visible]);
  const t = T[lang];

  const pick = (l: Lang) => {
    setLang(l);
    saveLang(l);
  };

  const confirmErase = () => {
    Alert.alert(t.eraseTitle, t.eraseBody, [
      { text: t.close, style: 'cancel' },
      {
        text: t.erase,
        style: 'destructive',
        onPress: async () => {
          await deleteLocalData();
          Alert.alert(t.erased);
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={firstRun ? () => {} : onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.langRow}>
          {(['en', 'tl'] as Lang[]).map((l) => (
            <TouchableOpacity
              key={l}
              style={[styles.langBtn, lang === l && styles.langBtnActive]}
              onPress={() => pick(l)}
            >
              <Text style={[styles.langText, lang === l && styles.langTextActive]}>
                {l === 'en' ? 'English' : 'Tagalog'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>{t.title}</Text>
          <Text style={styles.intro}>{t.intro}</Text>
          {t.points.map((p) => (
            <View key={p.head} style={styles.point}>
              <Text style={styles.icon}>{p.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.head}>{p.head}</Text>
                <Text style={styles.body}>{p.body}</Text>
              </View>
            </View>
          ))}
          {declined && firstRun ? <Text style={styles.declined}>{t.declined}</Text> : null}
        </ScrollView>

        <View style={styles.footer}>
          {firstRun ? (
            <>
              <TouchableOpacity style={styles.agree} onPress={onAgree}>
                <Text style={styles.agreeText}>{t.agree}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.decline} onPress={() => setDeclined(true)}>
                <Text style={styles.declineText}>{t.decline}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.erase} onPress={confirmErase}>
                <Text style={styles.eraseText}>{t.erase}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.agree} onPress={onClose}>
                <Text style={styles.agreeText}>{t.close}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// Shown on the first launch (and again if the data was erased). Blocks the app until the learner agrees.
export function ConsentGate() {
  const [checked, setChecked] = useState(false);
  const [agreed, setAgreed] = useState(true);

  const refresh = () => {
    hasConsent().then((ok) => {
      setAgreed(ok);
      setChecked(true);
    });
  };
  useEffect(() => {
    refresh();
    return subscribeConsent(refresh);
  }, []);

  return (
    <Notice
      visible={checked && !agreed}
      firstRun
      onAgree={async () => {
        await saveConsent();
      }}
    />
  );
}

// A small "Privacy" link that opens the notice again, with the "erase my data" button.
export function PrivacyButton() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  useEffect(() => {
    loadLang().then(setLang);
  }, [open]);
  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} style={styles.link}>
        <Text style={styles.linkText}>{T[lang].privacy}</Text>
      </TouchableOpacity>
      <Notice visible={open} firstRun={false} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 12 },
  langBtn: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#2563eb' },
  langBtnActive: { backgroundColor: '#2563eb' },
  langText: { color: '#2563eb', fontWeight: '600' },
  langTextActive: { color: '#fff' },
  scroll: { padding: 20, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827', textAlign: 'center' },
  intro: { fontSize: 16, color: '#374151', textAlign: 'center', marginTop: 8, marginBottom: 16 },
  point: { flexDirection: 'row', gap: 12, backgroundColor: '#f1f5f9', borderRadius: 12, padding: 12, marginBottom: 10 },
  icon: { fontSize: 24 },
  head: { fontSize: 16, fontWeight: '700', color: '#1e3a8a' },
  body: { fontSize: 15, color: '#374151', marginTop: 2 },
  declined: { marginTop: 8, color: '#b91c1c', fontWeight: '600', textAlign: 'center' },
  footer: { padding: 16, gap: 8 },
  agree: { backgroundColor: '#2563eb', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  agreeText: { color: '#fff', fontWeight: '700', fontSize: 17 },
  decline: { paddingVertical: 10, alignItems: 'center' },
  declineText: { color: '#6b7280', fontWeight: '600', fontSize: 15 },
  erase: { borderRadius: 24, borderWidth: 1, borderColor: '#b91c1c', paddingVertical: 12, alignItems: 'center' },
  eraseText: { color: '#b91c1c', fontWeight: '700' },
  link: { alignSelf: 'center', paddingVertical: 2, paddingHorizontal: 10, marginBottom: 6 },
  linkText: { color: '#6b7280', fontSize: 13, fontWeight: '600' },
});
