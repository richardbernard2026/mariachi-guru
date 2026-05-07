import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface Props {
  pageId: string;
}

export default function PatternPlayer({ pageId }: Props) {
  function handlePlay() {
    console.log(`Playing pattern audio for ${pageId}`);
  }

  return (
    <TouchableOpacity style={styles.button} onPress={handlePlay} activeOpacity={0.75}>
      <Text style={styles.label}>▶ Escuchar</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#c8402a',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignSelf: 'flex-start',
    marginTop: 16,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
