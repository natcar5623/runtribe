import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../lib/fakeAuth';
import { colors, spacing } from '../lib/theme';

export function AuthScreen() {
  const { signIn } = useAuth();

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.hero}>
        <Text style={styles.logo}>RunTribe</Text>
        <Text style={styles.tagline}>Your running life — all in one place.</Text>
      </View>
      <View style={styles.footer}>
        <PrimaryButton label="Continue with Google" onPress={() => signIn()} />
        <View style={{ height: spacing.md }} />
        <PrimaryButton label="Continue with Apple" onPress={() => signIn()} variant="secondary" />
        <View style={{ height: spacing.md }} />
        <PrimaryButton label="Sign up with email" onPress={() => signIn()} variant="ghost" />
        <Text style={styles.devNote}>
          Dev build · auth is stubbed. Real Supabase auth lands week 3.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 44, fontWeight: '800', color: colors.primary, letterSpacing: -1 },
  tagline: { fontSize: 16, color: colors.inkMuted, marginTop: spacing.md, textAlign: 'center' },
  footer: { paddingBottom: spacing.xxxl },
  devNote: {
    fontSize: 11,
    color: colors.inkLight,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
