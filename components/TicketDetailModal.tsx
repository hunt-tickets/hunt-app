import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Dimensions,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from 'expo-glass-effect';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import { Typography, FontFamily } from '../constants/fonts';

interface Ticket {
  id: number;
  evento: string;
  fecha: string;
  ubicacion: string;
  precio: string;
  estado: 'proximo' | 'pasado';
  image?: string;
}

interface TicketDetailModalProps {
  visible: boolean;
  ticket: Ticket | null;
  onClose: () => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function TicketDetailModal({
  visible,
  ticket,
  onClose,
}: TicketDetailModalProps) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);

  React.useEffect(() => {
    if (visible) {
      backdropOpacity.value = withTiming(1, { duration: 300 });
      translateY.value = withSpring(0, {
        damping: 30,
        stiffness: 400,
        mass: 1,
      });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 200 });
      translateY.value = withSpring(SCREEN_HEIGHT, {
        damping: 25,
        stiffness: 500,
        mass: 0.8,
      });
    }
  }, [visible]);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  const handleShare = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // TODO: Share ticket
  };

  const handleAddToCalendar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // TODO: Add to calendar
  };

  const handleAddToWallet = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // TODO: Add to Apple Wallet
  };

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!ticket) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            onPress={handleClose}
            activeOpacity={1}
          />
        </Animated.View>

        {/* Modal Content */}
        <Animated.View style={[styles.modalContent, modalStyle]}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: insets.bottom + 20 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Image */}
            <View style={styles.heroContainer}>
              {ticket.image ? (
                <Image source={{ uri: ticket.image }} style={styles.heroImage} />
              ) : (
                <View style={[styles.heroImage, styles.heroPlaceholder]}>
                  <Ionicons name="ticket" size={80} color="rgba(255, 255, 255, 0.2)" />
                </View>
              )}
              <LinearGradient
                colors={['transparent', 'rgba(0, 0, 0, 0.8)']}
                style={styles.heroGradient}
              />

              {/* Close Button */}
              <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
                <GlassView
                  glassEffectStyle="regular"
                  isInteractive={true}
                  style={styles.closeButtonGlass}
                >
                  <Ionicons name="close" size={24} color="#FFFFFF" />
                </GlassView>
              </TouchableOpacity>

              {/* Title Overlay */}
              <View style={styles.heroTitle}>
                <Text style={styles.eventTitle}>{ticket.evento}</Text>
              </View>
            </View>

            {/* Info Section */}
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <View style={styles.infoItem}>
                  <Ionicons name="calendar" size={24} color="#007AFF" />
                  <Text style={styles.infoLabel}>Fecha</Text>
                  <Text style={styles.infoValue}>{ticket.fecha}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="location" size={24} color="#34C759" />
                  <Text style={styles.infoLabel}>Ubicación</Text>
                  <Text style={styles.infoValue}>{ticket.ubicacion}</Text>
                </View>
              </View>

              <View style={styles.priceCard}>
                <Text style={styles.priceLabel}>Precio</Text>
                <Text style={styles.priceValue}>{ticket.precio}</Text>
              </View>
            </View>

            {/* QR Code Section */}
            <View style={styles.qrSection}>
              <Text style={styles.sectionTitle}>Tu código QR</Text>
              <View style={styles.qrContainer}>
                <QRCode
                  value={JSON.stringify({
                    ticketId: ticket.id,
                    evento: ticket.evento,
                    fecha: ticket.fecha,
                  })}
                  size={220}
                  color="#1a1a1a"
                  backgroundColor="#ffffff"
                />
              </View>
              <Text style={styles.qrInstructions}>
                Presenta este código en la entrada del evento
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsSection}>
              <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                <Ionicons name="share-outline" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Compartir</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleAddToCalendar}>
                <Ionicons name="calendar-outline" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Añadir al calendario</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleAddToWallet}>
                <Ionicons name="wallet-outline" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Añadir a Wallet</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroContainer: {
    height: 300,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    backgroundColor: '#1C1C1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 150,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 44,
    height: 44,
  },
  closeButtonGlass: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  eventTitle: {
    fontFamily: FontFamily.Bold,
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  infoSection: {
    padding: 20,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  infoItem: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  infoLabel: {
    ...Typography.caption,
    color: '#8E8E93',
    marginTop: 8,
    marginBottom: 4,
    fontSize: 13,
  },
  infoValue: {
    ...Typography.subheadline,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 15,
  },
  priceCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  priceLabel: {
    ...Typography.caption,
    color: '#8E8E93',
    marginBottom: 8,
    fontSize: 13,
  },
  priceValue: {
    fontFamily: FontFamily.Bold,
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  qrSection: {
    padding: 20,
    alignItems: 'center',
  },
  sectionTitle: {
    ...Typography.title3,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  qrContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  qrInstructions: {
    ...Typography.caption,
    color: '#8E8E93',
    textAlign: 'center',
    fontSize: 14,
    paddingHorizontal: 40,
  },
  actionsSection: {
    padding: 20,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButtonText: {
    ...Typography.subheadline,
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
});
