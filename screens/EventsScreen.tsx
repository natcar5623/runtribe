import { FlatList, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EventCard } from '../components/EventCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { mockEvents } from '../lib/mockData';
import { colors, spacing } from '../lib/theme';
import type { MainStackParamList } from '../navigation/types';

export function EventsScreen() {
  const nav = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <FlatList
        data={mockEvents}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <EventCard
              event={item}
              onPress={() => nav.navigate('EventDetail', { eventId: item.id })}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        contentContainerStyle={{ paddingBottom: spacing.xxxl }}
        ListHeaderComponent={
          <ScreenHeader title="Events" subtitle="Upcoming local runs and races" />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  cardWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
});
