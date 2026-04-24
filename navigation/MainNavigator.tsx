import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainTabs } from './MainTabs';
import { TribeScreen } from '../screens/TribeScreen';
import { EventDetailScreen } from '../screens/EventDetailScreen';
import { colors } from '../lib/theme';
import type { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.ink,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { fontSize: 16, fontWeight: '600' },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Tribe" component={TribeScreen} options={{ title: '' }} />
      <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}
