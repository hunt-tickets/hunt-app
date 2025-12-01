import { Stack } from 'expo-router';

export default function AjustesLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#000000',
        },
        headerTintColor: '#FFFFFF',
        headerLargeTitleStyle: {
          color: '#FFFFFF',
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Ajustes',
          headerLargeTitle: true,
        }}
      />
    </Stack>
  );
}
