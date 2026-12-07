import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Text, TouchableOpacity, View, StyleSheet } from 'react-native';

// The teacher. It reacts to what is happening:
//   idle      gentle breathing
//   listening red pulsing ring (the learner is speaking)
//   thinking  slight head tilt and "..."
//   speaking  the mouth moves while the French voice talks
export type AvatarState = 'idle' | 'listening' | 'thinking' | 'speaking';

// Five full pictures of the teacher, identical except for the mouth:
// 0 = closed (the original smile), 1 to 4 = the mouth opening wider.
// Using whole pictures (stacked, one visible at a time) means the mouth can never be misplaced.
const FRAMES = [
  require('../../assets/images/face0.jpg'),
  require('../../assets/images/face1.jpg'),
  require('../../assets/images/face2.jpg'),
  require('../../assets/images/face3.jpg'),
  require('../../assets/images/face4.jpg'),
];

// Mouth shapes while talking: a pattern that looks like speech rather than a regular flapping.
const PATTERN = [2, 4, 1, 3, 0, 2, 3, 1, 4, 2, 0, 3, 1, 2];

const LABELS: Record<AvatarState, string> = {
  idle: '',
  listening: 'Listening…',
  thinking: 'Thinking…',
  speaking: '',
};

export default function TeacherAvatar({
  state,
  size = 120,
  onPress,
}: {
  state: AvatarState;
  size?: number;
  onPress?: () => void;
}) {
  const breathe = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(0)).current;
  const [mouth, setMouth] = useState(0);

  // breathing (always on)
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breathe]);

  // ring pulse while listening
  useEffect(() => {
    if (state !== 'listening') {
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [state, pulse]);

  // head tilt while thinking
  useEffect(() => {
    if (state !== 'thinking') {
      Animated.timing(tilt, { toValue: 0, duration: 250, useNativeDriver: true }).start();
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(tilt, { toValue: -1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(tilt, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [state, tilt]);

  // mouth movement while speaking
  useEffect(() => {
    if (state !== 'speaking') {
      setMouth(0);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % PATTERN.length;
      setMouth(PATTERN[i]);
    }, 120);
    return () => {
      clearInterval(id);
      setMouth(0);
    };
  }, [state]);

  const inner = size - 8; // the picture area inside the 4px ring
  const imgW = inner * 1.5;
  const imgH = (imgW * 665) / 640;
  const ringColor = state === 'listening' ? '#ef4444' : state === 'thinking' ? '#f59e0b' : state === 'speaking' ? '#22c55e' : '#cbd5e1';

  const scale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] });
  const rotate = tilt.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-3deg', '0deg', '3deg'] });
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.22] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });

  return (
    <View style={styles.wrap}>
      <TouchableOpacity activeOpacity={onPress ? 0.8 : 1} onPress={onPress} disabled={!onPress}>
        <View style={{ width: size + 24, height: size + 24, alignItems: 'center', justifyContent: 'center' }}>
          {state === 'listening' && (
            <Animated.View
              style={[
                styles.pulse,
                { width: size, height: size, borderRadius: size / 2, transform: [{ scale: ringScale }], opacity: ringOpacity },
              ]}
            />
          )}
          <Animated.View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 4,
              borderColor: ringColor,
              overflow: 'hidden',
              backgroundColor: '#fff',
              transform: [{ scale }, { rotate }],
            }}
          >
            <View style={{ position: 'absolute', width: imgW, height: imgH, left: -0.2196 * inner, top: 0.0167 * inner }}>
              {FRAMES.map((src, i) => (
                <Image
                  key={i}
                  source={src}
                  fadeDuration={0}
                  style={{ position: 'absolute', left: 0, top: 0, width: imgW, height: imgH, opacity: i === mouth ? 1 : 0 }}
                />
              ))}
            </View>
          </Animated.View>
        </View>
      </TouchableOpacity>
      <Text style={styles.label}>{LABELS[state] || ' '}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  pulse: { position: 'absolute', borderWidth: 3, borderColor: '#ef4444' },
  label: { height: 18, marginTop: -6, color: '#6b7280', fontSize: 13, fontWeight: '600' },
});
