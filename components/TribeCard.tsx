import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Avatar } from './Avatar';
import { Pill } from './Pill';
import { colors, spacing } from '../lib/theme';
import type { MockTribe } from '../lib/mockData';

type Props = { tribe: MockTribe; onPress: () => void };

export function TribeCard({ tribe, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Avatar uri={tribe.avatarUrl} fallback={tribe.name} size={56} />
      <View style={styles.body}>
        <Text style={styles.name}>{tribe.name}</Text>
        <Text style={styles.meta}>{tribe.city} · {tribe.memberCount} members</Text>
        <Text style={styles.desc} numberOfLines={1}>{tribe.description}</Text>
      </View>
      {tribe.isMember ? <Pill label="Joined" tone="success" /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  body: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: colors.ink },
  meta: { fontSize: 12, color: colors.inkMuted, marginTop: 2 },
  desc: { fontSize: 13, color: colors.inkMuted, marginTop: 4 },
});
