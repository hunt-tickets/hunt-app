import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Pressable,
  Image,
  Share,
  Alert,
  ActivityIndicator,
  Dimensions,
  ScrollView,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import ViewShot from 'react-native-view-shot';
import { GlassView } from 'expo-glass-effect';
import { Typography } from '../constants/fonts';
import { Event, getEventImageUrl, getEventVenue } from '../lib/api';

const { width } = Dimensions.get('window');

// Format configurations
type FormatType = '16:9' | '4:3' | '1:1';
type OrientationType = 'horizontal' | 'vertical';

interface FormatConfig {
  name: string;
  ratioHorizontal: number; // height / width for horizontal
  ratioVertical: number; // height / width for vertical
  width: number;
}

// Maximum dimensions for preview - smaller and more compact
const MAX_PREVIEW_WIDTH = width * 0.55;
const MAX_PREVIEW_HEIGHT = 300;

const FORMATS: Record<FormatType, FormatConfig> = {
  '16:9': {
    name: '16:9',
    ratioHorizontal: 9 / 16, // 16:9 horizontal
    ratioVertical: 16 / 9, // 9:16 vertical
    width: MAX_PREVIEW_WIDTH,
  },
  '4:3': {
    name: '4:3',
    ratioHorizontal: 3 / 4, // 4:3 horizontal
    ratioVertical: 4 / 3, // 3:4 vertical
    width: MAX_PREVIEW_WIDTH * 0.9,
  },
  '1:1': {
    name: '1:1',
    ratioHorizontal: 1, // 1:1 square
    ratioVertical: 1, // 1:1 square
    width: MAX_PREVIEW_WIDTH,
  },
};

interface ShareCardModalProps {
  visible: boolean;
  onClose: () => void;
  event: Event;
}

