import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

interface Ticket {
  id: number;
  evento: string;
  fecha: string;
  ubicacion: string;
  precio: string;
  estado: 'proximo' | 'pasado';
  image?: string;
}

interface WalletStackProps {
  tickets: Ticket[];
  onTicketPress: (ticket: Ticket) => void;
  onTicketExpand: (ticket: Ticket) => void;
  renderCard: (ticket: Ticket, index: number, isActive: boolean) => React.ReactNode;
}

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// Card dimensions matching home page (3:4 aspect ratio)
const CARD_HORIZONTAL_PADDING = 40; // 20px on each side
const CARD_WIDTH = SCREEN_WIDTH - CARD_HORIZONTAL_PADDING;
const CARD_HEIGHT = (CARD_WIDTH * 4) / 3; // 4:3 ratio where 4 is height

// How much of the card is visible (cut off from bottom)
const VISIBLE_CARD_HEIGHT = CARD_HEIGHT * 0.65; // Show only 65% of the card

const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const SWIPE_VELOCITY = 500;
const ROTATION_ANGLE = 8;

export default function WalletStack({
  tickets,
  onTicketPress,
  onTicketExpand,
  renderCard,
}: WalletStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  const handleSwipeNext = useCallback(() => {
    if (currentIndex < tickets.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSwipeDirection('left');
      setCurrentIndex(currentIndex + 1);
      onTicketPress(tickets[currentIndex + 1]);
    }
  }, [currentIndex, tickets, onTicketPress]);

  const handleSwipePrev = useCallback(() => {
    if (currentIndex > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSwipeDirection('right');
      setCurrentIndex(currentIndex - 1);
      onTicketPress(tickets[currentIndex - 1]);
    }
  }, [currentIndex, tickets, onTicketPress]);

  const handleTap = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onTicketExpand(tickets[currentIndex]);
  }, [currentIndex, tickets, onTicketExpand]);

  const handleSwipeComplete = useCallback(() => {
    setSwipeDirection(null);
  }, []);

  if (tickets.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      {/* Indicator dots - above card container */}
      {tickets.length > 1 && (
        <View style={styles.indicatorContainer}>
          {tickets.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === currentIndex && styles.indicatorActive,
              ]}
            />
          ))}
        </View>
      )}

      <GestureHandlerRootView style={styles.container}>
        <View style={styles.stackContainer}>
          {/* Render current card */}
          <SwipeCard
            key={tickets[currentIndex].id}
            ticket={tickets[currentIndex]}
            index={currentIndex}
            isActive={true}
            onSwipeLeft={handleSwipeNext}
            onSwipeRight={handleSwipePrev}
            onTap={handleTap}
            onSwipeComplete={handleSwipeComplete}
            renderCard={renderCard}
            totalTickets={tickets.length}
          />

          {/* Render next card (behind, when swiping left) */}
          {swipeDirection === 'left' && currentIndex < tickets.length - 1 && (
            <View style={styles.nextCardContainer}>
              {renderCard(tickets[currentIndex + 1], currentIndex + 1, false)}
            </View>
          )}

          {/* Render previous card (behind, when swiping right) */}
          {swipeDirection === 'right' && currentIndex > 0 && (
            <View style={styles.nextCardContainer}>
              {renderCard(tickets[currentIndex - 1], currentIndex - 1, false)}
            </View>
          )}
        </View>
      </GestureHandlerRootView>
    </View>
  );
}

interface SwipeCardProps {
  ticket: any;
  index: number;
  isActive: boolean;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onTap: () => void;
  onSwipeComplete: () => void;
  renderCard: (ticket: any, index: number, isActive: boolean) => React.ReactNode;
  totalTickets: number;
}

function SwipeCard({
  ticket,
  index,
  isActive,
  onSwipeLeft,
  onSwipeRight,
  onTap,
  onSwipeComplete,
  renderCard,
  totalTickets,
}: SwipeCardProps) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;

      // Fade out as user swipes
      const progress = Math.abs(event.translationX) / SCREEN_WIDTH;
      opacity.value = 1 - (progress * 0.3);
    })
    .onEnd((event) => {
      const shouldSwipeLeft =
        event.translationX < -SWIPE_THRESHOLD ||
        event.velocityX < -SWIPE_VELOCITY;

      const shouldSwipeRight =
        event.translationX > SWIPE_THRESHOLD ||
        event.velocityX > SWIPE_VELOCITY;

      if (shouldSwipeLeft && index < totalTickets - 1) {
        // Swipe left - next card
        translateX.value = withTiming(-SCREEN_WIDTH * 1.2, { duration: 300 }, () => {
          runOnJS(onSwipeLeft)();
          runOnJS(onSwipeComplete)();
        });
        opacity.value = withTiming(0, { duration: 300 });
      } else if (shouldSwipeRight && index > 0) {
        // Swipe right - previous card
        translateX.value = withTiming(SCREEN_WIDTH * 1.2, { duration: 300 }, () => {
          runOnJS(onSwipeRight)();
          runOnJS(onSwipeComplete)();
        });
        opacity.value = withTiming(0, { duration: 300 });
      } else {
        // Return to center
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
        opacity.value = withSpring(1, { damping: 20, stiffness: 200 });
      }
    });

  const tapGesture = Gesture.Tap()
    .onEnd(() => {
      runOnJS(onTap)();
    });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  const animatedStyle = useAnimatedStyle(() => {
    const rotation = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-ROTATION_ANGLE, 0, ROTATION_ANGLE],
      Extrapolate.CLAMP
    );

    return {
      opacity: opacity.value,
      transform: [
        { translateX: translateX.value },
        { rotateZ: `${rotation}deg` },
      ],
    };
  });

  return (
    <Animated.View style={[styles.cardWrapper, animatedStyle]}>
      <GestureDetector gesture={composedGesture}>
        <View style={styles.cardPressable}>
          {renderCard(ticket, index, isActive)}
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  container: {
    width: '100%',
    height: VISIBLE_CARD_HEIGHT,
  },
  stackContainer: {
    width: '100%',
    height: CARD_HEIGHT, // Full card height (will be cut off)
    position: 'relative',
    justifyContent: 'flex-end', // Align to bottom
  },
  cardWrapper: {
    width: '100%',
    height: CARD_HEIGHT,
    paddingHorizontal: 20, // Match home page padding
    zIndex: 1,
  },
  cardPressable: {
    flex: 1,
  },
  nextCardContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: CARD_HEIGHT,
    paddingHorizontal: 20,
    zIndex: 0,
  },
  indicatorContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    marginBottom: 8,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  indicatorActive: {
    backgroundColor: '#FFFFFF',
    width: 20,
    height: 6,
  },
});
