import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>🎺 El Maestro</Text>
      <Text style={styles.sub}>Your school of mariachi</Text>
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
    fontSize: 32,
    fontWeight: '800',
    color: '#e8c27a',
  },
  sub: {
    fontSize: 16,
    color: '#a87c4a',
    marginTop: 8,
    fontStyle: 'italic',
  },
});
