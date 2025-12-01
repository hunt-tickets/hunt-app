import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from 'expo-glass-effect';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';

interface Ticket {
  id: number;
  evento: string;
  fecha: string;
  ubicacion: string;
  precio: string;
  estado: 'proximo' | 'pasado';
  image?: string;
}

interface TicketCardProps {
  ticket: Ticket;
  onPress: (ticket: Ticket) => void;
  isStacked?: boolean;
  isActive?: boolean;
}

const TicketCard = React.memo<TicketCardProps>(({ ticket, onPress, isStacked = false, isActive = true }) => {
  const { theme } = useTheme();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(ticket);
  };

  const handleQRPress = (e: any) => {
    e.stopPropagation();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // TODO: Abrir QR del ticket
  };

  return (
    <TouchableOpacity
      style={[
        styles.ticketCard,
        isStacked && !isActive && styles.ticketCardStacked
      ]}
      onPress={handlePress}
      activeOpacity={0.95}
    >
      {/* Background Image */}
      {ticket.image ? (
        <Image
          source={{ uri: ticket.image }}
          style={styles.ticketImage}
        />
      ) : (
        <View style={[styles.ticketImage, styles.placeholderImage]}>
          <Ionicons name="ticket" size={48} color="rgba(255, 255, 255, 0.2)" />
        </View>
      )}

      {/* Enhanced Gradient Overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(8, 8, 8, 0.7)', 'rgba(10, 10, 10, 0.95)']}
        style={styles.overlay}
        locations={[0, 0.4, 0.8]}
      />

      {/* Card Actions with Liquid Glass */}
      <View style={styles.cardActions}>
        {/* QR Button with Liquid Glass */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleQRPress}
        >
          <GlassView
            style={styles.actionButtonBlur}
            tintColor="rgba(0,0,0,0.5)"
            glassEffectStyle="regular"
          >
            <View style={styles.actionButtonOverlay}>
              <Ionicons name="qr-code" size={16} color="#ffffff" />
            </View>
          </GlassView>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  ticketCard: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#0a0a0a',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  ticketCardStacked: {
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  ticketImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardActions: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
    zIndex: 2,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  actionButtonBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonOverlay: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 18,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  ticketContent: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 1,
  },
  ticketTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    marginBottom: 8,
  },
  ticketDetails: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
  },
});

TicketCard.displayName = 'TicketCard';

export default TicketCard;
