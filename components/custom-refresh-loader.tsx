import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';

export default function CustomRefreshLoader() {
  const borderRadius = useSharedValue(6);
  const rotation = useSharedValue(0);

  useEffect(() => {
    // Morph between square and circle
    borderRadius.value = withRepeat(
      withSequence(
        withTiming(6, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(20, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(6, { duration: 1000, easing: Easing.inOut(Easing.ease) })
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
    <Animated.View style={[styles.morphingSquare, animatedStyle]} />
  );
}

const styles = StyleSheet.create({
  morphingSquare: {
    width: 40,
    height: 40,
    backgroundColor: '#FFFFFF',
  },
});
