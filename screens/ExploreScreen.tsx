import { View, Text, FlatList, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenHeader } from '../components/ScreenHeader';
import { TribeCard } from '../components/TribeCard';
import { EventCard } from '../components/EventCard';
import { mockTribes, mockEvents } from '../lib/mockData';
import { colors, spacing } from '../lib/theme';
import type { MainStackParamList } from '../navigation/types';

export function ExploreScreen() {
  const nav = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <FlatList
        data={mockTribes}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <TribeCard tribe={item} onPress={() => nav.navigate('Tribe', { tribeId: item.id })} />
        )}
        ListHeaderComponent={
          <View>
            <ScreenHeader title="Explore" subtitle="Discover tribes and events near you" />
            <Text style={styles.section}>UPCOMING NEAR YOU</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hScroll}
            >
              {mockEvents.slice(0, 4).map((event) => (
                <View key={event.id} style={styles.hItem}>
                  <EventCard
                    event={event}
                    onPress={() => nav.navigate('EventDetail', { eventId: event.id })}
                  />
                </View>
              ))}
            </ScrollView>
            <Text style={styles.section}>TRIBES</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  section: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  hScroll: { paddingHorizontal: spacing.lg, gap: spacing.md },
  hItem: { width: 280 },
});
