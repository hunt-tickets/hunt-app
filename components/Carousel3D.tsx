import React, { useState } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolate,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Match home page card sizing: 40px padding (20px each side) + 16px container padding
const CARD_HORIZONTAL_PADDING = 40; // Total padding (20px left + 20px right)
const CARD_WIDTH = SCREEN_WIDTH - CARD_HORIZONTAL_PADDING;
const CARD_HEIGHT = (CARD_WIDTH * 4) / 3; // 4:3 ratio where 4 is height (same as home)
const VISIBLE_ITEMS = 3;
const SPACING = 24;
const SIDE_CARD_SCALE = 0.85;
const PERSPECTIVE = 1000;
const ROTATION_ANGLE = 30;
const OFFSET = SCREEN_WIDTH / 2 - CARD_WIDTH / 2;

interface Carousel3DProps<T> {
  data: T[];
  renderItem: (item: T, index: number, isActive: boolean) => React.ReactNode;
  onItemPress?: (item: T, index: number) => void;
  onItemExpand?: (item: T, index: number) => void;
  initialIndex?: number;
  maxVisibleCards?: number; // Maximum cards to show in collapsed state
  isExpanded?: boolean; // Control if carousel starts expanded or collapsed
}

function Carousel3D<T>({
  data,
  renderItem,
  onItemPress,
  onItemExpand,
  initialIndex = 0,
  maxVisibleCards = 3,
  isExpanded = false,
}: Carousel3DProps<T>) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const scrollX = useSharedValue(0);
  const startScrollX = useSharedValue(0);
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);

  // Animate when isExpanded prop changes
  React.useEffect(() => {
    expandProgress.value = withSpring(isExpanded ? 1 : 0, {
      damping: 25,
      stiffness: 200,
      mass: 0.8,
    });
  }, [isExpanded]);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const changeIndex = (newIndex: number) => {
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
      triggerHaptic();
    }
  };

  const snapToIndex = (index: number) => {
    'worklet';
    const clampedIndex = Math.max(0, Math.min(index, data.length - 1));
    const targetScroll = clampedIndex * (CARD_WIDTH + SPACING);

    scrollX.value = withSpring(targetScroll, {
      damping: 25,
      stiffness: 200,
      mass: 0.8,
      overshootClamping: false,
      restSpeedThreshold: 0.1,
      restDisplacementThreshold: 0.1,
    });

    runOnJS(changeIndex)(clampedIndex);
  };

  const gesture = Gesture.Pan()
    .onStart(() => {
      startScrollX.value = scrollX.value;
    })
    .onUpdate((event) => {
      const newScroll = startScrollX.value - event.translationX;
      const maxScroll = (data.length - 1) * (CARD_WIDTH + SPACING);
      scrollX.value = Math.max(0, Math.min(newScroll, maxScroll));
    })
    .onEnd((event) => {
      const velocity = -event.velocityX;
      const currentIndex = Math.round(scrollX.value / (CARD_WIDTH + SPACING));

      let targetIndex = currentIndex;

      // Velocity-based navigation
      if (Math.abs(velocity) > 800) {
        if (velocity > 0 && currentIndex < data.length - 1) {
          targetIndex = currentIndex + 1;
        } else if (velocity < 0 && currentIndex > 0) {
          targetIndex = currentIndex - 1;
        }
      } else {
        // Position-based snapping
        const progress = scrollX.value / (CARD_WIDTH + SPACING);
        const remainder = progress - currentIndex;

        if (remainder > 0.3 && currentIndex < data.length - 1) {
          targetIndex = currentIndex + 1;
        } else if (remainder < -0.3 && currentIndex > 0) {
          targetIndex = currentIndex - 1;
        }
      }

      snapToIndex(targetIndex);
    });

  const handleCardPress = (item: T, index: number) => {
    console.log('Card pressed - index:', index, 'activeIndex:', activeIndex, 'isExpanded:', isExpanded);

    // If already expanded (in detail screen), just navigate between cards
    if (isExpanded) {
      if (index !== activeIndex) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        snapToIndex(index);
      }
      if (onItemPress) {
        onItemPress(item, index);
      }
      return;
    }

    // If collapsed (in entradas screen), navigate to detail on any card press
    if (index === activeIndex) {
      console.log('Active card pressed - navigating to detail');
      if (onItemExpand) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onItemExpand(item, index);
      }
    } else {
      // Side card pressed - make it active
      console.log('Side card pressed - navigating to index:', index);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      snapToIndex(index);
    }

    if (onItemPress) {
      onItemPress(item, index);
    }
  };

  // Limit visible cards
  const visibleCards = data.slice(0, maxVisibleCards);

  return (
    <View style={styles.container}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={styles.carouselWrapper}>
          {visibleCards.map((item, index) => {
            return (
              <CarouselCard
                key={index}
                item={item}
                index={index}
                activeIndex={activeIndex}
                scrollX={scrollX}
                expandProgress={expandProgress}
                maxVisibleCards={maxVisibleCards}
                totalCards={visibleCards.length}
                onPress={handleCardPress}
                renderItem={renderItem}
              />
            );
          })}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

interface CarouselCardProps<T> {
  item: T;
  index: number;
  activeIndex: number;
  scrollX: Animated.SharedValue<number>;
  expandProgress: Animated.SharedValue<number>;
  maxVisibleCards: number;
  totalCards: number;
  onPress: (item: T, index: number) => void;
  renderItem: (item: T, index: number, isActive: boolean, onPress?: () => void) => React.ReactNode;
}

function CarouselCard<T>({
  item,
  index,
  activeIndex,
  scrollX,
  expandProgress,
  maxVisibleCards,
  totalCards,
  onPress,
  renderItem,
}: CarouselCardProps<T>) {
  const animatedStyle = useAnimatedStyle(() => {
    const itemSpacing = CARD_WIDTH + SPACING;
    const itemPosition = index * itemSpacing;

    // Distance from center
    const distanceFromCenter = scrollX.value - itemPosition;
    const normalizedDistance = distanceFromCenter / itemSpacing;

    // Input range: from -2 items away to +2 items away
    const inputRange = [-2, -1, 0, 1, 2];

    // EXPANDED STATE: Carousel 3D effect
    const expandedScale = interpolate(
      normalizedDistance,
      inputRange,
      [0.7, 0.82, 1, 0.82, 0.7],
      Extrapolate.CLAMP
    );

    const expandedRotateY = interpolate(
      normalizedDistance,
      inputRange,
      [-ROTATION_ANGLE * 0.7, -ROTATION_ANGLE, 0, ROTATION_ANGLE, ROTATION_ANGLE * 0.7],
      Extrapolate.CLAMP
    );

    const expandedOpacity = interpolate(
      normalizedDistance,
      inputRange,
      [0.4, 0.7, 1, 0.7, 0.4],
      Extrapolate.CLAMP
    );

    const expandedTranslateXOffset = interpolate(
      normalizedDistance,
      inputRange,
      [SPACING * 2, SPACING, 0, -SPACING, -SPACING * 2],
      Extrapolate.CLAMP
    );

    const expandedTranslateX = OFFSET + itemPosition - scrollX.value + expandedTranslateXOffset;
    const expandedTranslateY = -SCREEN_HEIGHT / 2 + CARD_HEIGHT / 2 + 20;

    // COLLAPSED STATE: Stacked effect at bottom
    const stackScale = 1 - (index * 0.05);
    const collapsedTranslateY = SCREEN_HEIGHT / 2 - CARD_HEIGHT / 2 + 100;
    const peekAmount = 80;
    const collapsedYPosition = collapsedTranslateY - (index * peekAmount);

    // Interpolate between collapsed and expanded
    const scale = interpolate(
      expandProgress.value,
      [0, 1],
      [stackScale, expandedScale],
      Extrapolate.CLAMP
    );

    const rotateY = interpolate(
      expandProgress.value,
      [0, 1],
      [0, expandedRotateY],
      Extrapolate.CLAMP
    );

    const opacity = interpolate(
      expandProgress.value,
      [0, 1],
      [1, expandedOpacity],
      Extrapolate.CLAMP
    );

    const translateX = interpolate(
      expandProgress.value,
      [0, 1],
      [OFFSET, expandedTranslateX],
      Extrapolate.CLAMP
    );

    const translateY = interpolate(
      expandProgress.value,
      [0, 1],
      [collapsedYPosition, expandedTranslateY],
      Extrapolate.CLAMP
    );

    // Calculate zIndex
    const collapsedZIndex = 1000 - (index * 10);
    const expandedZIndex = index === activeIndex ? 2000 : (500 - Math.abs(index - activeIndex) * 10);
    const zIndex = Math.round(
      interpolate(
        expandProgress.value,
        [0, 1],
        [collapsedZIndex, expandedZIndex],
        Extrapolate.CLAMP
      )
    );

    const elevation = Math.min(zIndex / 10, 24);

    return {
      opacity,
      zIndex,
      elevation,
      transform: [
        { perspective: PERSPECTIVE },
        { translateX },
        { translateY },
        { rotateY: `${rotateY}deg` },
        { scale },
      ],
    };
  });

  const isActive = index === activeIndex;

  const handlePress = () => {
    console.log('CarouselCard handlePress called for index:', index);
    onPress(item, index);
  };

  return (
    <Animated.View style={[styles.cardContainer, animatedStyle]}>
      <View style={styles.cardTouchable}>
        {renderItem(item, index, isActive, handlePress)}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselWrapper: {
    flex: 1,
    justifyContent: 'center',
    width: SCREEN_WIDTH,
  },
  cardContainer: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  cardTouchable: {
    width: '100%',
    height: '100%',
  },
  collapseButton: {
    position: 'absolute',
    top: SCREEN_HEIGHT - CARD_HEIGHT - 80, // Position below the card
    alignSelf: 'center',
    zIndex: 300,
  },
  collapseButtonInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    zIndex: 200,
    alignSelf: 'center',
  },
  paginationDotTouchable: {
    padding: 8,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
  },
});

export default Carousel3D;
