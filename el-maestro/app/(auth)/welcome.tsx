import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import { useDevBypass } from '../../hooks/useDevBypass';

export default function WelcomeScreen() {
  const router = useRouter();
  const { isDevMode, onLogoTap } = useDevBypass();

  useEffect(() => {
    if (isDevMode) {
      router.replace('/(tabs)/handbook');
    }
  }, [isDevMode, router]);

  return (
    <View style={styles.container}>
      <TouchableWithoutFeedback onPress={onLogoTap}>
        <View style={styles.logoArea}>
          <Text style={styles.logoText}>🎺</Text>
          <Text style={styles.appName}>El Maestro</Text>
          <Text style={styles.tagline}>La escuela del mariachi</Text>
        </View>
      </TouchableWithoutFeedback>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push('/(auth)/signup')}
        >
          <Text style={styles.primaryButtonText}>Crear Cuenta</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.secondaryButtonText}>Iniciar Sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.ghostButton}
          onPress={() => router.replace('/(tabs)/handbook')}
        >
          <Text style={styles.ghostButtonText}>Explorar sin cuenta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0a00',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  logoArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 72,
    marginBottom: 16,
  },
  appName: {
    fontSize: 40,
    fontWeight: '800',
    color: '#e8c27a',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: '#a87c4a',
    marginTop: 8,
    fontStyle: 'italic',
  },
  buttons: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#c8402a',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e8c27a',
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#e8c27a',
    fontSize: 18,
    fontWeight: '600',
  },
  ghostButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  ghostButtonText: {
    color: '#a87c4a',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
});
