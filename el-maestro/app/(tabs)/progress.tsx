import { ScrollView, StyleSheet, Text, View } from 'react-native';

import ProgressBadge from '../../components/ProgressBadge';
import { useAIProgress } from '../../hooks/useAIProgress';

const INSTRUMENT_LABELS: Record<string, string> = {
  guitarron: 'Guitarrón',
  vihuela:   'Vihuela',
  guitar:    'Guitar',
  violin:    'Violin',
  trumpet:   'Trumpet',
};

const STYLE_LABELS: Record<string, string> = {
  ranchera:       'Ranchera',
  polka:          'Polka',
  bolero:         'Bolero',
  son_jalisciense: 'Son Jalisciense',
  huapango:       'Huapango',
  jarabe:         'Jarabe',
  jarocho:        'Jarocho',
  lenta:          'Lenta',
};

const INSTRUMENT_ORDER = ['guitarron', 'vihuela', 'guitar', 'violin', 'trumpet'];

export default function ProgressScreen() {
  const { getSummary } = useAIProgress();
  const { summaries, streak } = getSummary();

  const byInstrument = INSTRUMENT_ORDER.reduce<Record<string, typeof summaries>>(
    (acc, inst) => {
      acc[inst] = summaries.filter((s) => s.instrument === inst);
      return acc;
    },
    {},
  );

  const hasAnyActivity = summaries.length > 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Your Progress</Text>

      <View style={styles.streakCard}>
        <Text style={styles.streakNumber}>{streak}</Text>
        <Text style={styles.streakLabel}>day streak</Text>
      </View>

      {!hasAnyActivity && (
        <Text style={styles.emptyText}>
          Open any style in the Handbook to start tracking your progress.
        </Text>
      )}

      {INSTRUMENT_ORDER.map((inst) => {
        const rows = byInstrument[inst];
        if (!rows || rows.length === 0) return null;
        return (
          <View key={inst} style={styles.instrumentSection}>
            <Text style={styles.instrumentTitle}>{INSTRUMENT_LABELS[inst]}</Text>
            {rows.map((s) => (
              <View key={s.key} style={styles.styleRow}>
                <View style={styles.styleInfo}>
                  <Text style={styles.styleName}>{STYLE_LABELS[s.style] ?? s.style}</Text>
                  <Text style={styles.styleStats}>
                    {s.timesViewed} view{s.timesViewed !== 1 ? 's' : ''}
                    {s.plays > 0 ? `  ·  ${s.plays} play${s.plays !== 1 ? 's' : ''}` : ''}
                    {s.daysActive > 0 ? `  ·  ${s.daysActive} day${s.daysActive !== 1 ? 's' : ''} active` : ''}
                    {s.pitchAvg !== null ? `  ·  ${s.pitchAvg}% pitch` : ''}
                  </Text>
                </View>
                <ProgressBadge level={s.level} />
              </View>
            ))}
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
