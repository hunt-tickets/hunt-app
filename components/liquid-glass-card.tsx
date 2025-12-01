import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Image,
} from 'react-native';
import { GlassView } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { Typography, FontFamily } from '../constants/fonts';
import { Event, formatEventDate, getEventImageUrl, getEventVenue } from '../lib/api';
import { ProgressiveImageReveal } from './progressive-image-reveal';

interface LiquidGlassCardProps {
  event: Event;
  onPress: () => void;
  onShare: () => void;
  onAddToCalendar?: () => void;
  index?: number;
}

export default function LiquidGlassCard({ event, onPress, onShare, onAddToCalendar, index = 0 }: LiquidGlassCardProps) {

  const handleCardPress = () => {

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    } catch (error) {
      console.error('🔴 [LiquidGlassCard] Error in handleCardPress:', error);
    }
  };

  const handleSharePress = (e: any) => {
    // Prevent card press
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onShare();
  };

  const handleDatePress = (e: any) => {
    // Prevent card press
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onAddToCalendar) {
      onAddToCalendar();
    }
  };

  // Create progressive blur layers (8 layers for smooth gradient)
  const blurLayers = 8;
  const createBlurLayers = () => {
    const layers = [];
    for (let i = 0; i < blurLayers; i++) {
      const segmentSize = 1 / (blurLayers + 1);
      const startPos = i * segmentSize;
      const endPos = (i + 3) * segmentSize;

      layers.push(
        <BlurView
          key={i}
          intensity={i * 2}
          tint="dark"
          style={[
            styles.blurLayer,
            {
              opacity: 1,
              // Create gradient mask effect using opacity
              ...(Platform.OS === 'ios' && {
                // iOS supports more advanced masking
                maskImage: `linear-gradient(to bottom, transparent ${startPos * 100}%, white ${(startPos + segmentSize) * 100}%, white ${(endPos - segmentSize) * 100}%, transparent ${endPos * 100}%)`,
              }),
            },
          ]}
        />
      );
    }
    return layers;
  };

  return (
    <Pressable
      onPress={handleCardPress}
      style={styles.eventCard}
      android_ripple={{ color: 'rgba(255, 255, 255, 0.1)' }}
      style={({ pressed }) => [
        styles.eventCard,
        pressed && styles.eventCardPressed
      ]}
    >
      <ProgressiveImageReveal
        imageUri={getEventImageUrl(event)}
        style={styles.eventImage}
        duration={2500}
        delay={500 + (index * 300)}
      />

      {/* Enhanced Gradient Overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0, 0, 0, 0.5)', 'rgba(0, 0, 0, 0.85)']}
        style={styles.overlay}
        locations={[0.5, 0.75, 1]}
      />

      {/* Card Actions with Liquid Glass */}
      <View style={styles.cardActions} pointerEvents="box-none">
        {/* Share Button with Liquid Glass */}
        <Pressable
          style={styles.actionButton}
          onPress={handleSharePress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <GlassView
            glassEffectStyle="clear"
            isInteractive={true}
            style={styles.actionButtonBlur}
          >
            <Ionicons name="share-outline" size={22} color="#ffffff" style={{ strokeWidth: 2 }} />
          </GlassView>
        </Pressable>

        {/* Date Container with Liquid Glass */}
        <Pressable
          style={styles.dateContainer}
          onPress={handleDatePress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <GlassView
            glassEffectStyle="clear"
            isInteractive={true}
            style={styles.dateBlur}
          >
            <Text style={styles.dateNumber}>{event['date.num']}</Text>
            <Text style={styles.dateMonth}>{event['date.month']}</Text>
          </GlassView>
        </Pressable>
      </View>

      {/* Event Info */}
      <View style={styles.eventInfo} pointerEvents="none">
        <Text style={styles.eventTitle}>{event.name}</Text>
        <View style={styles.locationContainer}>
          <Ionicons name="location-outline" size={18} color="#cccccc" />
          <Text style={styles.eventLocation}>{getEventVenue(event)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  eventCard: {
    marginBottom: 24,
    borderRadius: 20,
    borderCurve: 'continuous', // Smooth/continuous corners at 60%
    overflow: 'hidden',
    width: '100%',
    aspectRatio: 3/4, // 4:3 ratio where 4 is height
    position: 'relative',
    alignSelf: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    // Enhanced iOS 26 Liquid Glass shadow
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 16,
  },
  eventCardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  eventImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  progressiveBlurContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '20%',
    pointerEvents: 'none',
  },
  blurLayer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  cardActions: {
    position: 'absolute',
    top: 24,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  actionButton: {
    width: 48,
    height: 48,
  },
  actionButtonBlur: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateContainer: {
    // No overflow or border radius needed for native glass
  },
  dateBlur: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNumber: {
    fontFamily: FontFamily.Bold,
    fontSize: 24,
    color: '#ffffff',
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  dateMonth: {
    fontFamily: FontFamily.Bold,
    color: 'rgba(255, 255, 255, 0.9)',
    textTransform: 'uppercase',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  eventInfo: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
  },
  eventTitle: {
    ...Typography.title2,
    fontSize: 32,
    color: '#ffffff',
    marginBottom: 8,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowRadius: 2,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventLocation: {
    ...Typography.body,
    color: '#d0d0d0',
    fontSize: 18,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowRadius: 1,
  },
});