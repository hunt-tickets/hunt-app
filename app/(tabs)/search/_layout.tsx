import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { DynamicColorIOS, Text, View } from 'react-native';
import React, { useState } from 'react';

export default function SearchLayout() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: true,
          headerTitle: () => (
            <View style={{ flex: 1, alignItems: 'flex-start', justifyContent: 'center', paddingLeft: 0 }}>
              <Text style={{
                fontSize: 28,
                fontWeight: '700',
                color: '#FFFFFF'
              }}>
                Buscar
              </Text>
            </View>
          ),
          headerLargeTitle: false,
          headerBlurEffect: 'systemMaterial',
          headerTransparent: false,
          headerLeft: () => null,
          headerStyle: {
            backgroundColor: DynamicColorIOS({
              dark: '#000000',
              light: '#FFFFFF'
            }),
          },
          headerTintColor: DynamicColorIOS({
            dark: '#FFFFFF',
            light: '#000000'
          }),
          headerSearchBarOptions: {
            placement: 'automatic',
            placeholder: 'Buscar eventos...',
            hideWhenScrolling: false,
            onChangeText: (event) => {
              const text = event.nativeEvent.text;
              setSearchQuery(text);
            },
            onSearchButtonPress: (event) => {
              const query = event.nativeEvent.text;
              if (query.trim()) {
                router.setParams({ q: query });
              }
            },
            onCancelButtonPress: () => {
              setSearchQuery('');
              router.setParams({ q: '' });
            },
          },
        }}
      />
    </Stack>
  );
}