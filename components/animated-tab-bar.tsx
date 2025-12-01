import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { GlassView } from 'expo-glass-effect';
import Animated, {
  useAnimatedStyle,
  interpolate,
  withSpring,
  Extrapolate,
} from 'react-native-reanimated';

interface AnimatedTabBarProps {
  scrollY: Animated.SharedValue<number>;
  isCollapsed?: Animated.SharedValue<boolean> | Animated.DerivedValue<boolean>;
  children: React.ReactNode;
}

const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 88 : 68;

export function AnimatedTabBar({ scrollY, isCollapsed, children }: AnimatedTabBarProps) {

  const containerAnimatedStyle = useAnimatedStyle(() => {
    // Keep height constant for better performance
    const height = TAB_BAR_HEIGHT;

    // Slide out animation when collapsed
    const translateY = isCollapsed
      ? withSpring(isCollapsed.value ? TAB_BAR_HEIGHT + 20 : 0, {
          damping: 25,
          stiffness: 200,
          mass: 0.8,
        })
      : 0;

    // Fade out animation
    const opacity = isCollapsed
      ? withSpring(isCollapsed.value ? 0 : 1, {
          damping: 20,
          stiffness: 300,
        })
      : 1;

    return {
      height,
      opacity,
      transform: [{ translateY }],
    };
  });

  const overlayAnimatedStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: `rgba(10, 10, 10, 0.3)`,
    };
  });


  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      <GlassView
        style={StyleSheet.absoluteFillObject}
        tintColor="rgba(0,0,0,0.5)"
        glassEffectStyle="regular"
      >
        <Animated.View
          style={[StyleSheet.absoluteFillObject, overlayAnimatedStyle]}
        />
      </GlassView>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingTop: 12,
  },
});