import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/HomeScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { PostScreen } from '../screens/PostScreen';
import { EventsScreen } from '../screens/EventsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { colors } from '../lib/theme';
import type { MainTabsParamList } from './types';

const Tab = createBottomTabNavigator<MainTabsParamList>();

const icon = (glyph: string) => ({ color, size }: { color: string; size: number }) =>
  <Text style={{ fontSize: size, color }}>{glyph}</Text>;

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home', tabBarIcon: icon('●') }} />
      <Tab.Screen name="ExploreTab" component={ExploreScreen} options={{ title: 'Explore', tabBarIcon: icon('◎') }} />
      <Tab.Screen name="PostTab" component={PostScreen} options={{ title: 'Post', tabBarIcon: icon('✚') }} />
      <Tab.Screen name="EventsTab" component={EventsScreen} options={{ title: 'Events', tabBarIcon: icon('▤') }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile', tabBarIcon: icon('◈') }} />
    </Tab.Navigator>
  );
}
