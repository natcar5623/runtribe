import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import { Avatar } from './Avatar';
import { colors, radius, spacing } from '../lib/theme';
import type { MockPost } from '../lib/mockData';

type Props = { post: MockPost; onToggleLike: (id: string) => void };

export function PostCard({ post, onToggleLike }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Avatar uri={post.author.avatarUrl} fallback={post.author.displayName} size={40} />
        <View style={styles.headerText}>
          <Text style={styles.displayName}>{post.author.displayName}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            @{post.author.handle}
            {post.tribeName ? ` · ${post.tribeName}` : ''}
          </Text>
        </View>
        <Text style={styles.timeAgo}>
          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: false })}
        </Text>
      </View>

      {post.body ? <Text style={styles.body}>{post.body}</Text> : null}

      {post.postType === 'run_recap' && post.runRecap ? (
        <View style={styles.runStats}>
          <Stat label="Distance" value={`${post.runRecap.distanceMiles.toFixed(1)} mi`} />
          <Stat label="Pace" value={formatPace(post.runRecap.paceSecondsPerMile)} />
          <Stat label="Time" value={formatDuration(post.runRecap.durationSeconds)} />
        </View>
      ) : null}

      {post.postType === 'milestone' ? (
        <View style={styles.milestone}>
          <Text style={styles.milestoneText}>🏆 Milestone</Text>
        </View>
      ) : null}

      {post.mediaUrls?.[0] ? (
        <Image source={{ uri: post.mediaUrls[0] }} style={styles.media} />
      ) : null}

      <View style={styles.actions}>
        <Pressable onPress={() => onToggleLike(post.id)} style={styles.actionBtn} hitSlop={8}>
          <Text style={[styles.actionText, post.likedByMe && styles.actionTextActive]}>
            {post.likedByMe ? '♥' : '♡'}  {post.likeCount}
          </Text>
        </Pressable>
        <View style={styles.actionBtn}>
          <Text style={styles.actionText}>💬  {post.commentCount}</Text>
        </View>
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function formatPace(secondsPerMile: number): string {
  const m = Math.floor(secondsPerMile / 60);
  const s = Math.round(secondsPerMile % 60);
  return `${m}:${s.toString().padStart(2, '0')}/mi`;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  headerText: { flex: 1, marginLeft: spacing.md },
  displayName: { fontSize: 15, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 12, color: colors.inkMuted, marginTop: 2 },
  timeAgo: { fontSize: 12, color: colors.inkLight },
  body: { fontSize: 15, color: colors.ink, lineHeight: 22, marginBottom: spacing.md },
  runStats: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  statLabel: {
    fontSize: 11,
    color: colors.inkMuted,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  statValue: { fontSize: 18, fontWeight: '700', color: colors.ink },
  milestone: {
    backgroundColor: colors.warnTint,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    alignSelf: 'flex-start',
  },
  milestoneText: { fontSize: 13, color: colors.warnInk, fontWeight: '600' },
  media: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  actions: { flexDirection: 'row', gap: spacing.xl },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionText: { fontSize: 14, color: colors.inkMuted },
  actionTextActive: { color: colors.primary, fontWeight: '600' },
});
