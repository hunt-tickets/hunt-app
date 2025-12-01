import '../polyfills';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  SourceSans3_200ExtraLight,
  SourceSans3_300Light,
  SourceSans3_400Regular,
  SourceSans3_500Medium,
  SourceSans3_600SemiBold,
  SourceSans3_700Bold,
} from '@expo-google-fonts/source-sans-3';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { NovuProvider, useNovu } from '@novu/react-native';
import { usePushNotifications } from '../hooks/usePushNotifications';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Component to register device token with Novu
function NovuTokenRegistration({ expoPushToken }: { expoPushToken?: string }) {
  const { novu } = useNovu();

  useEffect(() => {
    const registerDeviceToken = async () => {
      if (expoPushToken && novu) {
        try {
          console.log('📱 Expo Push Token obtained:', expoPushToken);

          // Verify token format
          if (!expoPushToken.startsWith('ExponentPushToken[')) {
            console.warn('⚠️ Token format might be incorrect. Expected: ExponentPushToken[...]');
          }

          console.log('🔄 Registering device token with Novu...');

          // Update subscriber credentials with Expo push token
          // Using the exact integrationIdentifier from your Novu dashboard
          await novu.subscribers.credentials.update({
            providerId: 'expo',
            integrationIdentifier: '691dfc548c2b69ef5939e582',
            credentials: {
              deviceTokens: [expoPushToken],
            },
          });

          console.log('✅ Device token registered successfully with Novu');
          console.log('📋 Subscriber ID: 68a76f00064b1af91d46c3f5');
          console.log('🔗 Integration ID: 691dfc548c2b69ef5939e582');

          // Verify that the token was saved (optional - for debugging)
          if (__DEV__) {
            console.log('🔍 Token registration complete. Check Novu dashboard Activity Feed for confirmation.');
          }
        } catch (error) {
          console.error('❌ Error registering device token with Novu:', error);
          if (error instanceof Error) {
            console.error('Error details:', error.message);
          }
        }
      }
    };

    registerDeviceToken();
  }, [expoPushToken, novu]);

  return null;
}

function AppContent() {
  const { theme } = useTheme();
  const { isAuthenticated, loading, user } = useAuth();
  const { expoPushToken, notification, error } = usePushNotifications();

  useEffect(() => {
    if (expoPushToken) {
      console.log('Push notification token:', expoPushToken);
    }
  }, [expoPushToken]);

  useEffect(() => {
    if (error) {
      console.error('Push notification error:', error);
    }
  }, [error]);

  useEffect(() => {
    if (notification) {
      console.log('Received notification:', notification);
    }
  }, [notification]);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background
      }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const content = (
    <>
      <StatusBar
        style={theme.isDark ? "light" : "dark"}
        backgroundColor={theme.colors.background}
        translucent
      />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="event/[id]" />
        <Stack.Screen name="manage-events" options={{ headerShown: false }} />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="vender-tickets" options={{ headerShown: false }} />
        <Stack.Screen
          name="scanner"
          options={{
            title: 'Escáner de Tickets',
            headerShown: true,
            headerStyle: {
              backgroundColor: 'transparent',
            },
            headerTintColor: '#ffffff',
            headerTitleStyle: {
              fontWeight: '700',
              fontSize: 18,
            },
            headerTransparent: true,
            headerBlurEffect: 'systemUltraThinMaterialDark',
            headerBackTitle: '',
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
      </Stack>
    </>
  );

  return (
    <NovuProvider
      applicationIdentifier="ITC4-_pRiAIG"
      subscriber="68a76f00064b1af91d46c3f5"
    >
      <NovuTokenRegistration expoPushToken={expoPushToken} />
      {content}
    </NovuProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SourceSans3_200ExtraLight,
    SourceSans3_300Light,
    SourceSans3_400Regular,
    SourceSans3_500Medium,
    SourceSans3_600SemiBold,
    SourceSans3_700Bold,
    'LOT': require('../assets/fonts/LOT.otf'),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded) {
    return null; // Don't render anything until fonts are loaded
  }

  if (error) {
    // If there's an error loading fonts, we can still proceed but log it
    console.warn('Font loading error:', error);
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}