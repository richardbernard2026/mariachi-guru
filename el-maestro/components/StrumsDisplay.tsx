import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type BeatType = 'pluck' | 'bass' | 'down' | 'up' | 'apagón' | 'rasgueo';

interface Props {
  beats: BeatType[];
  label?: string;
  instrument?: string;
}

const BEAT_ICONS: Record<BeatType, { symbol: string; color: string; size: number }> = {
  pluck:   { symbol: '⬇', color: '#e8c27a', size: 32 },
  bass:    { symbol: '⬇', color: '#e8c27a', size: 32 },
  down:    { symbol: '↓', color: '#a87c4a', size: 28 },
  up:      { symbol: '⬆', color: '#7ab8e8', size: 28 },
  apagón:  { symbol: '✋', color: '#c84040', size: 26 },
  rasgueo: { symbol: '🖐', color: '#a87c4a', size: 26 },
};

const BEAT_LABELS: Record<BeatType, string> = {
  pluck:   'Pluck',
  bass:    'Bass',
  down:    'Down',
  up:      'Up',
  apagón:  'Mute',
  rasgueo: 'Fan',
};

export default function StrumsDisplay({ beats, label, instrument: _instrument }: Props) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.rowLabel}>{label}</Text> : null}
      <View style={styles.row}>
        {beats.map((beat, index) => {
          const icon = BEAT_ICONS[beat];
          return (
            <TouchableOpacity
              key={index}
              style={styles.beatCell}
              onPress={() => console.log(`Beat ${index + 1}: ${beat}`)}
              activeOpacity={0.6}
            >
              <Text style={[styles.beatIcon, { fontSize: icon.size, color: icon.color }]}>
                {icon.symbol}
              </Text>
              <Text style={styles.beatLabel}>{BEAT_LABELS[beat]}</Text>
              <Text style={styles.beatNumber}>{index + 1}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  rowLabel: {
    fontSize: 13,
    color: '#a87c4a',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  beatCell: {
    alignItems: 'center',
    backgroundColor: '#2c1508',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#3d1f0a',
    minWidth: 56,
  },
  beatIcon: {
    lineHeight: 36,
  },
  beatLabel: {
    fontSize: 11,
    color: '#d4b080',
    marginTop: 3,
    fontWeight: '600',
  },
  beatNumber: {
    fontSize: 10,
    color: '#5a3520',
    marginTop: 1,
  },
});
