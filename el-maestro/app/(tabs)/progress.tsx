import { StyleSheet, Text, View } from 'react-native';

export default function ProgressScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Progreso</Text>
      <Text style={styles.sub}>Fase 2 — Próximamente</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0a00',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e8c27a',
  },
  sub: {
    fontSize: 14,
    color: '#5a3520',
    marginTop: 8,
    fontStyle: 'italic',
  },
});
