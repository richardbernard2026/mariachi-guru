import { ScrollView, StyleSheet, Text, View } from 'react-native';

import ProgressBadge from '../../components/ProgressBadge';
import { useAIProgress } from '../../hooks/useAIProgress';

const INSTRUMENTS = ['guitarron', 'vihuela', 'guitar', 'violin', 'trumpet'] as const;
const INSTRUMENT_LABELS: Record<string, string> = {
  guitarron: 'Guitarrón',
  vihuela: 'Vihuela',
  guitar: 'Guitar',
  violin: 'Violin',
  trumpet: 'Trumpet',
};
const STYLES = [
  'ranchera', 'polka', 'bolero', 'son_jalisciense',
  'huapango', 'jarabe', 'jarocho', 'lenta',
] as const;
const STYLE_LABELS: Record<string, string> = {
  ranchera: 'Ranchera',
  polka: 'Polka',
  bolero: 'Bolero',
  son_jalisciense: 'Son Jalisciense',
  huapango: 'Huapango',
  jarabe: 'Jarabe',
  jarocho: 'Jarocho',
  lenta: 'Lenta',
};

export default function ProgressScreen() {
  const { state, getLevel } = useAIProgress();

  const hasAnyActivity = Object.keys(state.records).length > 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Your Progress</Text>

      {/* Streak banner */}
      <View style={styles.streakCard}>
        <Text style={styles.streakNumber}>{state.streak}</Text>
        <Text style={styles.streakLabel}>
          {state.streak === 1 ? 'day streak' : 'day streak'} 🔥
        </Text>
      </View>

      {!hasAnyActivity && (
        <Text style={styles.emptyText}>
          Open any style in the Handbook to start tracking your progress.
        </Text>
      )}

      {/* Per-instrument summaries */}
      {INSTRUMENTS.map((inst) => {
        const activeStyles = STYLES.filter((s) => {
          const rec = state.records[`${inst}-${s}`];
          return rec && rec.viewCount > 0;
        });
        if (activeStyles.length === 0) return null;

        return (
          <View key={inst} style={styles.instrumentSection}>
            <Text style={styles.instrumentTitle}>{INSTRUMENT_LABELS[inst]}</Text>
            {activeStyles.map((s) => {
              const rec = state.records[`${inst}-${s}`]!;
              const level = getLevel(inst, s);
              return (
                <View key={s} style={styles.styleRow}>
                  <View style={styles.styleInfo}>
                    <Text style={styles.styleName}>{STYLE_LABELS[s]}</Text>
                    <Text style={styles.styleStats}>
                      {rec.viewCount} view{rec.viewCount !== 1 ? 's' : ''}
                      {rec.playCount > 0 ? `  ·  ${rec.playCount} plays` : ''}
                      {rec.pitchSessions > 0
                        ? `  ·  ${rec.avgPitchAccuracy}% pitch`
                        : ''}
                    </Text>
                  </View>
                  <ProgressBadge level={level} />
                </View>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0a00',
  },
  content: {
    padding: 24,
    paddingBottom: 48,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#e8c27a',
    marginBottom: 20,
  },
  streakCard: {
    backgroundColor: '#2c1508',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#3d1f0a',
  },
  streakNumber: {
    fontSize: 52,
    fontWeight: '800',
    color: '#e8c27a',
  },
  streakLabel: {
    fontSize: 16,
    color: '#a87c4a',
    marginTop: 4,
  },
  emptyText: {
    color: '#5a3520',
    fontSize: 15,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  instrumentSection: {
    marginBottom: 28,
  },
  instrumentTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#e8c27a',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2c1508',
    paddingBottom: 6,
  },
  styleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2c1508',
  },
  styleInfo: {
    flex: 1,
    marginRight: 12,
  },
  styleName: {
    fontSize: 15,
    color: '#d4b080',
    fontWeight: '600',
  },
  styleStats: {
    fontSize: 12,
    color: '#5a3520',
    marginTop: 2,
  },
});
