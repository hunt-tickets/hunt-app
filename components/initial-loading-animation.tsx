import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { Typography } from '../constants/fonts';

export default function InitialLoadingAnimation() {
  const borderRadius = useSharedValue(12);
  const rotation = useSharedValue(0);

  useEffect(() => {
    // Morph between square and circle
    borderRadius.value = withRepeat(
      withSequence(
        withTiming(12, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(40, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(12, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    // Rotation animation
    rotation.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(180, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(360, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      borderRadius: borderRadius.value,
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.morphingSquare, animatedStyle]} />
      <Text style={styles.loadingText}>Cargando...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
    gap: 24,
  },
  morphingSquare: {
    width: 80,
    height: 80,
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    ...Typography.title3,
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
