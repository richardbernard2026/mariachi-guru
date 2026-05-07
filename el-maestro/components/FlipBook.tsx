import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PagerView from 'react-native-pager-view';

import PageTemplate, { HandbookPage } from './PageTemplate';

interface Props {
  pages: HandbookPage[];
}

export default function FlipBook({ pages }: Props) {
  const pagerRef = useRef<PagerView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (pages.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No hay páginas disponibles</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => setCurrentIndex(e.nativeEvent.position)}
      >
        {pages.map((page) => (
          <View key={page.id} style={styles.page}>
            <PageTemplate page={page} />
          </View>
        ))}
      </PagerView>

      {/* Page indicator dots */}
      <View style={styles.dots}>
        {pages.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === currentIndex && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: '#1a0a00',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3d1f0a',
  },
  dotActive: {
    backgroundColor: '#c8402a',
    width: 20,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a0a00',
  },
  emptyText: {
    color: '#5a3520',
    fontSize: 16,
  },
});
