import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Iniciar Sesión</Text>
      <Text style={styles.sub}>Fase 3 — Supabase auth próximamente</Text>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>← Volver</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0a00',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#e8c27a',
    marginBottom: 12,
  },
  sub: {
    fontSize: 15,
    color: '#5a3520',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  backButton: {
    marginTop: 32,
  },
  backText: {
    color: '#a87c4a',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});
