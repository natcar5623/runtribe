import { useState } from 'react';
import { ScrollView, View, Text, Image, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { format } from 'date-fns';
import { Pill } from '../components/Pill';
import { PrimaryButton } from '../components/PrimaryButton';
import { Avatar } from '../components/Avatar';
import { mockEvents, mockUsers } from '../lib/mockData';
import { colors, spacing } from '../lib/theme';
import type { MainStackParamList } from '../navigation/types';

export function EventDetailScreen() {
  const { params } = useRoute<RouteProp<MainStackParamList, 'EventDetail'>>();
  const event = mockEvents.find((e) => e.id === params.eventId);
  const [going, setGoing] = useState(event?.isGoing ?? false);

  if (!event) {
    return (
      <View style={styles.root}>
        <Text style={styles.notFound}>Event not found.</Text>
      </View>
    );
  }

  const dt = new Date(event.startsAt);
  const attendees = mockUsers.slice(0, 4);
  const displayedCount =
    event.attendeeCount + (going && !event.isGoing ? 1 : 0) - (!going && event.isGoing ? 1 : 0);

  return (
    <ScrollView style={styles.root}>
      {event.coverImageUrl ? (
        <Image source={{ uri: event.coverImageUrl }} style={styles.cover} />
      ) : null}
      <View style={styles.body}>
        <Text style={styles.when}>
          {format(dt, 'EEEE, MMMM d')} · {format(dt, 'h:mma').toLowerCase()}
        </Text>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.where}>{event.locationName}</Text>

        <View style={styles.pills}>
          {event.distanceMiles ? <Pill label={`${event.distanceMiles} mi`} /> : null}
          {event.paceLevel ? <Pill label={event.paceLevel} tone="primary" /> : null}
          {event.tribeName ? <Pill label={event.tribeName} /> : null}
        </View>

        <View style={styles.rsvpRow}>
          <Text style={styles.attendeeCount}>{displayedCount} going</Text>
          <PrimaryButton
            label={going ? "You're going" : 'RSVP'}
            onPress={() => setGoing(!going)}
            variant={going ? 'secondary' : 'primary'}
          />
        </View>

        <Text style={styles.section}>WHO'S GOING</Text>
        <View style={styles.avatarRow}>
          {attendees.map((u) => (
            <View key={u.id} style={styles.attendee}>
              <Avatar uri={u.avatarUrl} fallback={u.displayName} size={48} />
              <Text style={styles.attendeeName}>{u.displayName.split(' ')[0]}</Text>
              {u.paceLevel ? <Text style={styles.attendeePace}>{u.paceLevel}</Text> : null}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  cover: { width: '100%', height: 200, backgroundColor: colors.surface },
  body: { padding: spacing.xl },
  when: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink, marginTop: spacing.sm },
  where: { fontSize: 15, color: colors.inkMuted, marginTop: spacing.sm },
  pills: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, flexWrap: 'wrap' },
  rsvpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  attendeeCount: { fontSize: 15, color: colors.ink, fontWeight: '600' },
  section: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  avatarRow: { flexDirection: 'row', gap: spacing.lg },
  attendee: { alignItems: 'center' },
  attendeeName: { fontSize: 12, color: colors.ink, marginTop: 4, fontWeight: '600' },
  attendeePace: { fontSize: 11, color: colors.inkMuted },
  notFound: { padding: spacing.xl, color: colors.inkMuted },
});
