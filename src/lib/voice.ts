import { useState } from 'react';
import { Alert } from 'react-native';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { File } from 'expo-file-system';
import * as Speech from 'expo-speech';

import { API_URL, API_HEADERS } from '../config';
import type { HeardWord } from './compare';

export type Transcript = {
  text: string;
  words: HeardWord[]; // each heard word with its confidence
  frenchProb: number; // how likely the speech was French (0 to 1)
};

// Records the microphone and returns what the learner said, as text.
//   const voice = useVoiceRecorder();
//   await voice.start();
//   const result = await voice.stop('fr');  // 'fr' = expect French, null = detect the language
export function useVoiceRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false); // true while the server is transcribing

  const start = async (): Promise<boolean> => {
    Speech.stop();
    try {
      const perm = await AudioModule.requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Microphone', 'Please allow microphone access to speak with the teacher.');
        return false;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecording(true);
      return true;
    } catch (e) {
      Alert.alert('Recording problem', String(e));
      return false;
    }
  };

  const stop = async (language: string | null): Promise<Transcript | null> => {
    setRecording(false);
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
      const uri = recorder.uri;
      if (!uri) return null;

      setBusy(true);
      const audioBase64 = await new File(uri).base64();
      const res = await fetch(`${API_URL}/transcribe-base64`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...API_HEADERS },
        body: JSON.stringify({
          audio_base64: audioBase64,
          language,
          extension: '.' + (uri.split('.').pop() ?? 'm4a'),
        }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}: ${(await res.text()).slice(0, 300)}`);
      const data = await res.json();
      const text = (data.text ?? '').trim();
      if (!text) {
        Alert.alert('Nothing heard', 'I could not hear anything. Try again, a bit closer to the microphone.');
        return null;
      }
      return {
        text,
        words: Array.isArray(data.words) ? data.words : [],
        frenchProb: typeof data.lang_probs?.fr === 'number' ? data.lang_probs.fr : 1,
      };
    } catch (e) {
      Alert.alert('Voice problem', String(e));
      return null;
    } finally {
      setBusy(false);
    }
  };

  return { recording, busy, start, stop };
}
