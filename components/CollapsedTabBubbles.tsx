import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { GlassView } from 'expo-glass-effect';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

interface CollapsedTabBubblesProps {
  isCollapsed: Animated.SharedValue<boolean> | Animated.DerivedValue<boolean>;
  currentRoute: string;
}

const BUBBLE_SIZE = 56;
const BUBBLE_MARGIN = 20;

export default function CollapsedTabBubbles({
  isCollapsed,
  currentRoute,
}: CollapsedTabBubblesProps) {
  const insets = useSafeAreaInsets();

  // Get icon for current route
  const getCurrentIcon = () => {
    switch (currentRoute) {
      case 'index':
        return 'home';
      case 'entradas':
        return 'ticket';
      case 'billetera':
        return 'wallet';
      case 'ajustes':
        return 'settings';
      case 'search':
        return 'search';
      default:
        return 'home';
    }
  };

  const handleSearchPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Just visual feedback, don't navigate
  };

  const handleCurrentPagePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Just visual feedback, don't navigate
  };

  // Animation for bubbles appearance
  const bubblesAnimatedStyle = useAnimatedStyle(() => {
    const collapsed = isCollapsed.value;

    // Use spring for smooth animation
    const opacity = withSpring(collapsed ? 1 : 0, {
      damping: 20,
      stiffness: 300,
    });

    const scale = withSpring(collapsed ? 1 : 0.8, {
      damping: 20,
      stiffness: 300,
    });

    const translateY = withSpring(collapsed ? 0 : 30, {
      damping: 20,
      stiffness: 300,
    });

    return {
      opacity,
      transform: [{ scale }, { translateY }],
      pointerEvents: collapsed ? 'auto' : 'none',
    };
  });

  return (
    <Animated.View
      style={[
        styles.container,
        { bottom: insets.bottom + 16 },
        bubblesAnimatedStyle,
      ]}
    >
      {/* Search Bubble - Left */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleSearchPress}
        style={styles.bubbleTouchable}
      >
        <GlassView
          glassEffectStyle="regular"
          isInteractive={true}
          style={styles.bubble}
        >
          <View style={styles.bubbleOverlay}>
            <Ionicons name="search" size={24} color="#FFFFFF" />
          </View>
        </GlassView>
      </TouchableOpacity>

      {/* Current Page Bubble - Right */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleCurrentPagePress}
        style={styles.bubbleTouchable}
      >
        <GlassView
          glassEffectStyle="regular"
          isInteractive={true}
          style={styles.bubble}
        >
          <View style={styles.bubbleOverlay}>
            <Ionicons name={getCurrentIcon() as any} size={24} color="#FFFFFF" />
          </View>
        </GlassView>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: BUBBLE_MARGIN,
    zIndex: 1000,
  },
  bubbleTouchable: {
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
  },
  bubble: {
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: BUBBLE_SIZE / 2,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  bubbleOverlay: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(10, 10, 10, 0.4)',
    borderRadius: BUBBLE_SIZE / 2,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