export default function ShareCardModal({ visible, onClose, event }: ShareCardModalProps) {
  const viewShotRef = useRef<ViewShot>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<FormatType>('1:1');
  const [orientation, setOrientation] = useState<OrientationType>('horizontal');
  const translateY = useSharedValue(0);

  // Reset translateY when modal opens or closes
  useEffect(() => {
    if (visible) {
      translateY.value = 0;
    }
  }, [visible]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      // Only allow dragging down
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      // If dragged down more than 150px, close the modal
      if (event.translationY > 150) {
        translateY.value = withSpring(1000, { damping: 20 });
        runOnJS(onClose)();
      } else {
        // Otherwise, spring back to original position
        translateY.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const handleShare = async () => {
    try {
      setIsSharing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Capture the view as image
      const uri = await viewShotRef.current?.capture?.();

      if (!uri) {
        throw new Error('No se pudo capturar la imagen');
      }

      // Share the image
      await Share.share({
        url: uri,
        message: `¡Mira este evento: ${event.name}! 🎉\n${event.url}`,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error sharing:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'No se pudo compartir la imagen');
    } finally {
      setIsSharing(false);
    }
  };

  const currentFormat = FORMATS[selectedFormat];
  const currentRatio = orientation === 'horizontal' ? currentFormat.ratioHorizontal : currentFormat.ratioVertical;

  // Calculate dimensions with max height constraint
  let cardWidth = currentFormat.width;
  let cardHeight = cardWidth * currentRatio;

  // If height exceeds max, scale down proportionally
  if (cardHeight > MAX_PREVIEW_HEIGHT) {
    cardHeight = MAX_PREVIEW_HEIGHT;
    cardWidth = cardHeight / currentRatio;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalContainer, animatedStyle]}>
            {/* Drag Indicator - Only this area is draggable */}
            <GestureDetector gesture={panGesture}>
              <Animated.View style={styles.dragIndicatorContainer}>
                <View style={styles.dragIndicator} />
              </Animated.View>
            </GestureDetector>

            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalContent}>
            {/* Header with Close Button */}
            <View style={styles.header}>
              <Text style={styles.socialShareTitle}>Compartir con</Text>
              <Pressable
                style={styles.closeButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onClose();
                }}
              >
                <GlassView
                  glassEffectStyle="clear"
                  isInteractive={true}
                  style={styles.closeButtonGlass}
                >
                  <Ionicons name="close" size={24} color="#FFFFFF" />
                </GlassView>
              </Pressable>
            </View>

            {/* Friends Section */}
            <View>
              <Text style={styles.sectionTitle}>Amigos</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.friendsContainer}
              >
                {/* Friend avatars would go here */}
                {[1, 2, 3, 4, 5].map((friend) => (
                  <TouchableOpacity
                    key={friend}
                    style={styles.friendButton}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      // TODO: Share with friend
                    }}
                    activeOpacity={0.8}
                  >
                    <GlassView
                      glassEffectStyle="clear"
                      isInteractive={true}
                      style={styles.friendAvatar}
                    >
                      <Ionicons name="person" size={24} color="#FFFFFF" />
                    </GlassView>
                    <Text style={styles.friendName}>Amigo {friend}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Social Share Section */}
            <View>
              <Text style={styles.sectionTitle}>Redes sociales</Text>
              <View style={styles.socialButtonsContainer}>
              {/* Copy Link */}
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: Copy link functionality
                }}
                activeOpacity={0.8}
              >
                <GlassView
                  glassEffectStyle="clear"
                  isInteractive={true}
                  style={styles.socialButtonGlass}
                >
                  <Ionicons name="link" size={24} color="#FFFFFF" />
                </GlassView>
                <Text style={styles.socialButtonLabel}>Copiar</Text>
              </TouchableOpacity>

              {/* WhatsApp */}
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: WhatsApp share functionality
                }}
                activeOpacity={0.8}
              >
                <GlassView
                  glassEffectStyle="clear"
                  isInteractive={true}
                  style={styles.socialButtonGlass}
                >
                  <Ionicons name="logo-whatsapp" size={24} color="#25D366" />
                </GlassView>
                <Text style={styles.socialButtonLabel}>WhatsApp</Text>
              </TouchableOpacity>

              {/* Instagram */}
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: Instagram share functionality
                }}
                activeOpacity={0.8}
              >
                <GlassView
                  glassEffectStyle="clear"
                  isInteractive={true}
                  style={styles.socialButtonGlass}
                >
                  <Ionicons name="logo-instagram" size={24} color="#E4405F" />
                </GlassView>
                <Text style={styles.socialButtonLabel}>Instagram</Text>
              </TouchableOpacity>

              {/* X (formerly Twitter) */}
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: X share functionality
                }}
                activeOpacity={0.8}
              >
                <GlassView
                  glassEffectStyle="clear"
                  isInteractive={true}
                  style={styles.socialButtonGlass}
                >
                  <Text style={styles.xLogo}>𝕏</Text>
                </GlassView>
                <Text style={styles.socialButtonLabel}>X</Text>
              </TouchableOpacity>

              {/* More Options */}
              <TouchableOpacity
                style={styles.socialButton}
                onPress={async () => {
                  try {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    await Share.share({
                      message: `¡Mira este evento: ${event.name}! 🎉\n${event.url}`,
                      url: event.url,
                    });
                  } catch (error) {
                    console.error('Error sharing:', error);
                  }
                }}
                activeOpacity={0.8}
              >
                <GlassView
                  glassEffectStyle="clear"
                  isInteractive={true}
                  style={styles.socialButtonGlass}
                >
                  <Ionicons name="ellipsis-horizontal" size={24} color="#FFFFFF" />
                </GlassView>
                <Text style={styles.socialButtonLabel}>Más</Text>
              </TouchableOpacity>
              </View>
            </View>
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: '50%',
    backgroundColor: '#000000',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  dragIndicatorContainer: {
    paddingTop: 12,
    paddingBottom: 8,
    alignItems: 'center',
  },
  dragIndicator: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  modalContent: {
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeButton: {
    width: 48,
    height: 48,
  },
  closeButtonGlass: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialShareTitle: {
    ...Typography.headline,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sectionTitle: {
    ...Typography.subheadline,
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  friendsContainer: {
    gap: 16,
    paddingRight: 24,
  },
  friendButton: {
    alignItems: 'center',
    gap: 6,
  },
  friendAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  friendName: {
    ...Typography.caption,
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  socialButtonsContainer: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-around',
  },
  socialButton: {
    alignItems: 'center',
    gap: 8,
  },
  socialButtonGlass: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialButtonLabel: {
    ...Typography.caption,
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  xLogo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
