import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Pressable,

  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface WelcomeSplashProps {
  onContinue: () => void;
}

const HIGHLIGHTS: readonly { title: string; subtitle: string }[] = [
  {
    title: 'Modern Infrastructure',
    subtitle: 'Well-maintained equipment for comfortable & effective workouts',
  },
  {
    title: 'Dedicated Female Section',
    subtitle: 'Separate, safe & inclusive workout space for women',
  },
  {
    title: 'Expert Trainer Guidance',
    subtitle: 'Personalized support to help members reach fitness goals',
  },
  {
    title: 'Clean & Sanitized Space',
    subtitle: 'Strict hygiene standards & affordable membership plans',
  },
];

export function WelcomeSplash({ onContinue }: WelcomeSplashProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={[
            styles.heroCard,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <View style={styles.logoRing}>
            <Image
              source={require('../../assets/bravo-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.welcomeTag}>WELCOME TO</Text>
          <Text style={styles.gymTitle}>BRAVO-2 GYM</Text>
          <Text style={styles.location}>Nehru Nagar, MIG Main Road • Indore</Text>
        </Animated.View>

        <View style={styles.aboutCard}>
          <Text style={styles.sectionTitle}>About Bravo 2 Gym</Text>
          <Text style={styles.aboutText}>
            Our gym is known for its good infrastructure and well-maintained equipment,
            ensuring a comfortable and effective workout experience. Members value the
            guidance and support provided by our trainers to achieve their fitness goals.
          </Text>
          <Text style={[styles.aboutText, { marginTop: 8 }]}>
            We offer separate sections for females, creating an inclusive workout space
            with affordable membership options and strict cleanliness and hygiene standards.
          </Text>

          <View style={styles.grid}>
            {HIGHLIGHTS.map((item) => (
              <View key={item.title} style={styles.highlightBox}>
                <Text style={styles.highlightTitle}>{item.title}</Text>
                <Text style={styles.highlightSub}>{item.subtitle}</Text>
              </View>
            ))}
          </View>
        </View>

        <Pressable style={styles.enterBtn} onPress={onContinue}>
          <Text style={styles.enterBtnText}>Open Gym Dashboard →</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#183D8F' },
  scrollContent: { padding: 20, gap: 16, paddingBottom: 32 },
  heroCard: { alignItems: 'center', paddingTop: 10 },
  logoRing: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#fff',
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  logo: { width: 136, height: 136, borderRadius: 68 },
  welcomeTag: { color: '#93C5FD', fontSize: 12, fontWeight: '800', letterSpacing: 2, marginTop: 14 },
  gymTitle: { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  location: { color: '#DBEAFE', fontSize: 12, marginTop: 2 },
  aboutCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#183D8F', marginBottom: 4 },
  aboutText: { fontSize: 13, lineHeight: 19, color: '#374151' },
  grid: { marginTop: 10, gap: 8 },
  highlightBox: {
    backgroundColor: '#EFF6FF',
    borderLeftWidth: 3,
    borderLeftColor: '#183D8F',
    padding: 10,
    borderRadius: 8,
  },
  highlightTitle: { fontSize: 13, fontWeight: '700', color: '#1E3A8A' },
  highlightSub: { fontSize: 12, color: '#4B5563', marginTop: 2 },
  enterBtn: {
    backgroundColor: '#FACC15',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  enterBtnText: { color: '#111827', fontSize: 16, fontWeight: '900' },
});
