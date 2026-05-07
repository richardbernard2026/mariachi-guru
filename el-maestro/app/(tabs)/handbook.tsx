import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import FlipBook from '../../components/FlipBook';
import { HandbookPage } from '../../components/PageTemplate';

import guitarronPages from '../../data/guitarron.json';
import vihujelaPages from '../../data/vihuela.json';
import guitarPages from '../../data/guitar.json';
import violinPages from '../../data/violin.json';
import trumpetPages from '../../data/trumpet.json';

type InstrumentKey = 'guitarron' | 'vihuela' | 'guitar' | 'violin' | 'trumpet';

interface Instrument {
  key: InstrumentKey;
  label: string;
  icon: string;
  pages: HandbookPage[];
}

const INSTRUMENTS: Instrument[] = [
  { key: 'guitarron', label: 'Guitarrón', icon: '🎸', pages: guitarronPages as HandbookPage[] },
  { key: 'vihuela', label: 'Vihuela', icon: '🪕', pages: vihujelaPages as HandbookPage[] },
  { key: 'guitar', label: 'Guitarra', icon: '🎸', pages: guitarPages as HandbookPage[] },
  { key: 'violin', label: 'Violín', icon: '🎻', pages: violinPages as HandbookPage[] },
  { key: 'trumpet', label: 'Trompeta', icon: '🎺', pages: trumpetPages as HandbookPage[] },
];

export default function HandbookScreen() {
  const [activeKey, setActiveKey] = useState<InstrumentKey>('guitarron');

  const active = INSTRUMENTS.find((i) => i.key === activeKey)!;

  return (
    <View style={styles.container}>
      {/* Instrument tab bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
        contentContainerStyle={styles.tabBarContent}
      >
        {INSTRUMENTS.map((inst) => {
          const isActive = inst.key === activeKey;
          return (
            <TouchableOpacity
              key={inst.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setActiveKey(inst.key)}
              activeOpacity={0.7}
            >
              <Text style={styles.tabIcon}>{inst.icon}</Text>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {inst.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* FlipBook for selected instrument */}
      <FlipBook key={activeKey} pages={active.pages} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0a00',
  },
  tabBar: {
    flexGrow: 0,
    backgroundColor: '#120600',
    borderBottomWidth: 1,
    borderBottomColor: '#2c1508',
  },
  tabBarContent: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 4,
  },
  tab: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 2,
  },
  tabActive: {
    backgroundColor: '#2c1508',
    borderBottomWidth: 2,
    borderBottomColor: '#c8402a',
  },
  tabIcon: {
    fontSize: 20,
  },
  tabLabel: {
    fontSize: 12,
    color: '#5a3520',
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#e8c27a',
  },
});
