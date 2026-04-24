import { useState } from 'react';
import { ScrollView, View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { Avatar } from '../components/Avatar';
import { PrimaryButton } from '../components/PrimaryButton';
import { PostCard } from '../components/PostCard';
import { EventCard } from '../components/EventCard';
import { mockTribes, mockEvents, mockPosts, mockUsers } from '../lib/mockData';
import { colors, spacing } from '../lib/theme';
import type { MainStackParamList } from '../navigation/types';

type Tab = 'feed' | 'events' | 'members';

export function TribeScreen() {
  const { params } = useRoute<RouteProp<MainStackParamList, 'Tribe'>>();
  const nav = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const tribe = mockTribes.find((t) => t.id === params.tribeId);
  const [tab, setTab] = useState<Tab>('feed');
  const [joined, setJoined] = useState(tribe?.isMember ?? false);
  const [posts, setPosts] = useState(
    mockPosts.filter((p) => p.tribeName === tribe?.name),
  );

  if (!tribe) {
    return (
      <View style={styles.root}>
        <Text style={styles.notFound}>Tribe not found.</Text>
      </View>
    );
  }

  const events = mockEvents.filter((e) => e.tribeId === tribe.id);
  const members = mockUsers.slice(0, Math.min(mockUsers.length, 4));

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likeCount: p.likeCount + (p.likedByMe ? -1 : 1),
            }
          : p,
      ),
    );
  };

  return (
    <ScrollView style={styles.root}>
      {tribe.coverImageUrl ? (
        <Image source={{ uri: tribe.coverImageUrl }} style={styles.cover} />
      ) : null}
      <View style={styles.header}>
        <Avatar uri={tribe.avatarUrl} fallback={tribe.name} size={72} />
        <Text style={styles.name}>{tribe.name}</Text>
        <Text style={styles.meta}>
          {tribe.city} · {tribe.memberCount + (joined && !tribe.isMember ? 1 : 0)} members
        </Text>
        <Text style={styles.desc}>{tribe.description}</Text>
        <View style={styles.joinWrap}>
          <PrimaryButton
            label={joined ? 'Leave tribe' : 'Join tribe'}
            onPress={() => setJoined(!joined)}
            variant={joined ? 'secondary' : 'primary'}
          />
        </View>
      </View>

      <View style={styles.tabs}>
        {(['feed', 'events', 'members'] as Tab[]).map((t) => {
          const active = tab === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {t.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'feed' &&
        (posts.length === 0 ? (
          <Text style={styles.empty}>No posts yet.</Text>
        ) : (
          posts.map((p) => <PostCard key={p.id} post={p} onToggleLike={toggleLike} />)
        ))}

      {tab === 'events' &&
        (events.length === 0 ? (
          <Text style={styles.empty}>No upcoming events.</Text>
        ) : (
          events.map((e) => (
            <View key={e.id} style={styles.eventWrap}>
              <EventCard
                event={e}
                onPress={() => nav.navigate('EventDetail', { eventId: e.id })}
              />
            </View>
          ))
        ))}

      {tab === 'members' &&
        members.map((m) => (
          <View key={m.id} style={styles.memberRow}>
            <Avatar uri={m.avatarUrl} fallback={m.displayName} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.memberName}>{m.displayName}</Text>
              <Text style={styles.memberMeta}>
                @{m.handle}
                {m.paceLevel ? ` · ${m.paceLevel}` : ''}
              </Text>
            </View>
          </View>
        ))}
    </ScrollView>
  );
}

// Satisfies react-nav types when wiring
export type TribeScreenProps = NativeStackScreenProps<MainStackParamList, 'Tribe'>;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  cover: { width: '100%', height: 140, backgroundColor: colors.surface },
  header: { alignItems: 'center', padding: spacing.xl, marginTop: -36 },
  name: { fontSize: 22, fontWeight: '700', color: colors.ink, marginTop: spacing.md },
  meta: { fontSize: 13, color: colors.inkMuted, marginTop: 4 },
  desc: { fontSize: 14, color: colors.ink, textAlign: 'center', marginTop: spacing.md },
  joinWrap: { marginTop: spacing.lg, alignSelf: 'stretch' },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.primary },
  tabLabel: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '700',
    letterSpacing: 1,
  },
  tabLabelActive: { color: colors.primary },
  empty: { padding: spacing.xl, textAlign: 'center', color: colors.inkMuted },
  eventWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  memberName: { fontSize: 15, fontWeight: '600', color: colors.ink },
  memberMeta: { fontSize: 12, color: colors.inkMuted, marginTop: 2 },
  notFound: { padding: spacing.xl, color: colors.inkMuted },
});
