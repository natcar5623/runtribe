import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../lib/theme';

type Tone = 'default' | 'primary' | 'success' | 'warn';

type Props = { label: string; tone?: Tone };

const toneBg: Record<Tone, string> = {
  default: colors.surface,
  primary: colors.primaryTint,
  success: colors.successTint,
  warn: colors.warnTint,
};

const toneText: Record<Tone, string> = {
  default: colors.inkMuted,
  primary: colors.primaryDark,
  success: colors.successInk,
  warn: colors.warnInk,
};

export function Pill({ label, tone = 'default' }: Props) {
  return (
    <View style={[styles.pill, { backgroundColor: toneBg[tone] }]}>
      <Text style={[styles.label, { color: toneText[tone] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  label: { fontSize: 12, fontWeight: '600' },
});
