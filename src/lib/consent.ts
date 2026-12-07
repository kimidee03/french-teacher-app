import AsyncStorage from '@react-native-async-storage/async-storage';

// The learner's agreement to how their data is used, and the "erase my data" button.

// Put your real e-mail address here: it is shown in the privacy notice.
export const CONTACT_EMAIL = 'emmanuelgarciaestiller@gmail.com';

// Change this number when the notice changes in a way that needs a new agreement.
const CONSENT_VERSION = '1';
const CONSENT_KEY = 'consent-v1';

// Everything the app saves on the phone.
const ALL_KEYS = ['progress-v1', 'lang-v1', 'weak-words-v1', CONSENT_KEY];

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

export function subscribeConsent(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export async function hasConsent(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(CONSENT_KEY)) === CONSENT_VERSION;
  } catch {
    return false;
  }
}

export async function saveConsent(): Promise<void> {
  try {
    await AsyncStorage.setItem(CONSENT_KEY, CONSENT_VERSION);
  } catch {
    // ignore
  }
  notify();
}

// Erases progress, weak words, language choice and the agreement itself.
export async function deleteLocalData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(ALL_KEYS);
  } catch {
    // ignore
  }
  notify();
}
