import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../lib/fakeAuth';
import { AuthScreen } from '../screens/AuthScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { MainNavigator } from './MainNavigator';

const AuthStack = createNativeStackNavigator();
const OnbStack = createNativeStackNavigator();

export function RootNavigator() {
  const { user } = useAuth();

  if (!user) {
    return (
      <AuthStack.Navigator screenOptions={{ headerShown: false }}>
        <AuthStack.Screen name="Login" component={AuthScreen} />
      </AuthStack.Navigator>
    );
  }

  if (!user.onboarded) {
    return (
      <OnbStack.Navigator screenOptions={{ headerShown: false }}>
        <OnbStack.Screen name="Onboarding" component={OnboardingScreen} />
      </OnbStack.Navigator>
    );
  }

  return <MainNavigator />;
}
