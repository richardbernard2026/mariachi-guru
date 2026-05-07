import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  pageId: string;
  style: string;
}

const STYLE_CONFIG: Record<string, { bpm: number; beats: number }> = {
  ranchera: { bpm: 120, beats: 3 },
  polka:    { bpm: 140, beats: 2 },
  bolero:   { bpm: 80,  beats: 4 },
};

function getConfig(style: string): { bpm: number; beats: number } {
  return STYLE_CONFIG[style] ?? { bpm: 100, beats: 4 };
}

const CLICK_URI = `${FileSystem.cacheDirectory}el_maestro_click.wav`;

function buildClickWavBase64(): string {
  const sampleRate = 8000;
  const durationSec = 0.05; // 50 ms
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataBytes = numSamples * 2; // 16-bit mono
  const totalBytes = 44 + dataBytes;

  const bytes = new Uint8Array(totalBytes);
  const view = new DataView(bytes.buffer);

  const enc = (str: string, offset: number) =>
    str.split('').forEach((c, i) => { bytes[offset + i] = c.charCodeAt(0); });

  enc('RIFF', 0);
  view.setUint32(4, totalBytes - 8, true);
  enc('WAVE', 8);
  enc('fmt ', 12);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);   // PCM
  view.setUint16(22, 1, true);   // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true);   // block align
  view.setUint16(34, 16, true);  // bits per sample
  enc('data', 36);
  view.setUint32(40, dataBytes, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const decay = Math.exp(-t * 80);
    const sample = Math.round(Math.sin(2 * Math.PI * 880 * t) * decay * 32767);
    view.setInt16(44 + i * 2, sample, true);
  }

  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

async function ensureClickFile(): Promise<void> {
  const info = await FileSystem.getInfoAsync(CLICK_URI);
  if (!info.exists) {
    await FileSystem.writeAsStringAsync(CLICK_URI, buildClickWavBase64(), {
      encoding: FileSystem.EncodingType.Base64,
    });
  }
}

export default function PatternPlayer({ pageId: _pageId, style }: Props) {
  const [playing, setPlaying] = useState(false);
  const soundRef  = useRef<Audio.Sound | null>(null);
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);

  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pulse = useCallback(() => {
    scale.value = withSequence(
      withTiming(1.4, { duration: 70 }),
      withTiming(1,   { duration: 120 }),
    );
  }, [scale]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await ensureClickFile();
        await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
        const { sound } = await Audio.Sound.createAsync({ uri: CLICK_URI });
        if (mounted) soundRef.current = sound;
      } catch (e) {
        console.warn('PatternPlayer load error:', e);
      }
    })();
    return () => {
      mounted = false;
      activeRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  const playClick = useCallback(async () => {
    if (!soundRef.current) return;
    try {
      await soundRef.current.setPositionAsync(0);
      await soundRef.current.playAsync();
    } catch { /* sound not loaded yet */ }
  }, []);

  const tick = useCallback(
    (config: { bpm: number; beats: number }, beat: number) => {
      if (!activeRef.current) return;
      playClick();
      pulse();
      const nextBeat = (beat + 1) % config.beats;
      timerRef.current = setTimeout(
        () => tick(config, nextBeat),
        Math.round(60000 / config.bpm),
      );
    },
    [playClick, pulse],
  );

  const handleToggle = useCallback(() => {
    if (playing) {
      activeRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      setPlaying(false);
    } else {
      activeRef.current = true;
      setPlaying(true);
      tick(getConfig(style), 0);
    }
  }, [playing, style, tick]);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, playing && styles.buttonActive]}
          onPress={handleToggle}
          activeOpacity={0.75}
        >
          <Text style={styles.buttonText}>
            {playing ? '■  Stop' : '▶  Listen'}
          </Text>
        </TouchableOpacity>

        {playing && (
          <Animated.View style={[styles.pulseCircle, animStyle]} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  button: {
    backgroundColor: '#c8402a',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignSelf: 'flex-start',
  },
  buttonActive: {
    backgroundColor: '#8c2a1a',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  pulseCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e8c27a',
  },
});
