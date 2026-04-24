import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';

type Props = { label: string; value: string | number };

export function StatItem({ label, value }: Props) {
  return (
    <View style={styles.stat}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { alignItems: 'center', flex: 1 },
  value: { fontSize: 22, fontWeight: '700', color: colors.ink },
  label: {
    fontSize: 11,
    color: colors.inkMuted,
    textTransform: 'uppercase',
    marginTop: 4,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
