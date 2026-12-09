import '../../global.css';

import { Stack } from 'expo-router';
import { colors } from '@/ui/theme';

// Root Stack: the tabs are one screen, and detail screens (e.g. a habit) push on top of them.
export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.accent,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="habit/[id]" options={{ headerBackTitle: 'Back' }} />
    </Stack>
  );
}
