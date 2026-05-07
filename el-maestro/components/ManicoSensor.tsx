import { Accelerometer } from 'expo-sensors';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const UPDATE_INTERVAL_MS = 17;   // ~60 Hz sensor polling
const PEAK_THRESHOLD = 1.8;      // acceleration magnitude spike to count as a strum (g units)
const MIN_STRUM_GAP_MS = 150;    // debounce — ignore peaks closer than this
const INTERVAL_WINDOW = 6;       // rolling average over this many strum intervals

// Expected BPM range per style (for the strum beat, not the full measure)
const STYLE_TEMPO: Record<string, { min: number; max: number }> = {
  ranchera: { min: 90, max: 160 },
  polka: { min: 100, max: 150 },
  bolero: { min: 48, max: 90 },
  son_jalisciense: { min: 96, max: 150 },
  huapango: { min: 120, max: 180 },
  jarabe: { min: 96, max: 144 },
  jarocho: { min: 120, max: 168 },
  lenta: { min: 48, max: 80 },
};

interface Props {
  style: string; // mariachi style key
}

type RhythmStatus = 'waiting' | 'in_rhythm' | 'too_fast' | 'too_slow';

export default function ManicoSensor({ style }: Props) {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState<RhythmStatus>('waiting');
  const [bpm, setBpm] = useState<number | null>(null);

  const lastPeakTime = useRef<number>(0);
  const peakIntervals = useRef<number[]>([]);
  const prevMagnitude = useRef<number>(1.0); // resting ~1g
  const isPeak = useRef<boolean>(false);     // are we currently above threshold?

  const tempoRange = STYLE_TEMPO[style] ?? { min: 80, max: 160 };

  const handleSensor = useCallback(
    ({ x, y, z }: { x: number; y: number; z: number }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const rising = magnitude > prevMagnitude.current;
      prevMagnitude.current = magnitude;

      // Detect leading edge of a spike (crossed threshold while rising)
      if (magnitude > PEAK_THRESHOLD && rising && !isPeak.current) {
        isPeak.current = true;
        const now = Date.now();
        const gap = now - lastPeakTime.current;

        if (lastPeakTime.current > 0 && gap > MIN_STRUM_GAP_MS) {
          peakIntervals.current.push(gap);
          if (peakIntervals.current.length > INTERVAL_WINDOW) {
            peakIntervals.current.shift();
          }

          if (peakIntervals.current.length >= 2) {
            const avgInterval =
              peakIntervals.current.reduce((a, b) => a + b, 0) /
              peakIntervals.current.length;
            const detectedBpm = Math.round(60000 / avgInterval);
            setBpm(detectedBpm);

            if (detectedBpm < tempoRange.min) setStatus('too_slow');
            else if (detectedBpm > tempoRange.max) setStatus('too_fast');
            else setStatus('in_rhythm');
          }
        }
        lastPeakTime.current = now;
      } else if (magnitude < PEAK_THRESHOLD - 0.3) {
        // Hysteresis — require magnitude to fall before next peak counts
        isPeak.current = false;
      }
    },
    [tempoRange],
  );

  const startSensor = useCallback(async () => {
    const available = await Accelerometer.isAvailableAsync();
    if (!available) return;

    peakIntervals.current = [];
    lastPeakTime.current = 0;
    isPeak.current = false;
    prevMagnitude.current = 1.0;
    setStatus('waiting');
    setBpm(null);

    Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
    Accelerometer.addListener(handleSensor);
    setActive(true);
  }, [handleSensor]);

  const stopSensor = useCallback(() => {
    Accelerometer.removeAllListeners();
    setActive(false);
    setStatus('waiting');
    setBpm(null);
  }, []);

  const handleToggle = useCallback(() => {
    if (active) stopSensor();
    else startSensor();
  }, [active, startSensor, stopSensor]);

  useEffect(() => {
    return () => { Accelerometer.removeAllListeners(); };
  }, []);

  function getIndicator(): { label: string; color: string; emoji: string } {
    switch (status) {
      case 'in_rhythm': return { label: 'En Ritmo',  color: '#4caf50', emoji: '✓' };
      case 'too_fast':  return { label: 'Too Fast',  color: '#ff9800', emoji: '▲' };
      case 'too_slow':  return { label: 'Too Slow',  color: '#2196f3', emoji: '▼' };
      default:          return { label: 'Strum to begin…', color: '#a87c4a', emoji: '🪕' };
    }
  }

  const indicator = getIndicator();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.toggleBtn, active && styles.toggleBtnActive]}
        onPress={handleToggle}
        activeOpacity={0.75}
      >
        <Text style={styles.toggleText}>
          {active ? '⏹  Stop' : '🪕  Test My Strumming'}
        </Text>
      </TouchableOpacity>

      {active && (
        <View style={styles.card}>
          <Text style={[styles.statusLabel, { color: indicator.color }]}>
            {indicator.emoji}  {indicator.label}
          </Text>
          {bpm !== null && (
            <Text style={styles.bpmText}>{bpm} BPM</Text>
          )}
          <Text style={styles.rangeText}>
            Target: {tempoRange.min}–{tempoRange.max} BPM
          </Text>
        </View>
      )}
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
    backgroundColor: '#1a2c08',
    borderColor: '#4caf50',
  },
  toggleText: {
    color: '#e8c27a',
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    marginTop: 16,
    backgroundColor: '#2c1508',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#3d1f0a',
  },
  statusLabel: {
    fontSize: 22,
    fontWeight: '700',
  },
  bpmText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#e8c27a',
    marginTop: 4,
  },
  rangeText: {
    fontSize: 13,
    color: '#5a3520',
    marginTop: 4,
  },
});
