import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import DatabaseGate from '../components/DatabaseGate';
import { DatabaseProvider } from '../contexts/DatabaseContext';

export default function RootLayout() {
  return (
    <DatabaseProvider>
      <StatusBar style="dark" />
      <DatabaseGate>
        <Stack screenOptions={{ headerTransparent: false, headerBackTitle: 'Карта' }}>
          <Stack.Screen name="index" options={{ headerShown: false, title: 'Карта' }} />
          <Stack.Screen name="marker/[id]" options={{ title: 'Метка' }} />
        </Stack>
      </DatabaseGate>
    </DatabaseProvider>
  );
}
