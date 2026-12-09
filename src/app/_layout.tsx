import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#3B2416' },
          headerTintColor: '#FFF8EE',
          headerTitleStyle: { fontWeight: '700' },
        }}>
        <Stack.Screen name="index" options={{ title: 'Katalog Kopi Aceh' }} />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
