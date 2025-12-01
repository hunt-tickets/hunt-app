import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Dimensions,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from 'expo-glass-effect';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Typography } from '../../constants/fonts';
import { useTheme, Theme } from '../../contexts/ThemeContext';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import TicketDetailModal from '../../components/TicketDetailModal';

const { height } = Dimensions.get('window');

export default function BilleteraScreen() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<'entradas' | 'cashless'>('entradas');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [ticketFilter, setTicketFilter] = useState<'proximo' | 'pasado'>('proximo');
  const [ticketFilterIndex, setTicketFilterIndex] = useState(0);
  const [transactionTab, setTransactionTab] = useState<'todas' | 'recargas' | 'pagos' | 'retiros'>('todas');
  const [transactionSelectedIndex, setTransactionSelectedIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [showComingSoonOverlay, setShowComingSoonOverlay] = useState(true);
  const [ticketDetailVisible, setTicketDetailVisible] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<typeof entradas[0] | null>(null);
  const insets = useSafeAreaInsets();

  // QR Modal animations
  const translateY = useSharedValue(height);
  const backdropOpacity = useSharedValue(0);
  const modalOpacity = useSharedValue(0);
  const blurRadius = useSharedValue(0);

  React.useEffect(() => {
    if (qrModalVisible) {
      backdropOpacity.value = withTiming(1, { duration: 400 });
      blurRadius.value = withTiming(1, { duration: 350 });
      modalOpacity.value = withTiming(1, { duration: 300 });
      translateY.value = withSpring(0, {
        damping: 30,
        stiffness: 400,
        mass: 1,
      });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 300 });
      blurRadius.value = withTiming(0, { duration: 200 });
      modalOpacity.value = withTiming(0, { duration: 250 });
      translateY.value = withSpring(height * 0.2, {
        damping: 25,
        stiffness: 500,
        mass: 0.8,
      });
    }
  }, [qrModalVisible]);

  // Auto-hide coming soon overlay after 2 seconds
  React.useEffect(() => {
    if (activeTab === 'cashless' && showComingSoonOverlay) {
      const timer = setTimeout(() => {
        setShowComingSoonOverlay(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [activeTab, showComingSoonOverlay]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const handleTabPress = (tab: 'entradas' | 'cashless') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
  };

  const handleSegmentChange = (event: any) => {
    const index = event.nativeEvent.selectedSegmentIndex;
    setSelectedIndex(index);
    setActiveTab(index === 0 ? 'entradas' : 'cashless');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleTicketFilterChange = (event: any) => {
    const index = event.nativeEvent.selectedSegmentIndex;
    setTicketFilterIndex(index);
    setTicketFilter(index === 0 ? 'proximo' : 'pasado');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleTransactionSegmentChange = (event: any) => {
    const index = event.nativeEvent.selectedSegmentIndex;
    setTransactionSelectedIndex(index);
    setTransactionTab(
      index === 0 ? 'todas' :
      index === 1 ? 'recargas' :
      index === 2 ? 'pagos' : 'retiros'
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleCloseQR = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    runOnJS(setQrModalVisible)(false);
  };

  // Mock data para entradas
  const entradas = [
    {
      id: 1,
      evento: 'MARÍA HELENA AMADOR',
      fecha: '29 Sep 2024',
      ubicacion: 'Gimnasio Moderno',
      precio: '$150.000',
      estado: 'proximo' as const,
      image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&h=600&fit=crop',
    },
    {
      id: 2,
      evento: 'INSIDE PRESENTA',
      fecha: '20 Sep 2024',
      ubicacion: 'Teatro Nacional',
      precio: '$85.000',
      estado: 'pasado' as const,
      image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&h=600&fit=crop',
    },
    {
      id: 3,
      evento: 'FESTIVAL DE MÚSICA',
      fecha: '15 Oct 2024',
      ubicacion: 'Parque Central',
      precio: '$200.000',
      estado: 'proximo' as const,
      image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=600&fit=crop',
    },
    {
      id: 4,
      evento: 'TECHNO NIGHT',
      fecha: '05 Nov 2024',
      ubicacion: 'Club Electrónico',
      precio: '$120.000',
      estado: 'proximo' as const,
      image: 'https://images.unsplash.com/photo-1571266028243-d220e4f4e45f?w=800&h=600&fit=crop',
    },
    {
      id: 5,
      evento: 'JAZZ FESTIVAL',
      fecha: '12 Ago 2024',
      ubicacion: 'Teatro Colón',
      precio: '$95.000',
      estado: 'pasado' as const,
      image: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&h=600&fit=crop',
    },
  ];

  // Filtrar entradas
  const filteredEntradas = entradas.filter(entrada => {
    return entrada.estado === ticketFilter;
  });

  const handleTicketPress = (ticket: typeof entradas[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTicket(ticket);
  };

  const handleTicketExpand = (ticket: typeof entradas[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedTicket(ticket);
    setTicketDetailVisible(true);
  };

  // Mock data para transacciones
  const todasTransacciones = [
    {
      id: 1,
      tipo: 'recarga',
      monto: '+$50.000',
      descripcion: 'Recarga desde tarjeta',
      fecha: '28 Sep 2024',
    },
    {
      id: 2,
      tipo: 'compra',
      monto: '-$12.000',
      descripcion: 'Compra en Food Truck',
      fecha: '28 Sep 2024',
    },
    {
      id: 3,
      tipo: 'compra',
      monto: '-$8.500',
      descripcion: 'Bebida en Bar Principal',
      fecha: '28 Sep 2024',
    },
    {
      id: 4,
      tipo: 'transferencia',
      monto: '-$25.000',
      descripcion: 'Transferencia a Luis',
      fecha: '27 Sep 2024',
    },
  ];

  const recargas = [
    {
      id: 1,
      tipo: 'recarga',
      monto: '+$50.000',
      descripcion: 'Recarga desde tarjeta',
      fecha: '28 Sep 2024',
    },
    {
      id: 2,
      tipo: 'recarga',
      monto: '+$100.000',
      descripcion: 'Recarga desde banco',
      fecha: '25 Sep 2024',
    },
    {
      id: 3,
      tipo: 'recarga',
      monto: '+$30.000',
      descripcion: 'Recarga desde efectivo',
      fecha: '22 Sep 2024',
    },
  ];

  const pagos = [
    {
      id: 1,
      tipo: 'pago',
      monto: '-$12.000',
      descripcion: 'Compra en Food Truck',
      fecha: '28 Sep 2024',
    },
    {
      id: 2,
      tipo: 'pago',
      monto: '-$8.500',
      descripcion: 'Bebida en Bar Principal',
      fecha: '28 Sep 2024',
    },
    {
      id: 3,
      tipo: 'pago',
      monto: '-$35.000',
      descripcion: 'Entrada concierto',
      fecha: '25 Sep 2024',
    },
  ];

  const retiros = [
    {
      id: 1,
      tipo: 'retiro',
      monto: '-$100.000',
      descripcion: 'Retiro a cuenta bancaria',
      fecha: '26 Sep 2024',
    },
    {
      id: 2,
      tipo: 'retiro',
      monto: '-$50.000',
      descripcion: 'Retiro en efectivo',
      fecha: '23 Sep 2024',
    },
    {
      id: 3,
      tipo: 'retiro',
      monto: '-$75.000',
      descripcion: 'Retiro a PayPal',
      fecha: '20 Sep 2024',
    },
  ];

  const saldoCashless = 59500;
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar style={theme.isDark ? "light" : "dark"} />

      {/* Header with Gradient Overlay */}
      <View style={[styles.headerOverlay, { paddingTop: insets.top + 20 }]}>
        <LinearGradient
          colors={theme.colors.gradientOverlay}
          locations={[0, 0.7, 1]}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.headerContent}>
          <Text style={styles.title}>Billetera</Text>

          {/* Native iOS Segmented Control */}
          <SegmentedControl
            values={['Entradas', 'Cashless']}
            selectedIndex={selectedIndex}
            onChange={handleSegmentChange}
            style={styles.headerSegmentedControl}
          />
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ffffff"
          />
        }
      >
        {activeTab === 'entradas' ? (
          <View style={styles.entradasContent}>
            {/* Filter Tabs */}
            <View style={styles.filtersContainer}>
              <SegmentedControl
                values={['Próximos', 'Pasados']}
                selectedIndex={ticketFilterIndex}
                onChange={handleTicketFilterChange}
                style={styles.segmentedControl}
              />
            </View>

            {/* Tickets List */}
            {filteredEntradas.length > 0 ? (
              <View style={styles.ticketsList}>
                {filteredEntradas.map((ticket, index) => (
                  <TouchableOpacity
                    key={ticket.id}
                    style={styles.ticketCard}
                    onPress={() => handleTicketExpand(ticket)}
                    activeOpacity={0.9}
                  >
                    {/* Ticket Image */}
                    <Image source={{ uri: ticket.image }} style={styles.ticketImage} />

                    {/* Ticket Content */}
                    <View style={styles.ticketContent}>
                      {/* Event Title */}
                      <Text style={styles.ticketEventName}>{ticket.evento}</Text>

                      {/* Event Info */}
                      <View style={styles.ticketInfoRow}>
                        <View style={styles.ticketInfoItem}>
                          <Ionicons name="calendar-outline" size={16} color={theme.colors.textSecondary} />
                          <Text style={styles.ticketInfoText}>{ticket.fecha}</Text>
                        </View>
                        <View style={styles.ticketInfoItem}>
                          <Ionicons name="location-outline" size={16} color={theme.colors.textSecondary} />
                          <Text style={styles.ticketInfoText}>{ticket.ubicacion}</Text>
                        </View>
                      </View>
                    </View>

                    {/* QR Button with Badge */}
                    <TouchableOpacity
                      style={styles.ticketQrButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setQrModalVisible(true);
                      }}
                    >
                      <Ionicons name="qr-code-outline" size={20} color="#ffffff" />
                      {/* Quantity Badge */}
                      <View style={styles.qrBadge}>
                        <Text style={styles.qrBadgeText}>1</Text>
                      </View>
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="ticket-outline" size={64} color={theme.colors.textTertiary} />
                <Text style={styles.emptyStateTitle}>No hay tickets</Text>
                <Text style={styles.emptyStateSubtitle}>
                  Tus tickets aparecerán aquí
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.cashlessContent}>
            {/* Coming Soon Overlay */}
            {showComingSoonOverlay && (
              <View style={styles.comingSoonOverlay}>
                <GlassView glassEffectStyle="regular" tintColor="rgba(0,0,0,0.5)" style={styles.comingSoonBlur}>
                  <View style={styles.comingSoonContent}>
                    <Ionicons name="time-outline" size={48} color="rgba(255, 255, 255, 0.8)" />
                    <Text style={styles.comingSoonTitle}>Próximamente</Text>
                    <View style={styles.benefitsList}>
                      <View style={styles.benefitItem}>
                        <Ionicons name="card-outline" size={16} color="rgba(255, 255, 255, 0.8)" />
                        <Text style={styles.benefitText}>Paga tickets y compras en eventos</Text>
                      </View>
                      <View style={styles.benefitItem}>
                        <Ionicons name="people-outline" size={16} color="rgba(255, 255, 255, 0.8)" />
                        <Text style={styles.benefitText}>Transfiere dinero a otros usuarios</Text>
                      </View>
                      <View style={styles.benefitItem}>
                        <Ionicons name="flash-outline" size={16} color="rgba(255, 255, 255, 0.8)" />
                        <Text style={styles.benefitText}>Recargas instantáneas</Text>
                      </View>
                      <View style={styles.benefitItem}>
                        <Ionicons name="wallet-outline" size={16} color="rgba(255, 255, 255, 0.8)" />
                        <Text style={styles.benefitText}>Retiros súper fáciles</Text>
                      </View>
                    </View>
                  </View>
                </GlassView>
              </View>
            )}
            {/* Saldo Box Rediseñado */}
            <View style={styles.saldoCard}>
              {/* Badge de Puntos */}
              <View style={styles.pointsBadge}>
                <Ionicons name="star" size={12} color="#ffffff" />
                <Text style={styles.pointsText}>2,450</Text>
              </View>

              {/* Header del Saldo */}
              <View style={styles.saldoHeader}>
                <View style={styles.saldoIcon}>
                  <Ionicons name="wallet" size={20} color="#ffffff" />
                </View>
                <View style={styles.saldoInfo}>
                  <Text style={styles.saldoLabel}>Saldo disponible</Text>
                  <Text style={styles.saldoMonto}>${saldoCashless.toLocaleString()}</Text>
                </View>
              </View>

              {/* Botones principales del saldo */}
              <View style={styles.mainButtonsRow}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Ionicons name="add" size={18} color={theme.colors.background} />
                  <Text style={styles.actionButtonText}>Recargar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Ionicons name="swap-horizontal" size={18} color={theme.colors.background} />
                  <Text style={styles.actionButtonText}>Transferir</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Boxes de acciones adicionales */}
            <View style={styles.additionalActionsGrid}>
              <TouchableOpacity
                style={styles.additionalActionBox}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setQrModalVisible(true);
                }}
              >
                <View style={styles.additionalActionIcon}>
                  <Ionicons name="qr-code" size={24} color={theme.colors.text} />
                </View>
                <Text style={styles.additionalActionTitle}>Ver QR</Text>
                <Text style={styles.additionalActionSubtitle}>Código personal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.additionalActionBox}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <View style={styles.additionalActionIcon}>
                  <Ionicons name="watch" size={24} color={theme.colors.text} />
                </View>
                <Text style={styles.additionalActionTitle}>Manillas</Text>
                <Text style={styles.additionalActionSubtitle}>Conectar dispositivo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.additionalActionBox}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <View style={styles.additionalActionIcon}>
                  <Ionicons name="wallet" size={24} color={theme.colors.text} />
                </View>
                <Text style={styles.additionalActionTitle}>Apple Wallet</Text>
                <Text style={styles.additionalActionSubtitle}>Añadir tarjeta</Text>
              </TouchableOpacity>
            </View>

            {/* Transacciones con tabs */}
            <View style={styles.transaccionesSection}>
              <View style={styles.transaccionesHeader}>
                <SegmentedControl
                  values={['Todas', 'Recargas', 'Pagos', 'Retiros']}
                  selectedIndex={transactionSelectedIndex}
                  onChange={handleTransactionSegmentChange}
                  style={styles.transactionSegmentedControl}
                />
              </View>

              {/* Renderizar transacciones según el tab seleccionado */}
              {(transactionTab === 'todas' ? todasTransacciones :
                transactionTab === 'recargas' ? recargas :
                transactionTab === 'pagos' ? pagos : retiros)
                .map((transaccion) => (
                <View key={transaccion.id} style={styles.transaccionItem}>
                  <View style={styles.transaccionIcon}>
                    <Ionicons
                      name={
                        transaccion.tipo === 'recarga' ? 'add' :
                        transaccion.tipo === 'pago' ? 'card' :
                        transaccion.tipo === 'retiro' ? 'remove' :
                        transaccion.tipo === 'transferencia' ? 'swap-horizontal' : 'remove'
                      }
                      size={20}
                      color={theme.colors.text}
                    />
                  </View>
                  <View style={styles.transaccionInfo}>
                    <Text style={styles.transaccionDescripcion}>{transaccion.descripcion}</Text>
                    <Text style={styles.transaccionFecha}>{transaccion.fecha}</Text>
                  </View>
                  <Text style={styles.transaccionMonto}>{transaccion.monto}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* QR Modal - Bottom Sheet Style */}
      <Modal transparent visible={qrModalVisible} statusBarTranslucent>
        <View style={styles.qrModalContainer}>
          <Animated.View style={[styles.qrBackdrop, useAnimatedStyle(() => ({ opacity: backdropOpacity.value }))]}>
            <Animated.View style={[StyleSheet.absoluteFillObject, useAnimatedStyle(() => ({ opacity: blurRadius.value }))]}>
              <GlassView
                glassEffectStyle="regular"
                tintColor="rgba(0,0,0,0.5)"
                style={StyleSheet.absoluteFillObject}
              />
            </Animated.View>
            <TouchableOpacity
              style={StyleSheet.absoluteFillObject}
              onPress={handleCloseQR}
              activeOpacity={1}
            />
          </Animated.View>

          <Animated.View style={[
            styles.qrModalContent,
            useAnimatedStyle(() => ({
              transform: [{ translateY: translateY.value }],
              opacity: modalOpacity.value,
            })),
            { paddingBottom: insets.bottom + 20 }
          ]}>
            {/* Handle */}
            <View style={styles.qrHandle} />

            {/* Content Container */}
            <View style={styles.qrContent}>
              {/* User Info Header */}
              <View style={styles.qrUserHeader}>
                <View style={styles.qrProfileSection}>
                  <View style={styles.qrUserAvatar}>
                    <Text style={styles.qrUserInitials}>LF</Text>
                  </View>
                  <View style={styles.qrUserDetails}>
                    <Text style={styles.qrUserName}>Luis Fernández</Text>
                    <Text style={styles.qrUserSubtext}>ID: LF-2024-8753</Text>
                  </View>
                </View>
              </View>

              {/* QR Code Container */}
              <View style={styles.qrMainContainer}>
                <View style={styles.qrCodeContainer}>
                  <QRCode
                    value={JSON.stringify({
                      userId: 'LF-2024-8753',
                      name: 'Luis Fernández',
                      type: 'transfer',
                      timestamp: Date.now()
                    })}
                    size={200}
                    color="#1a1a1a"
                    backgroundColor="#ffffff"
                    logoSize={40}
                    logoBackgroundColor="transparent"
                  />
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.qrActions}>
                <TouchableOpacity style={styles.qrActionButton}>
                  <View style={styles.qrActionIcon}>
                    <Ionicons name="share-outline" size={20} color="#007AFF" />
                  </View>
                  <Text style={styles.qrActionText}>Compartir</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.qrActionButton}>
                  <View style={styles.qrActionIcon}>
                    <Ionicons name="download-outline" size={20} color="#007AFF" />
                  </View>
                  <Text style={styles.qrActionText}>Guardar</Text>
                </TouchableOpacity>
              </View>

              {/* Instructions */}
              <Text style={styles.qrInstructionsText}>
                Usa este código para recibir transferencias o identificarte en eventos
              </Text>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Ticket Detail Modal */}
      <TicketDetailModal
        visible={ticketDetailVisible}
        ticket={selectedTicket}
        onClose={() => setTicketDetailVisible(false)}
      />
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  // Header overlay like home screen
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
    height: 140,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  title: {
    ...Typography.title1,
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.text,
  },
  headerSegmentedControl: {
    width: 180,
    height: 36,
  },

  content: {
    flex: 1,
    paddingTop: 140, // Increased padding to prevent overlap
  },

  // Entradas Content
  entradasContent: {
    paddingHorizontal: 16,
  },
  filtersContainer: {
    marginBottom: 20,
  },
  segmentedControl: {
    width: '100%',
    height: 36,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },

  // Tickets List Styles
  ticketsList: {
    paddingBottom: 40,
  },
  ticketCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  ticketImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  ticketContent: {
    padding: 20,
  },
  ticketEventName: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 12,
    lineHeight: 28,
  },
  ticketInfoRow: {
    gap: 12,
  },
  ticketInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ticketInfoText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  ticketQrButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  qrBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  qrBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },

  // iOS 26 Cashless Glass
  cashlessContent: {
    paddingHorizontal: 16,
    position: 'relative',
  },

  // Coming Soon Overlay
  comingSoonOverlay: {
    position: 'absolute',
    top: -16,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comingSoonBlur: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 0,
  },
  comingSoonContent: {
    alignItems: 'center',
    gap: 16,
    padding: 40,
  },
  comingSoonTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  benefitsList: {
    gap: 12,
    alignItems: 'flex-start',
    width: '100%',
    paddingHorizontal: 40,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    flex: 1,
  },
  saldoCard: {
    backgroundColor: theme.colors.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  // Nuevo diseño del saldo
  pointsBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    zIndex: 1,
  },
  pointsText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  saldoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  saldoIcon: {
    width: 44,
    height: 44,
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: theme.colors.border,
  },
  saldoInfo: {
    flex: 1,
  },
  saldoLabel: {
    fontSize: 15,
    color: '#ffffff',
    marginBottom: 4,
    fontWeight: '400',
    opacity: 0.8,
  },
  saldoMonto: {
    fontSize: 32,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.8,
    marginBottom: 2,
  },
  saldoId: {
    fontSize: 13,
    color: '#ffffff',
    fontWeight: '400',
    opacity: 0.6,
  },
  mainButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 6,
    backgroundColor: '#ffffff',
    borderWidth: 0,
    minHeight: 60,
  },
  actionButtonText: {
    color: theme.colors.background,
    fontSize: 12,
    fontWeight: '600',
  },

  // Additional Actions Grid
  additionalActionsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  additionalActionBox: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  additionalActionIcon: {
    width: 48,
    height: 48,
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
  },
  additionalActionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  additionalActionSubtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '400',
    textAlign: 'center',
  },

  // iOS 26 Transacciones Glass
  transaccionesSection: {
    marginBottom: 40,
  },
  transaccionesHeader: {
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  transactionSegmentedControl: {
    width: '100%',
    height: 36,
  },
  transaccionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  transaccionIcon: {
    width: 44,
    height: 44,
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
  },
  transaccionInfo: {
    flex: 1,
  },
  transaccionDescripcion: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
    lineHeight: 22,
  },
  transaccionFecha: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    fontWeight: '400',
    lineHeight: 20,
  },
  transaccionMonto: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.text,
    letterSpacing: -0.2,
  },

  // QR Modal Styles - Bottom Sheet Style
  qrModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  qrBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  qrModalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    height: height * 0.75,
  },
  qrHandle: {
    width: 36,
    height: 4,
    backgroundColor: '#e5e5e5',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  qrContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  qrUserHeader: {
    marginBottom: 20,
  },
  qrProfileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  qrUserAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  qrUserInitials: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  qrUserDetails: {
    flex: 1,
  },
  qrUserName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  qrUserSubtext: {
    fontSize: 13,
    color: '#666666',
    fontWeight: '500',
  },
  qrMainContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  qrCodeContainer: {
    width: 240,
    height: 240,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    padding: 20,
  },
  qrActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  qrActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    gap: 8,
  },
  qrActionIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrActionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },
  qrInstructionsText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
});