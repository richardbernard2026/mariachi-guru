import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type BeatType = 'baja-fuerte' | 'baja-suave' | 'arriba' | 'apagón' | 'rasgueo';

interface Props {
  beats: BeatType[];
  label?: string;
}

const BEAT_ICONS: Record<BeatType, { symbol: string; color: string; size: number }> = {
  'baja-fuerte': { symbol: '⬇', color: '#e8c27a', size: 32 },
  'baja-suave': { symbol: '↓', color: '#a87c4a', size: 28 },
  arriba: { symbol: '⬆', color: '#7ab8e8', size: 28 },
  apagón: { symbol: '✋', color: '#c84040', size: 26 },
  rasgueo: { symbol: '🖐', color: '#a87c4a', size: 26 },
};

export default function StrumsDisplay({ beats, label }: Props) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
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
  label: {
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
  },
  beatCell: {
    alignItems: 'center',
    backgroundColor: '#2c1508',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#3d1f0a',
    minWidth: 52,
  },
  beatIcon: {
    lineHeight: 36,
  },
  beatNumber: {
    fontSize: 11,
    color: '#5a3520',
    marginTop: 2,
  },
});
