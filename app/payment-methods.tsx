import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from 'expo-glass-effect';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Typography } from '../constants/fonts';
import { useTheme } from '../contexts/ThemeContext';

interface PaymentCard {
  id: string;
  type: 'visa' | 'mastercard' | 'amex';
  last4: string;
  expiryMonth: string;
  expiryYear: string;
  holderName: string;
  isDefault: boolean;
}

export default function PaymentMethodsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [cards, setCards] = useState<PaymentCard[]>([
    {
      id: '1',
      type: 'visa',
      last4: '4242',
      expiryMonth: '12',
      expiryYear: '25',
      holderName: 'Luis Fernando',
      isDefault: true,
    },
  ]);
  const [showAddCardModal, setShowAddCardModal] = useState(false);

  // New card form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  const getCardIcon = (type: string) => {
    switch (type) {
      case 'visa':
        return 'card';
      case 'mastercard':
        return 'card';
      case 'amex':
        return 'card';
      default:
        return 'card';
    }
  };

  const getCardColor = (type: string) => {
    switch (type) {
      case 'visa':
        return ['#1A1F71', '#2E3A8C'];
      case 'mastercard':
        return ['#EB001B', '#F79E1B'];
      case 'amex':
        return ['#006FCF', '#00A3E0'];
      default:
        return ['#1C1C1E', '#2C2C2E'];
    }
  };

  const handleAddCard = () => {
    if (!cardNumber || !cardHolder || !expiryDate || !cvv) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    // Basic validation
    if (cardNumber.replace(/\s/g, '').length < 16) {
      Alert.alert('Error', 'Número de tarjeta inválido');
      return;
    }

    const [month, year] = expiryDate.split('/');
    const last4 = cardNumber.slice(-4);

    // Detect card type (simple detection)
    let cardType: 'visa' | 'mastercard' | 'amex' = 'visa';
    if (cardNumber.startsWith('4')) cardType = 'visa';
    else if (cardNumber.startsWith('5')) cardType = 'mastercard';
    else if (cardNumber.startsWith('3')) cardType = 'amex';

    const newCard: PaymentCard = {
      id: Date.now().toString(),
      type: cardType,
      last4,
      expiryMonth: month,
      expiryYear: year,
      holderName: cardHolder,
      isDefault: cards.length === 0,
    };

    setCards([...cards, newCard]);
    setShowAddCardModal(false);

    // Reset form
    setCardNumber('');
    setCardHolder('');
    setExpiryDate('');
    setCvv('');

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Éxito', 'Tarjeta agregada correctamente');
  };

  const handleDeleteCard = (cardId: string) => {
    Alert.alert(
      'Eliminar tarjeta',
      '¿Estás seguro que deseas eliminar esta tarjeta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            setCards(cards.filter(card => card.id !== cardId));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleSetDefault = (cardId: string) => {
    setCards(cards.map(card => ({
      ...card,
      isDefault: card.id === cardId,
    })));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    setCardNumber(formatted.slice(0, 19)); // Max 16 digits + 3 spaces
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      setExpiryDate(cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4));
    } else {
      setExpiryDate(cleaned);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header with Black Overlay */}
      <View style={[styles.headerOverlay, { paddingTop: insets.top + 20 }]}>
        <LinearGradient
          colors={['rgba(0, 0, 0, 0.95)', 'rgba(0, 0, 0, 0.8)', 'rgba(0, 0, 0, 0)']}
          locations={[0, 0.7, 1]}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.headerContent}>
          {/* Back Button */}
          <TouchableOpacity
            style={styles.glassBackButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            activeOpacity={0.8}
          >
            <GlassView
              glassEffectStyle="regular"
              isInteractive={true}
              tintColor="rgba(255,255,255,0)"
              style={styles.glassViewButton}
            >
              <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
            </GlassView>
          </TouchableOpacity>

          <Text style={styles.title}>Métodos de pago</Text>

          <View style={styles.glassBackButton} />
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cards List */}
        {cards.map((card) => (
          <View key={card.id} style={styles.cardContainer}>
            <LinearGradient
              colors={getCardColor(card.type)}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Card Header */}
              <View style={styles.cardHeader}>
                <Ionicons name={getCardIcon(card.type)} size={40} color="#FFFFFF" />
                {card.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>Principal</Text>
                  </View>
                )}
              </View>

              {/* Card Number */}
              <Text style={styles.cardNumber}>•••• •••• •••• {card.last4}</Text>

              {/* Card Footer */}
              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.cardLabel}>Titular</Text>
                  <Text style={styles.cardHolder}>{card.holderName}</Text>
                </View>
                <View>
                  <Text style={styles.cardLabel}>Vence</Text>
                  <Text style={styles.cardExpiry}>{card.expiryMonth}/{card.expiryYear}</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Card Actions */}
            <View style={styles.cardActions}>
              {!card.isDefault && (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleSetDefault(card.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="checkmark-circle-outline" size={20} color="#007AFF" />
                  <Text style={styles.actionButtonText}>Establecer como principal</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteCard(card.id)}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Add Card Button */}
        <TouchableOpacity
          style={styles.addCardButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowAddCardModal(true);
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="add-circle-outline" size={24} color="#007AFF" />
          <Text style={styles.addCardButtonText}>Agregar nueva tarjeta</Text>
        </TouchableOpacity>

        {cards.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="card-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.emptyTitle}>No hay tarjetas guardadas</Text>
            <Text style={styles.emptySubtitle}>Agrega una tarjeta para realizar pagos más rápido</Text>
          </View>
        )}
      </ScrollView>

      {/* Add Card Modal */}
      <Modal
        visible={showAddCardModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddCardModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowAddCardModal(false);
          }}
        >
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFillObject} />

          <Pressable
            style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Handle Bar */}
            <View style={styles.handleBar} />

            {/* Modal Title */}
            <Text style={styles.modalTitle}>Agregar tarjeta</Text>

            {/* Form */}
            <View style={styles.form}>
              {/* Card Number */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Número de tarjeta</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor="#666666"
                  value={cardNumber}
                  onChangeText={formatCardNumber}
                  keyboardType="number-pad"
                  maxLength={19}
                />
              </View>

              {/* Card Holder */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nombre del titular</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Como aparece en la tarjeta"
                  placeholderTextColor="#666666"
                  value={cardHolder}
                  onChangeText={setCardHolder}
                  autoCapitalize="characters"
                />
              </View>

              {/* Expiry and CVV */}
              <View style={styles.inputRow}>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Fecha de vencimiento</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="MM/AA"
                    placeholderTextColor="#666666"
                    value={expiryDate}
                    onChangeText={formatExpiryDate}
                    keyboardType="number-pad"
                    maxLength={5}
                  />
                </View>

                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>CVV</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="123"
                    placeholderTextColor="#666666"
                    value={cvv}
                    onChangeText={(text) => setCvv(text.replace(/\D/g, '').slice(0, 4))}
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry
                  />
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleAddCard}
                activeOpacity={0.8}
              >
                <Text style={styles.submitButtonText}>Agregar tarjeta</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  glassBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  glassViewButton: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...Typography.title3,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 120,
    paddingBottom: 100,
  },
  cardContainer: {
    marginBottom: 24,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    height: 200,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  defaultBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  defaultBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  cardNumber: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  cardHolder: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cardExpiry: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  deleteButton: {
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  actionButtonText: {
    ...Typography.body,
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  deleteButtonText: {
    color: '#FF3B30',
  },
  addCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#2C2C2E',
    borderStyle: 'dashed',
  },
  addCardButtonText: {
    ...Typography.body,
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyTitle: {
    ...Typography.title3,
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  emptySubtitle: {
    ...Typography.body,
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContent: {
    backgroundColor: '#1C1C1E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#3A3A3C',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    ...Typography.title2,
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 24,
    textAlign: 'center',
  },
  form: {
    gap: 20,
    marginBottom: 20,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    ...Typography.subheadline,
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  input: {
    ...Typography.body,
    fontSize: 16,
    color: '#FFFFFF',
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  submitButtonText: {
    ...Typography.body,
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
