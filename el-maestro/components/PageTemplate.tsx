import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAIProgress } from '../hooks/useAIProgress';
import InfoButton from './InfoButton';
import ManicoSensor from './ManicoSensor';
import PatternPlayer from './PatternPlayer';
import PitchAnalyzer from './PitchAnalyzer';
import ProgressBadge from './ProgressBadge';
import StaffSnippet from './StaffSnippet';
import StrumsDisplay, { BeatType } from './StrumsDisplay';

export interface StrumPattern {
  type: 'icon_arrows';
  beats: BeatType[];
  contratiempo: BeatType[] | null;
}

export interface HandbookPage {
  id: string;
  instrument: string;
  style: string;
  key?: string;
  title: string;
  time_signature: string;
  strum_pattern?: StrumPattern;
  role?: string;
  technique_cards?: string[];
  staff_notation_image?: string;
  tools: string[];
  difficulty: string;
  status: 'confirmed' | 'needs_source' | 'crowdsourced';
  spanish_terms: string[];
  notes: string;
}

interface Props {
  page: HandbookPage;
}

const STRUM_INSTRUMENTS = ['guitarron', 'vihuela', 'guitar'];

export default function PageTemplate({ page }: Props) {
  const { recordView, getLevel } = useAIProgress();

  // Record a view whenever this confirmed page mounts
  useEffect(() => {
    if (page.status === 'confirmed') {
      recordView(page.instrument, page.style);
    }
  }, [page.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (page.status === 'needs_source') {
    return (
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderIcon}>📋</Text>
        <Text style={styles.placeholderTitle}>Coming Soon</Text>
        <Text style={styles.placeholderStyle}>{page.title}</Text>
        <Text style={styles.placeholderNote}>
          This style is being sourced. Check back soon!
        </Text>
      </View>
    );
  }

  const showStrums = STRUM_INSTRUMENTS.includes(page.instrument) && page.strum_pattern;
  const showStaff = !STRUM_INSTRUMENTS.includes(page.instrument);
  const level = getLevel(page.instrument, page.style);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{page.title}</Text>
          <ProgressBadge level={level} />
        </View>
        <View style={styles.meta}>
          <Text style={styles.metaBadge}>{page.time_signature}</Text>
          {page.key ? <Text style={styles.metaBadge}>Key: {page.key}</Text> : null}
          <Text style={styles.metaBadge}>{page.difficulty}</Text>
        </View>
      </View>

      {/* Strum pattern for guitarrón / vihuela / guitar */}
      {showStrums && page.strum_pattern ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Strum Pattern</Text>
          <StrumsDisplay
            beats={page.strum_pattern.beats}
            label="Main"
            instrument={page.instrument}
          />
          {page.strum_pattern.contratiempo ? (
            <View style={styles.contratiempoBlock}>
              <View style={styles.contratiempoHeader}>
                <Text style={styles.sectionTitle}>Contratiempo</Text>
                <InfoButton term="contratiempo" />
              </View>
              <StrumsDisplay
                beats={page.strum_pattern.contratiempo}
                instrument={page.instrument}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Staff notation for violin / trumpet */}
      {showStaff ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notation</Text>
          <StaffSnippet
            imagePath={page.staff_notation_image}
            instrument={page.instrument}
            style={page.style}
          />
        </View>
      ) : null}

      {/* Mánico rhythm sensor — vihuela only */}
      {page.instrument === 'vihuela' ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mánico Rhythm</Text>
          <ManicoSensor style={page.style} />
        </View>
      ) : null}

      {/* Pitch analyzer for confirmed violin / trumpet pages */}
      {showStaff && page.tools.includes('pitch_analysis') ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pitch Detection</Text>
          <PitchAnalyzer pageId={page.id} />
        </View>
      ) : null}

      {/* Spanish musical terms with InfoButton overlays */}
      {page.spanish_terms.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Terms</Text>
          <View style={styles.termsRow}>
            {page.spanish_terms.map((term) => (
              <View key={term} style={styles.termChip}>
                <Text style={styles.termText}>{term}</Text>
                <InfoButton term={term} />
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Pattern player */}
      <PatternPlayer pageId={page.id} style={page.style} />

      {page.notes ? <Text style={styles.notes}>{page.notes}</Text> : null}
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
  header: {
    marginBottom: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#e8c27a',
    flex: 1,
  },
  meta: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaBadge: {
    backgroundColor: '#2c1508',
    color: '#a87c4a',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    color: '#a87c4a',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  contratiempoBlock: {
    marginTop: 12,
  },
  contratiempoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  termsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  termChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2c1508',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: '#3d1f0a',
  },
  termText: {
    color: '#d4b080',
    fontSize: 14,
    fontStyle: 'italic',
  },
  notes: {
    marginTop: 16,
    color: '#7a5030',
    fontSize: 13,
    fontStyle: 'italic',
  },
  placeholderContainer: {
    flex: 1,
    backgroundColor: '#1a0a00',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  placeholderTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#a87c4a',
    marginBottom: 8,
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#5a3520',
    marginBottom: 16,
    fontStyle: 'italic',
  },
  placeholderNote: {
    fontSize: 14,
    color: '#5a3520',
    textAlign: 'center',
    lineHeight: 22,
  },
});
