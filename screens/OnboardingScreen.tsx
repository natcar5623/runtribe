import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { TribeCard } from '../components/TribeCard';
import { useAuth, type PaceLevel } from '../lib/fakeAuth';
import { mockTribes } from '../lib/mockData';
import { colors, spacing, radius } from '../lib/theme';

const paceLevels: { key: PaceLevel; label: string; sub: string }[] = [
  { key: 'casual', label: 'Casual', sub: '11:00+ /mi' },
  { key: 'moderate', label: 'Moderate', sub: '9:00–11:00 /mi' },
  { key: 'fast', label: 'Fast', sub: '7:00–9:00 /mi' },
  { key: 'elite', label: 'Elite', sub: '< 7:00 /mi' },
];

export function OnboardingScreen() {
  const { completeOnboarding } = useAuth();
  const [step, setStep] = useState(0);
  const [city, setCity] = useState('');
  const [pace, setPace] = useState<PaceLevel | null>(null);
  const [joinedTribeId, setJoinedTribeId] = useState<string | null>(null);

  const nextDisabled =
    (step === 0 && city.trim().length === 0) ||
    (step === 1 && pace === null);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step {step + 1} of 3</Text>

        {step === 0 && (
          <>
            <Text style={styles.title}>Where do you run?</Text>
            <Text style={styles.sub}>We'll show you tribes and events nearby.</Text>
            <TextInput
              placeholder="City, e.g. Brooklyn, NY"
              placeholderTextColor={colors.inkLight}
              value={city}
              onChangeText={setCity}
              style={styles.input}
            />
          </>
        )}

        {step === 1 && (
          <>
            <Text style={styles.title}>What's your pace?</Text>
            <Text style={styles.sub}>You can change this anytime.</Text>
            {paceLevels.map((p) => (
              <Pressable
                key={p.key}
                onPress={() => setPace(p.key)}
                style={[styles.paceRow, pace === p.key && styles.paceRowActive]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.paceLabel}>{p.label}</Text>
                  <Text style={styles.paceSub}>{p.sub}</Text>
                </View>
                {pace === p.key ? <Text style={styles.check}>✓</Text> : null}
              </Pressable>
            ))}
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.title}>Join your first tribe</Text>
            <Text style={styles.sub}>Tribes are where the feed comes alive.</Text>
            {mockTribes.slice(0, 3).map((t) => (
              <Pressable
                key={t.id}
                onPress={() => setJoinedTribeId(joinedTribeId === t.id ? null : t.id)}
                style={[
                  styles.tribeWrap,
                  joinedTribeId === t.id && styles.tribeWrapActive,
                ]}
              >
                <TribeCard tribe={t} onPress={() => setJoinedTribeId(joinedTribeId === t.id ? null : t.id)} />
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {step < 2 ? (
          <PrimaryButton
            label="Next"
            onPress={() => setStep(step + 1)}
            disabled={nextDisabled}
          />
        ) : (
          <PrimaryButton
            label="Finish"
            onPress={() => {
              if (pace) completeOnboarding({ city: city.trim(), paceLevel: pace });
            }}
            disabled={pace === null}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  step: {
    fontSize: 12,
    color: colors.inkLight,
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: 1,
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink, marginTop: spacing.sm },
  sub: { fontSize: 14, color: colors.inkMuted, marginTop: spacing.sm, marginBottom: spacing.xl },
  input: {
    height: 56,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    fontSize: 16,
    color: colors.ink,
  },
  paceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  paceRowActive: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  paceLabel: { fontSize: 16, fontWeight: '600', color: colors.ink },
  paceSub: { fontSize: 13, color: colors.inkMuted, marginTop: 2 },
  check: { fontSize: 20, color: colors.primary, fontWeight: '700' },
  tribeWrap: {
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  tribeWrapActive: { borderColor: colors.primary },
  footer: {
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
