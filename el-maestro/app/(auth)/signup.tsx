import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type Role = 'student' | 'director' | 'personal';

interface RoleCard {
  role: Role;
  icon: string;
  title: string;
  description: string;
}

const ROLE_CARDS: RoleCard[] = [
  {
    role: 'student',
    icon: '🎓',
    title: 'Estudiante',
    description: 'Learn mariachi styles, track your progress, and build your skills.',
  },
  {
    role: 'director',
    icon: '🎼',
    title: 'Director / Maestro',
    description: 'Manage your ensemble, assign parts, and coordinate gig logistics.',
  },
  {
    role: 'personal',
    icon: '🎵',
    title: 'Uso Personal',
    description: 'Explore styles and practice tools at your own pace, no ensemble needed.',
  },
];

export default function SignupScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<Role | null>(null);

  async function handleContinue() {
    if (!selected) return;
    await AsyncStorage.setItem('userRole', selected);
    router.replace('/(tabs)/handbook');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>¿Cómo usarás El Maestro?</Text>
      <Text style={styles.subheading}>Elige tu perfil para continuar</Text>

      <View style={styles.cards}>
        {ROLE_CARDS.map((card) => {
          const isSelected = selected === card.role;
          return (
            <TouchableOpacity
              key={card.role}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelected(card.role)}
              activeOpacity={0.8}
            >
              <Text style={styles.cardIcon}>{card.icon}</Text>
              <Text style={[styles.cardTitle, isSelected && styles.cardTitleSelected]}>
                {card.title}
              </Text>
              <Text style={styles.cardDescription}>{card.description}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.continueButton, !selected && styles.continueButtonDisabled]}
        onPress={handleContinue}
        disabled={!selected}
      >
        <Text style={styles.continueButtonText}>Continuar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0a00',
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#e8c27a',
    textAlign: 'center',
  },
  subheading: {
    fontSize: 15,
    color: '#a87c4a',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  cards: {
    flex: 1,
    gap: 16,
  },
  card: {
    backgroundColor: '#2c1508',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#3d1f0a',
    alignItems: 'center',
  },
  cardSelected: {
    borderColor: '#c8402a',
    backgroundColor: '#3d1208',
  },
  cardIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e8c27a',
    marginBottom: 6,
  },
  cardTitleSelected: {
    color: '#fff',
  },
  cardDescription: {
    fontSize: 14,
    color: '#a87c4a',
    textAlign: 'center',
    lineHeight: 20,
  },
  continueButton: {
    backgroundColor: '#c8402a',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  continueButtonDisabled: {
    backgroundColor: '#5a2010',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
