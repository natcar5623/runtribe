import { View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { format, isToday, isTomorrow } from 'date-fns';
import { Pill } from './Pill';
import { colors, radius, spacing } from '../lib/theme';
import type { MockEvent } from '../lib/mockData';

type Props = { event: MockEvent; onPress: () => void };

export function EventCard({ event, onPress }: Props) {
  const dt = new Date(event.startsAt);
  const dayLabel = isToday(dt) ? 'Today' : isTomorrow(dt) ? 'Tomorrow' : format(dt, 'EEE, MMM d');
  const timeLabel = format(dt, 'h:mma').toLowerCase();

  return (
    <Pressable onPress={onPress} style={styles.card}>
      {event.coverImageUrl ? (
        <Image source={{ uri: event.coverImageUrl }} style={styles.cover} />
      ) : null}
      <View style={styles.body}>
        <Text style={styles.when}>{dayLabel} · {timeLabel}</Text>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.where}>{event.locationName}</Text>
        <View style={styles.pills}>
          {event.distanceMiles ? <Pill label={`${event.distanceMiles} mi`} /> : null}
          {event.paceLevel ? <Pill label={event.paceLevel} tone="primary" /> : null}
          {event.tribeName ? <Pill label={event.tribeName} /> : null}
        </View>
        <View style={styles.footer}>
          <Text style={styles.attendees}>{event.attendeeCount} going</Text>
          {event.isGoing ? <Pill label="You're in" tone="success" /> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cover: { width: '100%', height: 120, backgroundColor: colors.surface },
  body: { padding: spacing.lg },
  when: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  where: { fontSize: 13, color: colors.inkMuted, marginBottom: spacing.md },
  pills: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: spacing.md },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  attendees: { fontSize: 13, color: colors.inkMuted },
});
