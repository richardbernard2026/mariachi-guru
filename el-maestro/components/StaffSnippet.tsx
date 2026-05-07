import { Image, StyleSheet, Text, View } from 'react-native';

interface Props {
  imagePath?: string;  // value from page.staff_notation_image — drop real path here later
  instrument: string;
  style: string;
}

export default function StaffSnippet({ imagePath, instrument, style }: Props) {
  if (imagePath) {
    // When a real notation image is available, resolve it from the assets/notation folder.
    // Image sources must be static requires in Metro; dynamic paths are not supported.
    // Replace this placeholder with the correct require() call when images are added.
    return (
      <View style={styles.imageContainer}>
        <Text style={styles.imagePlaceholder}>
          🎼  [{imagePath}]
        </Text>
        <Text style={styles.caption}>{instrument} · {style}</Text>
      </View>
    );
  }

  return (
    <View style={styles.placeholder}>
      <Text style={styles.icon}>🎼</Text>
      <Text style={styles.title}>Staff notation coming soon</Text>
      <Text style={styles.subtitle}>{instrument} · {style}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#2c1508',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3d1f0a',
    borderStyle: 'dashed',
    gap: 8,
  },
  icon: {
    fontSize: 36,
  },
  title: {
    fontSize: 15,
    color: '#a87c4a',
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    color: '#5a3520',
    fontStyle: 'italic',
  },
  imageContainer: {
    backgroundColor: '#2c1508',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3d1f0a',
    gap: 8,
  },
  imagePlaceholder: {
    fontSize: 14,
    color: '#5a3520',
    fontFamily: 'monospace',
  },
  caption: {
    fontSize: 12,
    color: '#5a3520',
    fontStyle: 'italic',
  },
});
