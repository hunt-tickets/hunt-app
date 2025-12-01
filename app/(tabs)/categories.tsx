import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { ApiService, Event, formatEventDate, getEventImageUrl, getEventVenue } from '../../lib/api';

const { width } = Dimensions.get('window');
const CARD_HORIZONTAL_PADDING = 32; // 16px on each side
const CARD_GAP = 12;
const CARD_WIDTH = (width - CARD_HORIZONTAL_PADDING - CARD_GAP) / 2;
const CARD_HEIGHT = CARD_WIDTH * 1.4; // Taller aspect ratio for grid

export default function CategoriesScreen() {
  const { theme } = useTheme();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const userToken = session?.accessToken;
      const response = await ApiService.getMainEvents(userToken);
      setEvents(response.events);
    } catch (error) {
      console.error('Error loading events:', error);
      if (error instanceof Error && error.message.includes('Authentication required')) {
        router.replace('/auth/login');
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEventPress = (event: Event) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const directPath = `/event/${event.id}`;
      router.push(directPath);
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header with Black Overlay */}
      <View style={[styles.headerOverlay, { paddingTop: insets.top + 20 }]}>
        {/* Black gradient overlay */}
        <LinearGradient
          colors={['rgba(0, 0, 0, 0.95)', 'rgba(0, 0, 0, 0.8)', 'rgba(0, 0, 0, 0)']}
          locations={[0, 0.7, 1]}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.headerContent}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Buscar</Text>
            <Text style={styles.subtitle}>Explora todos los eventos</Text>
          </View>
        </View>
      </View>

      {/* Events Grid */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        ) : (
          <View style={styles.eventsGrid}>
            {events.map((event) => (
              <TouchableOpacity
                key={event.id}
                style={styles.eventCard}
                onPress={() => handleEventPress(event)}
                activeOpacity={0.9}
              >
                {/* Event Image - Using placeholder images */}
                <Image
                  source={{ uri: `https://picsum.photos/seed/${event.id}/400/600` }}
                  style={styles.eventImage}
                  resizeMode="cover"
                />

                {/* Gradient Overlay */}
                <LinearGradient
                  colors={['transparent', 'rgba(0, 0, 0, 0.6)', 'rgba(0, 0, 0, 0.9)']}
                  style={styles.eventOverlay}
                  locations={[0, 0.5, 1]}
                />

                {/* Event Content */}
                <View style={styles.eventContent}>
                  <Text style={styles.eventTitle} numberOfLines={2}>
                    {event.name}
                  </Text>
                  <Text style={styles.eventDate} numberOfLines={1}>
                    {formatEventDate(event)}
                  </Text>
                  <Text style={styles.eventVenue} numberOfLines={1}>
                    {getEventVenue(event)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  headerContent: {
    position: 'relative',
    zIndex: 1,
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 140, // Header height + extra spacing
    paddingBottom: 100, // Space for tab bar
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  eventsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  eventCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  eventImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  eventOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  eventContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 18,
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 2,
  },
  eventVenue: {
    fontSize: 11,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.6)',
  },
});
