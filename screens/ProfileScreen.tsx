import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../lib/fakeAuth';
import { Avatar } from '../components/Avatar';
import { StatItem } from '../components/StatItem';
import { Pill } from '../components/Pill';
import { PrimaryButton } from '../components/PrimaryButton';
import { mockCurrentUserStats, mockTribes, mockPosts } from '../lib/mockData';
import { colors, spacing } from '../lib/theme';
import type { MainStackParamList } from '../navigation/types';

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const nav = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  if (!user) return null;

  const joinedTribes = mockTribes.filter((t) => t.isMember);
  const myRecentPosts = mockPosts.slice(0, 2);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView>
        <View style={styles.header}>
          <Avatar uri={user.avatarUrl} fallback={user.displayName} size={88} />
          <Text style={styles.name}>{user.displayName}</Text>
          <Text style={styles.handle}>@{user.handle}</Text>
          {user.city || user.paceLevel ? (
            <View style={styles.metaRow}>
              {user.city ? <Pill label={user.city} /> : null}
              {user.paceLevel ? <Pill label={user.paceLevel} tone="primary" /> : null}
            </View>
          ) : null}
        </View>

        <View style={styles.statsCard}>
          <StatItem label="Day streak" value={mockCurrentUserStats.streakDays} />
          <StatItem label="Miles" value={mockCurrentUserStats.totalMiles.toFixed(0)} />
          <StatItem label="Tribes" value={mockCurrentUserStats.tribesCount} />
          <StatItem label="Events" value={mockCurrentUserStats.eventsAttendedCount} />
        </View>

        <Text style={styles.section}>YOUR TRIBES</Text>
        {joinedTribes.length === 0 ? (
          <Text style={styles.empty}>You haven't joined any tribes yet.</Text>
        ) : (
          joinedTribes.map((t) => (
            <View
              key={t.id}
              style={styles.row}
              onStartShouldSetResponder={() => {
                nav.navigate('Tribe', { tribeId: t.id });
                return true;
              }}
            >
              <Avatar uri={t.avatarUrl} fallback={t.name} size={36} />
              <Text style={styles.rowText}>{t.name}</Text>
            </View>
          ))
        )}

        <Text style={styles.section}>RECENT POSTS</Text>
        {myRecentPosts.map((p) => (
          <View key={p.id} style={styles.postRow}>
            <Text style={styles.postType}>{p.postType.replace('_', ' ')}</Text>
            <Text style={styles.postBody} numberOfLines={2}>
              {p.body}
            </Text>
          </View>
        ))}

        <View style={styles.signoutWrap}>
          <PrimaryButton label="Sign out" onPress={signOut} variant="secondary" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: { fontSize: 22, fontWeight: '700', color: colors.ink, marginTop: spacing.md },
  handle: { fontSize: 14, color: colors.inkMuted, marginTop: 2 },
  metaRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  statsCard: {
    flexDirection: 'row',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  section: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { fontSize: 15, color: colors.ink },
  empty: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    color: colors.inkMuted,
    fontSize: 14,
  },
  postRow: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  postType: {
    fontSize: 11,
    color: colors.primary,
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  postBody: { fontSize: 14, color: colors.ink, marginTop: 4 },
  signoutWrap: { padding: spacing.xl },
});
