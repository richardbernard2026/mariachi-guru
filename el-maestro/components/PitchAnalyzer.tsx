import { Audio } from 'expo-av';
import { deleteAsync, EncodingType, readAsStringAsync } from 'expo-file-system/legacy';
import { PitchDetector } from 'pitchy';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const SAMPLE_RATE = 44100;
const BUFFER_SIZE = 2048;
const POLL_MS = 450;
const CLARITY_THRESHOLD = 0.9;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function freqToNote(freq: number): { name: string; octave: number; cents: number } {
  const noteNum = 12 * Math.log2(freq / 440) + 69;
  const rounded = Math.round(noteNum);
  const cents = Math.round((noteNum - rounded) * 100);
  const octave = Math.floor(rounded / 12) - 1;
  const name = NOTE_NAMES[((rounded % 12) + 12) % 12];
  return { name, octave, cents };
}

// Parses Int16LE PCM samples from a standard 44-byte WAV header binary string
function parsePCMFromWAV(base64: string): Float32Array {
  const binary = atob(base64);
  const HEADER = 44;
  const numSamples = Math.floor((binary.length - HEADER) / 2);
  const out = new Float32Array(Math.max(numSamples, 0));
  for (let i = 0; i < numSamples; i++) {
    const lo = binary.charCodeAt(HEADER + i * 2);
    const hi = binary.charCodeAt(HEADER + i * 2 + 1);
    let val = (hi << 8) | lo;
    if (val >= 32768) val -= 65536;
    out[i] = val / 32768;
  }
  return out;
}

interface PitchResult {
  note: string;
  octave: number;
  cents: number;
  hz: number;
}

interface Props {
  pageId: string;
}

export default function PitchAnalyzer({ pageId: _pageId }: Props) {
  const [active, setActive] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [result, setResult] = useState<PitchResult | null>(null);
  const [listening, setListening] = useState(false);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Detector is created once and reused to avoid re-allocating internal buffers
  const detectorRef = useRef(PitchDetector.forFloat32Array(BUFFER_SIZE));

  const stopAll = useCallback(async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (recordingRef.current) {
      try { await recordingRef.current.stopAndUnloadAsync(); } catch { /* already stopped */ }
      recordingRef.current = null;
    }
    setListening(false);
  }, []);

  const analyzeCycle = useCallback(async () => {
    try {
      // Stop the previous recording and analyze it
      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
        const uri = recordingRef.current.getURI();
        recordingRef.current = null;

        if (uri) {
          const base64 = await readAsStringAsync(uri, {
            encoding: EncodingType.Base64,
          });
          const allSamples = parsePCMFromWAV(base64);
          // Take the most recent BUFFER_SIZE samples
          const chunk = allSamples.length >= BUFFER_SIZE
            ? allSamples.slice(allSamples.length - BUFFER_SIZE)
            : allSamples;
          if (chunk.length >= BUFFER_SIZE) {
            const [hz, clarity] = detectorRef.current.findPitch(chunk, SAMPLE_RATE);
            if (clarity >= CLARITY_THRESHOLD && hz > 60 && hz < 2000) {
              const { name, octave, cents } = freqToNote(hz);
              setResult({ note: name, octave, cents, hz: Math.round(hz) });
            } else {
              setResult(null);
            }
          }
          // Clean up temp file
          deleteAsync(uri, { idempotent: true }).catch(() => {});
        }
      }

      // Start a fresh short recording
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync({
        isMeteringEnabled: false,
        android: {
          extension: '.wav',
          outputFormat: Audio.AndroidOutputFormat.DEFAULT,
          audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
          sampleRate: SAMPLE_RATE,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.IOSOutputFormat.LINEARPCM,
          audioQuality: Audio.IOSAudioQuality.MAX,
          sampleRate: SAMPLE_RATE,
          numberOfChannels: 1,
          bitRate: 128000,
          bitDepthHint: 16,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {},
        keepAudioActiveHint: true,
      });
      await rec.startAsync();
      recordingRef.current = rec;
    } catch (err) {
      console.warn('PitchAnalyzer cycle error:', err);
    }
  }, []);

  const startAnalysis = useCallback(async () => {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) {
      setPermissionDenied(true);
      setActive(false);
      return;
    }
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    setListening(true);
    await analyzeCycle();
    intervalRef.current = setInterval(analyzeCycle, POLL_MS);
  }, [analyzeCycle]);

  const handleToggle = useCallback(async () => {
    if (active) {
      setActive(false);
      setResult(null);
      await stopAll();
    } else {
      setActive(true);
      await startAnalysis();
    }
  }, [active, startAnalysis, stopAll]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { stopAll(); };
  }, [stopAll]);

  function getTuning(cents: number): { label: string; color: string } {
    const abs = Math.abs(cents);
    if (abs <= 10) return { label: '✓  In Tune',                color: '#4caf50' };
    if (abs <= 25) return { label: cents > 0 ? '▲  Sharp' : '▼  Flat', color: '#ffb300' };
    return           { label: cents > 0 ? '▲  Sharp' : '▼  Flat', color: '#c84040' };
  }

  if (Platform.OS === 'android') {
    return (
      <View style={styles.container}>
        <Text style={styles.platformNote}>Pitch analysis — iOS only in this build</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.toggleBtn, active && styles.toggleBtnActive]}
        onPress={handleToggle}
        activeOpacity={0.75}
      >
        <Text style={styles.toggleText}>{active ? '⏹  Stop Listening' : '🎙  Listen'}</Text>
      </TouchableOpacity>

      {permissionDenied && (
        <Text style={styles.errorText}>
          Microphone access denied. Enable it in Settings to use pitch detection.
        </Text>
      )}

      {active && listening && !result && (
        <Text style={styles.waitingText}>Listening…</Text>
      )}

      {result && (() => {
        const tuning = getTuning(result.cents);
        return (
          <View style={styles.card}>
            <Text style={styles.noteName}>
              {result.note}
              <Text style={styles.noteOctave}>{result.octave}</Text>
            </Text>
            <Text style={styles.hzText}>{result.hz} Hz</Text>
            <Text style={[styles.tuningLabel, { color: tuning.color }]}>{tuning.label}</Text>
            <Text style={styles.centsText}>
              {result.cents > 0 ? '+' : ''}{result.cents} cents
            </Text>
          </View>
        );
      })()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  toggleBtn: {
    backgroundColor: '#2c1508',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#3d1f0a',
  },
  toggleBtnActive: {
    backgroundColor: '#3d0808',
    borderColor: '#c84040',
  },
  toggleText: {
    color: '#e8c27a',
    fontSize: 15,
    fontWeight: '600',
  },
  waitingText: {
    color: '#a87c4a',
    marginTop: 12,
    fontStyle: 'italic',
    fontSize: 14,
  },
  errorText: {
    color: '#c84040',
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
  },
  platformNote: {
    color: '#5a3520',
    fontSize: 13,
    fontStyle: 'italic',
  },
  card: {
    marginTop: 16,
    backgroundColor: '#2c1508',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#3d1f0a',
  },
  noteName: {
    fontSize: 52,
    fontWeight: '800',
    color: '#e8c27a',
  },
  noteOctave: {
    fontSize: 30,
    color: '#a87c4a',
  },
  hzText: {
    fontSize: 14,
    color: '#a87c4a',
  },
  tuningLabel: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 6,
  },
  centsText: {
    fontSize: 13,
    color: '#a87c4a',
  },
});
