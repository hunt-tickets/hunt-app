import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Alert,
  Image,
  Dimensions,
  RefreshControl,
  Share,
  TextInput,
  ScrollView as RNScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView, GlassContainer, isLiquidGlassAvailable } from 'expo-glass-effect';
import { BlurView } from 'expo-blur';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as Calendar from 'expo-calendar';
import { Typography, FontFamily } from '../../constants/fonts';
import LocationSelectorModal from '../../components/location-selector-modal';
import { NativeButton } from '../../components/native-button';
import LiquidGlassCard from '../../components/liquid-glass-card';
import { useTheme, Theme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { ApiService, Event, formatEventDate, getEventImageUrl, getEventVenue } from '../../lib/api';
import SupportModal from '../../components/support-modal';
import CustomRefreshLoader from '../../components/custom-refresh-loader';
import InitialLoadingAnimation from '../../components/initial-loading-animation';
import ShareCardModal from '../../components/share-card-modal';
import NotificationsModal from '../../components/notifications-modal';
import { useNotifications } from '@novu/react-native';
// Native Tabs work perfectly, keeping header custom for now

const { width } = Dimensions.get('window');

// Calculate card dimensions for 4:3 ratio (4 height, 3 width)
const CARD_HORIZONTAL_PADDING = 40; // 20px on each side
const CARD_WIDTH = width - CARD_HORIZONTAL_PADDING;
const CARD_HEIGHT = (CARD_WIDTH * 4) / 3; // 4:3 ratio where 4 is height

export default function HomeScreen() {
  const { theme } = useTheme();
  const { user, session } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('Medellín'); // Default fallback
  const [isDetectingInitialLocation, setIsDetectingInitialLocation] = useState(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [greeting, setGreeting] = useState('Hola');
  const [loading, setLoading] = useState(true);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedEventToShare, setSelectedEventToShare] = useState<Event | null>(null);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<RNScrollView>(null);

  // Logo animation values
  const logoLetterSpacing = useSharedValue(1);
  const logoOpacity = useSharedValue(1);

  // Get unread notifications count
  const { notifications: unreadNotifications = [] } = useNotifications({ read: false });
  const unreadCount = unreadNotifications.length;

  // Animation values for custom refresh indicator
  const refreshProgress = useSharedValue(0);
  const pullDistance = useSharedValue(0);

  // Check if native Liquid Glass is available (iOS 26+)
  const liquidGlassSupported = isLiquidGlassAvailable();

  // Load events and detect location when app starts
  useEffect(() => {
    detectInitialLocation();
    loadEvents();
    // Log liquid glass availability for debugging
    if (__DEV__) {
      console.log('🔮 Liquid Glass Native Support:', liquidGlassSupported ? 'Available (iOS 26+)' : 'Not available (fallback)');
    }
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      // Get user's access token from auth context
      const userToken = session?.accessToken;
      const response = await ApiService.getMainEvents(userToken);
      setEvents(response.events);
      setGreeting(response.greeting);
    } catch (error) {
      console.error('Error loading events:', error);

      // Check if it's an authentication error and redirect to login
      if (error instanceof Error && error.message.includes('Authentication required')) {
        router.replace('/auth/login');
        return;
      }

      // Keep empty events array as fallback for other errors
    } finally {
      setLoading(false);
    }
  };

  const detectInitialLocation = async () => {
    try {
      setIsDetectingInitialLocation(true);

      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === 'granted') {
        // We already have permissions, detect location
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const [address] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        if (address.city || address.region) {
          const cityName = address.city || address.region || 'Ubicación detectada';
          setSelectedLocation(cityName);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      } else {
        // Request permissions for next time, but don't detect now
      }
    } catch (error) {
      console.error('Error detecting initial location:', error);
      // Keep default location (Medellín)
    } finally {
      setIsDetectingInitialLocation(false);
    }
  };
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Haptic feedback al iniciar
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    refreshProgress.value = withTiming(1, { duration: 400 });

    try {
      await loadEvents();
      // Haptic feedback de éxito
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error refreshing events:', error);
      // Haptic feedback de error
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      refreshProgress.value = withTiming(0, { duration: 300 });
      setRefreshing(false);
    }
  }, []);

  const handleShare = (event: Event) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedEventToShare(event);
    setShowShareModal(true);
  };

  const handleAddToCalendar = async (event: Event) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      Alert.alert(
        'Añadir a calendario',
        `¿Deseas añadir "${event.name}" a tu calendario?`,
        [
          {
            text: 'Cancelar',
            style: 'cancel',
            onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
          },
          {
            text: 'Añadir',
            onPress: async () => {
              try {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                // Request calendar permissions
                const { status } = await Calendar.requestCalendarPermissionsAsync();
                if (status !== 'granted') {
                  Alert.alert('Permiso denegado', 'Necesitas permitir el acceso al calendario para añadir eventos.');
                  return;
                }

                // Get default calendar
                const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
                const defaultCalendar = calendars.find(cal => cal.allowsModifications) || calendars[0];

                if (!defaultCalendar) {
                  Alert.alert('Error', 'No se encontró un calendario disponible.');
                  return;
                }

                // Parse event date - assuming event has a date field
                const eventDate = new Date(event.date);
                const endDate = new Date(eventDate);
                endDate.setHours(endDate.getHours() + 3); // Default 3 hour duration

                // Create calendar event
                await Calendar.createEventAsync(defaultCalendar.id, {
                  title: event.name,
                  location: getEventVenue(event),
                  startDate: eventDate,
                  endDate: endDate,
                  notes: event.description || `Evento en Hunt: ${event.url}`,
                  timeZone: 'America/Bogota',
                });

                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Alert.alert('¡Listo!', 'El evento ha sido añadido a tu calendario.');
              } catch (error) {
                console.error('Error adding to calendar:', error);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                Alert.alert('Error', 'No se pudo añadir el evento al calendario.');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in handleAddToCalendar:', error);
    }
  };

  const handleOptions = (event: Event) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Opciones',
      `¿Qué quieres hacer con ${event.name}?`,
      [
        { text: 'Compartir', onPress: () => handleShare(event) },
        { text: 'Favorito', onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }},
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const handleEventPress = (event: Event) => {

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const path = `/event/${event.id}`;


      const directPath = `/event/${event.id}`;
      // Try direct string navigation instead of object
      router.push(directPath);
      return; // Exit early to test this approach

      const navigationParams = { pathname: '/(tabs)/event/[id]' as const, params: { id: event.id } };

      router.push(navigationParams);

    } catch (error) {
      console.error('🔴 [Homepage] Navigation error:', error);
      console.error('🔴 [Homepage] Error stack:', error instanceof Error ? error.stack : 'No stack');
      Alert.alert('Error de navegación', `No se pudo navegar al evento. Error: ${error}`);
    }
  };


  const toggleLocationModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowLocationModal(!showLocationModal);
  };

  const handleLocationSelect = (city: string) => {
    setSelectedLocation(city);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // Removed auto-close behavior from modal interaction as per update instructions
  };

  const handleLogoPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Animate letter spacing: expand then return
    logoLetterSpacing.value = withTiming(4, {
      duration: 250,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1), // ease in-out
    }, () => {
      // Hold expanded state for a moment before returning
      setTimeout(() => {
        logoLetterSpacing.value = withTiming(1, {
          duration: 400,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
      }, 150);
    });

    // Animate opacity: slightly dim then return
    logoOpacity.value = withTiming(0.7, {
      duration: 250,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    }, () => {
      setTimeout(() => {
        logoOpacity.value = withTiming(1, {
          duration: 400,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
      }, 150);
    });

    // Scroll to top
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  // TODO: Implement city filtering when API includes venue_city field
  // For now, show all events regardless of selected location
  const filteredEvents = events;

  // Custom scroll handler to track pull distance
  const handleScroll = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;

    // Track pull distance for light effect (negative offset means pulling down)
    if (offsetY < 0) {
      pullDistance.value = Math.abs(offsetY);
    } else {
      pullDistance.value = 0;
    }
  }, []);

  // Animated style for pull loader - must be before any conditional return
  const pullLoaderAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      pullDistance.value,
      [0, 30, 60],
      [0, 0.5, 1],
      Extrapolate.CLAMP
    );
    const translateY = interpolate(
      pullDistance.value,
      [0, 60, 120],
      [-80, -30, 0],
      Extrapolate.CLAMP
    );
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  // Animated style for logo
  const logoAnimatedStyle = useAnimatedStyle(() => {
    return {
      letterSpacing: logoLetterSpacing.value,
      opacity: logoOpacity.value,
    };
  });

  const styles = createStyles(theme);

  // Show initial loading animation
  if (loading && events.length === 0) {
    return <InitialLoadingAnimation />;
  }

  return (
    <View style={styles.container}>
      <StatusBar style={theme.isDark ? "light" : "dark"} />

      {/* Custom Loader during pull - Shows while pulling */}
      <Animated.View
        style={[
          styles.pullLoaderContainer,
          pullLoaderAnimatedStyle,
        ]}
        pointerEvents="none"
      >
        <CustomRefreshLoader />
      </Animated.View>

      {/* Header with Gradient Overlay */}
      <View style={[styles.headerOverlay, { paddingTop: insets.top + 12 }]}>
        {/* Dark Gradient Overlay */}
        <LinearGradient
          colors={theme.colors.gradientOverlay}
          locations={[0, 1]}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.headerContent}>
          {/* Logo */}
          <View style={styles.greetingContainer}>
            <Pressable onPress={handleLogoPress}>
              <Animated.Text style={[styles.logo, logoAnimatedStyle]}>
                HUNT
              </Animated.Text>
            </Pressable>
          </View>

          {/* Header Right Buttons */}
          <View style={styles.headerActionsContainer}>
            {/* Location Button */}
            <Pressable
              style={styles.headerActionButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                toggleLocationModal();
              }}
            >
              <GlassView
                glassEffectStyle="clear"
                isInteractive={true}
                style={styles.headerActionGlass}
              >
                <Ionicons name="location" size={22} color="#FFFFFF" />
              </GlassView>
            </Pressable>

            {/* Support Button */}
            <Pressable
              style={styles.headerActionButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowSupportModal(true);
              }}
            >
              <GlassView
                glassEffectStyle="clear"
                isInteractive={true}
                style={styles.headerActionGlass}
              >
                <Ionicons name="headset" size={22} color="#FFFFFF" />
              </GlassView>
            </Pressable>

            {/* Notifications Button */}
            <Pressable
              style={styles.headerActionButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowNotificationsModal(true);
              }}
            >
              <GlassView
                glassEffectStyle="clear"
                isInteractive={true}
                style={styles.headerActionGlass}
              >
                <Ionicons name="notifications" size={22} color="#FFFFFF" />
                {unreadCount > 0 && <View style={styles.notificationBadge} />}
              </GlassView>
            </Pressable>
          </View>
        </View>

      </View>

      {/* Events Feed */}
      <RNScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        scrollToOverflowEnabled={true}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="transparent"
            colors={["transparent"]}
            progressViewOffset={0}
          />
        }
      >
        {filteredEvents.length > 0 ? (
          <>
            {filteredEvents.map((event, index) => (
              <LiquidGlassCard
                key={event.id}
                event={event}
                index={index}
                onPress={() => handleEventPress(event)}
                onShare={() => handleShare(event)}
                onAddToCalendar={() => handleAddToCalendar(event)}
              />
            ))}
          </>
        ) : events.length > 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.emptyTitle}>No hay eventos en {selectedLocation}</Text>
            <Text style={styles.emptySubtitle}>Intenta seleccionar otra ciudad</Text>
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.emptyTitle}>No hay eventos disponibles</Text>
            <Text style={styles.emptySubtitle}>Desliza hacia abajo para actualizar</Text>
          </View>
        )}
      </RNScrollView>

      {/* Location Selector Modal */}
      <LocationSelectorModal
        visible={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        onSelectLocation={handleLocationSelect}
        currentLocation={selectedLocation}
      />

      {/* Support Modal */}
      <SupportModal
        visible={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />

      {/* Share Card Modal */}
      {selectedEventToShare && (
        <ShareCardModal
          visible={showShareModal}
          onClose={() => {
            setShowShareModal(false);
            setSelectedEventToShare(null);
          }}
          event={selectedEventToShare}
        />
      )}

      {/* Notifications Modal */}
      <NotificationsModal
        visible={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
      />

    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20, // Only bottom padding, top is handled manually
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
  greetingContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuButton: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  liquidGlassButton: {
    width: 40,
    height: 40,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  liquidGlassBlur: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    overflow: 'hidden',
  },
  liquidGlassOverlay: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  greetingText: {
    flex: 1,
  },
  logo: {
    fontFamily: 'LOT',
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: 1,
  },
  greeting: {
    ...Typography.title2,
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    ...Typography.caption,
    color: theme.colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  nativeButtonContainer: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  iosSystemButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    // iOS system button styling
    borderWidth: 0,
  },
  androidSystemButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  headerActionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerActionButton: {
    width: 48,
    height: 48,
  },
  headerActionGlass: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    backgroundColor: '#FF3B30',
    borderRadius: 5,
    borderWidth: 2,
    borderColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingTop: 140, // Header height + extra spacing
    paddingBottom: 120, // Bottom spacing for tab bar + extra
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    gap: 16,
  },
  emptyTitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 16,
    textAlign: 'center',
  },
  pullLoaderContainer: {
    position: 'absolute',
    top: 140,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
});