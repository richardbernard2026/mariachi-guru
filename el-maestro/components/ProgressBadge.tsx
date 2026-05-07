import { StyleSheet, Text, View } from 'react-native';

import { Level } from '../hooks/useAIProgress';

interface Props {
  level: Level;
}

const LEVEL_CONFIG: Record<Level, { color: string; bg: string; short: string }> = {
  Principiante: { color: '#a87c4a', bg: '#2c1a08', short: 'P' },
  Intermedio:   { color: '#7ab8e8', bg: '#081c2c', short: 'I' },
  Avanzado:     { color: '#4caf50', bg: '#082c0a', short: 'A' },
};

export default function ProgressBadge({ level }: Props) {
  const cfg = LEVEL_CONFIG[level];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.color }]}>
      <Text style={[styles.text, { color: cfg.color }]}>{level}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
