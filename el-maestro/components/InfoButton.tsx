import { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { TERMS } from '../lib/terminology';

interface Props {
  term: string;
}

export default function InfoButton({ term }: Props) {
  const [visible, setVisible] = useState(false);
  const explanation = TERMS[term];

  if (!explanation) return null;

  return (
    <>
      <TouchableOpacity style={styles.button} onPress={() => setVisible(true)}>
        <Text style={styles.icon}>ⓘ</Text>
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => setVisible(false)}
        >
          <View style={styles.sheet}>
            <Text style={styles.term}>{term}</Text>
            <Text style={styles.explanation}>{explanation}</Text>
            <TouchableOpacity style={styles.closeButton} onPress={() => setVisible(false)}>
              <Text style={styles.closeText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 4,
  },
  icon: {
    fontSize: 18,
    color: '#a87c4a',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#2c1508',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 28,
    paddingBottom: 48,
    gap: 12,
  },
  term: {
    fontSize: 22,
    fontWeight: '800',
    color: '#e8c27a',
    fontStyle: 'italic',
  },
  explanation: {
    fontSize: 16,
    color: '#d4b080',
    lineHeight: 24,
  },
  closeButton: {
    marginTop: 8,
    alignSelf: 'center',
  },
  closeText: {
    color: '#a87c4a',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
});
