import React, { useEffect } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

interface ProgressiveImageRevealProps {
  imageUri: string;
  style?: any;
  duration?: number;
  delay?: number;
}

export function ProgressiveImageReveal({
  imageUri,
  style,
  duration = 2000,
  delay = 500,
}: ProgressiveImageRevealProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      progress.value = withTiming(100, {
        duration,
        easing: Easing.bezier(0.7, 0, 0.3, 1), // Slower start, smooth end
      });
    }, delay);

    return () => clearTimeout(timeout);
  }, []);

  const blurMaskStyle = useAnimatedStyle(() => {
    // Top position moves from 0% to 100% (revealing from top to bottom)
    const topPosition = interpolate(
      progress.value,
      [0, 100],
      [0, 100],
      'clamp'
    );

    return {
      top: `${topPosition}%`,
    };
  });

  return (
    <View style={[styles.container, style]}>
      {/* Original Image */}
      <Image
        source={{ uri: imageUri }}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      />

      {/* Blur Layer - reveals from top to bottom */}
      <Animated.View style={[styles.blurMask, blurMaskStyle]} pointerEvents="none">
        <BlurView
          intensity={100}
          tint="light"
          style={StyleSheet.absoluteFillObject}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  blurMask: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
