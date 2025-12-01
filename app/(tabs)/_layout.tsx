import { Tabs, useRouter, useSegments } from 'expo-router';
import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';
import { DynamicColorIOS } from 'react-native';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { AnimatedTabBar } from '../../components/animated-tab-bar';
import { useScrollAnimation } from '../../hooks/use-scroll-animation';
import { FontFamily } from '../../constants/fonts';
import React, { createContext, useContext, useState } from 'react';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { HomeIcon, ChatIcon, SettingsIcon } from '../../components/minimal-icons';

const ScrollContext = createContext<ReturnType<typeof useScrollAnimation> | null>(null);

export function useScrollContext() {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScrollContext must be used within ScrollProvider');
  }
  return context;
}

export default function TabLayout() {
  const scrollAnimation = useScrollAnimation();
  const useNativeTabs = Platform.OS === 'ios'; // Use native tabs on iOS
  const segments = useSegments();
  const router = useRouter();

  // Tab configuration data
  const tabConfig = [
    { name: 'index', sfIcon: 'house', customIcon: <HomeIcon />, label: 'Inicio' },
    { name: 'billetera', sfIcon: 'creditcard', customIcon: <Ionicons name="wallet-outline" />, label: 'Billetera' },
    { name: 'ajustes', sfIcon: 'slider.horizontal.3', customIcon: <SettingsIcon />, label: 'Ajustes' },
  ];

  // Render Native Tabs (iOS)
  if (useNativeTabs) {
    const currentRoute = segments[1] || 'index';

    return (
      <ScrollContext.Provider value={scrollAnimation}>
        <View style={{ flex: 1 }}>
          <NativeTabs
            backgroundColor={DynamicColorIOS({
              dark: 'rgba(0, 0, 0, 0.8)',
              light: 'rgba(255, 255, 255, 0.8)'
            })}
            tintColor={DynamicColorIOS({
              dark: '#FFFFFF',
              light: '#000000'
            })}
            minimizeBehavior="onScrollDown"
          >
            {tabConfig.map((tab) => (
              <NativeTabs.Trigger
                key={tab.name}
                name={tab.name}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              >
                <Icon sf={tab.sfIcon} />
                <Label>{tab.label}</Label>
              </NativeTabs.Trigger>
            ))}

            {/* Native Search Tab */}
            <NativeTabs.Trigger
              name="search"
              role="search"
              style={{ marginLeft: 'auto' }}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <Icon sf="magnifyingglass" />
              <Label>Buscar</Label>
            </NativeTabs.Trigger>
          </NativeTabs>
        </View>
      </ScrollContext.Provider>
    );
  }

  // Fallback to Custom Tabs
  const activeTab = segments[0] === '(tabs)' ? (segments[1] ?? 'index') : null;

  return (
    <ScrollContext.Provider value={scrollAnimation}>
      <View style={{ flex: 1 }}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: '#FFFFFF',
            tabBarInactiveTintColor: '#71767b',
            tabBarStyle: {
              display: 'none', // Hide default tab bar
            },
            tabBarLabelStyle: {
              fontSize: 10,
              fontFamily: FontFamily.SemiBold,
              marginTop: 4,
              letterSpacing: 0.1,
            },
          }}
        >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="billetera"
        options={{
          title: 'Billetera',
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="soporte"
        options={{
          title: 'Soporte',
          href: null, // Hide from navigation since it's now a modal
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="ajustes"
        options={{
          title: 'Ajustes',
          headerShown: false,
        }}
      />
      {/* Categories accessible via home screen */}
      <Tabs.Screen
        name="categories"
        options={{
          href: null, // Hide from tab bar
          headerShown: false,
        }}
      />
      {/* Administrar eventos accessible via settings */}
      <Tabs.Screen
        name="administrar-eventos"
        options={{
          href: null, // Hide from tab bar
          headerShown: false,
        }}
      />
      {/* Hidden tabs - accessible via navigation */}
      <Tabs.Screen
        name="search"
        options={{
          href: null, // Hide from tab bar
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="event"
        options={{
          href: null, // Hide from tab bar
          headerShown: false,
        }}
      />
    </Tabs>
        {/* Custom Animated Tab Bar - Hide on administrar-eventos */}
        {segments[1] !== 'administrar-eventos' && (
          <AnimatedTabBar scrollY={scrollAnimation.scrollY}>
            <Animated.View
              style={[
                styles.customTabBar,
                useAnimatedStyle(() => {
                  const justifyContent = interpolate(
                    scrollAnimation.scrollY.value,
                    [0, 100],
                    [0, 1],
                    'clamp'
                  );
                  return {
                    justifyContent: justifyContent > 0.5 ? 'space-between' : 'space-around',
                    paddingHorizontal: interpolate(
                      scrollAnimation.scrollY.value,
                      [0, 100],
                      [16, 24],
                      'clamp'
                    ),
                  };
                }),
              ]}
            >
              {tabConfig.map((tab) => (
                <TabBarButton
                  key={tab.name}
                  name={tab.name}
                  iconFocused={tab.customIcon}
                  iconUnfocused={tab.customIcon}
                  label={tab.label}
                  scrollY={scrollAnimation.scrollY}
                  isActive={activeTab === (tab.name === 'index' ? 'index' : tab.name)}
                />
              ))}

              {/* Search Button - Always visible when compact */}
              <TabBarButton
                name="search"
                iconFocused={<Ionicons name="search" />}
                iconUnfocused={<Ionicons name="search" />}
                label="Buscar"
                scrollY={scrollAnimation.scrollY}
                isSearchButton
              />
            </Animated.View>
          </AnimatedTabBar>
        )}
      </View>
    </ScrollContext.Provider>
  );
}

interface TabBarButtonProps {
  name: string;
  iconFocused: React.ReactNode;
  iconUnfocused: React.ReactNode;
  label: string;
  onPress?: () => void;
  scrollY?: Animated.SharedValue<number>;
  isActive?: boolean;
  isSearchButton?: boolean;
}

function TabBarButton({ name, iconFocused, iconUnfocused, label, onPress, scrollY, isActive, isSearchButton }: TabBarButtonProps) {
  const router = useRouter();
  const segments = useSegments();
  const TABS_PREFIX = '/(tabs)';

  const activeTab = segments[0] === '(tabs)' ? (segments[1] ?? 'index') : null;
  const focused = isActive !== undefined ? isActive : activeTab === (name === 'index' ? 'index' : name);
  const route = name === 'index' ? TABS_PREFIX : name === 'search' ? `${TABS_PREFIX}/categories` : `${TABS_PREFIX}/${name}`;

  // Animaciones para los indicadores
  const iconScale = useSharedValue(focused ? 1.1 : 1);
  const dotOpacity = useSharedValue(focused ? 1 : 0);
  const dotScale = useSharedValue(focused ? 1 : 0.3);
  const underlineWidth = useSharedValue(focused ? 1 : 0);

  React.useEffect(() => {
    iconScale.value = withSpring(focused ? 1.1 : 1, {
      damping: 15,
      stiffness: 200,
    });
    dotOpacity.value = withSpring(focused ? 1 : 0, {
      damping: 12,
      stiffness: 150,
    });
    dotScale.value = withSpring(focused ? 1 : 0.3, {
      damping: 15,
      stiffness: 200,
    });
    underlineWidth.value = withSpring(focused ? 1 : 0, {
      damping: 15,
      stiffness: 150,
    });
  }, [focused]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
    opacity: focused ? 1 : 0.6,
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    if (!scrollY) return {};

    // For search button: always visible, just adjust position
    if (isSearchButton) {
      return {
        opacity: 1,
      };
    }

    // For regular tabs: hide non-active ones when scrolling
    if (!focused) {
      const opacity = interpolate(
        scrollY.value,
        [0, 100],
        [1, 0],
        'clamp'
      );
      return {
        opacity,
        display: opacity < 0.01 ? 'none' : 'flex',
      };
    }

    // For active tab: show in compact mode
    return {
      opacity: 1,
    };
  });

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (onPress) {
      onPress();
    } else {
      router.push(route);
    }
  };

  return (
    <Animated.View style={[buttonAnimatedStyle]}>
      <TouchableOpacity
        style={styles.tabButton}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <View style={styles.tabButtonContent}>
          {/* Icon Container */}
          <Animated.View style={[styles.iconContainer, iconAnimatedStyle]}>
            {React.cloneElement(
              (focused ? iconFocused : iconUnfocused) as React.ReactElement,
              {
                size: 28,
                color: focused ? '#FFFFFF' : '#71767b'
              }
            )}
          </Animated.View>

          {/* Label */}
          <Text style={[styles.tabLabel, { color: focused ? '#FFFFFF' : '#71767b' }]}>
            {label}
          </Text>

        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  customTabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: '100%',
    paddingHorizontal: 16,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
  },
  tabButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: '100%',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  dotIndicator: {
    position: 'absolute',
    top: 8,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  underlineIndicator: {
    position: 'absolute',
    bottom: -2,
    width: 20,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.1,
    textAlign: 'center',
    lineHeight: 12,
    marginBottom: 4,
  },
});