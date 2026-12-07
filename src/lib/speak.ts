import { useEffect, useState } from 'react';
import * as Speech from 'expo-speech';

// One place for the teacher's French voice. It also tells the avatar when the voice is talking.

let speaking = false;
let currentId = 0; // each utterance gets a number, so a late "stopped" from an old one is ignored
const listeners = new Set<(s: boolean) => void>();

function setSpeaking(s: boolean) {
  if (speaking === s) return;
  speaking = s;
  listeners.forEach((fn) => fn(s));
}

export function speakFrench(text: string, slow = false) {
  const clean = text
    .replace(/…/g, '')
    .replace(/ \/ /g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return;
  const id = ++currentId;
  Speech.stop();
  Speech.speak(clean, {
    language: 'fr-FR',
    rate: slow ? 0.6 : 0.85,
    onStart: () => {
      if (id === currentId) setSpeaking(true);
    },
    onDone: () => {
      if (id === currentId) setSpeaking(false);
    },
    onStopped: () => {
      if (id === currentId) setSpeaking(false);
    },
    onError: () => {
      if (id === currentId) setSpeaking(false);
    },
  });
}

export function stopSpeaking() {
  currentId++;
  Speech.stop();
  setSpeaking(false);
}

// true while the teacher's voice is talking
export function useSpeaking(): boolean {
  const [value, setValue] = useState(speaking);
  useEffect(() => {
    listeners.add(setValue);
    setValue(speaking);
    return () => {
      listeners.delete(setValue);
    };
  }, []);
  return value;
}
