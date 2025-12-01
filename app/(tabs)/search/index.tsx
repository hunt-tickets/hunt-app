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
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from 'expo-glass-effect';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../../../contexts/ThemeContext';
import { useAuth } from '../../../contexts/AuthContext';
import { ApiService, Event, formatEventDate, getEventImageUrl, getEventVenue } from '../../../lib/api';

const { width } = Dimensions.get('window');
const CARD_HORIZONTAL_PADDING = 32; // 16px on each side
const CARD_GAP = 12;
const CARD_WIDTH = (width - CARD_HORIZONTAL_PADDING - CARD_GAP) / 2;
const CARD_HEIGHT = CARD_WIDTH * 1.4; // Taller aspect ratio for grid

const MOCK_EVENTS: Event[] = [
  {
    id: 1,
    name: 'Festival de Música Electrónica',
    'date.num': '15',
    'date.month': 'DIC',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/1a1a1a/white?text=Festival',
    venue: { name: 'Parque Central' },
  },
  {
    id: 2,
    name: 'Concierto de Rock Nacional',
    'date.num': '20',
    'date.month': 'DIC',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/2a2a2a/white?text=Rock',
    venue: { name: 'Estadio Nacional' },
  },
  {
    id: 3,
    name: 'Teatro: Una Noche Especial',
    'date.num': '22',
    'date.month': 'DIC',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/3a3a3a/white?text=Teatro',
    venue: { name: 'Teatro Nacional' },
  },
  {
    id: 4,
    name: 'Stand Up Comedy Night',
    'date.num': '25',
    'date.month': 'DIC',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/4a4a4a/white?text=Comedy',
    venue: { name: 'Club de Comedia' },
  },
  {
    id: 5,
    name: 'Exposición de Arte Moderno',
    'date.num': '28',
    'date.month': 'DIC',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/1a1a1a/white?text=Arte',
    venue: { name: 'Museo de Arte' },
  },
  {
    id: 6,
    name: 'Festival Gastronómico',
    'date.num': '30',
    'date.month': 'DIC',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/2a2a2a/white?text=Food',
    venue: { name: 'Plaza Central' },
  },
  {
    id: 7,
    name: 'Partido de Fútbol Internacional',
    'date.num': '05',
    'date.month': 'ENE',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/3a3a3a/white?text=Fútbol',
    venue: { name: 'Estadio Nacional' },
  },
  {
    id: 8,
    name: 'Concierto Sinfónico',
    'date.num': '08',
    'date.month': 'ENE',
    url: 'https://example.com',
    image_url: 'https://placehold.co/600x800/4a4a4a/white?text=Sinfónico',
    venue: { name: 'Teatro Nacional' },
  },
];

export default function SearchScreen() {
  const { theme } = useTheme();
  const params = useLocalSearchParams();
  const [events] = useState<Event[]>(MOCK_EVENTS);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>(MOCK_EVENTS);
  const [loading] = useState(false);

  useEffect(() => {
    const query = params.q as string || '';
    handleSearch(query);
  }, [params.q]);

  const handleSearch = (query: string) => {
    if (query.trim() === '') {
      setFilteredEvents(events);
      return;
    }

    const filtered = events.filter(
      (event) =>
        event.name.toLowerCase().includes(query.toLowerCase()) ||
        getEventVenue(event).toLowerCase().includes(query.toLowerCase())
    );
    setFilteredEvents(filtered);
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
      <StatusBar style={theme.isDark ? "light" : "dark"} />

      {/* Events Grid */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        ) : (
          <View style={styles.eventsGrid}>
            {filteredEvents.map((event) => (
              <TouchableOpacity
                key={event.id}
                style={styles.eventCard}
                onPress={() => handleEventPress(event)}
                activeOpacity={0.9}
              >
                {/* Event Image */}
                <Image
                  source={{ uri: getEventImageUrl(event) }}
                  style={styles.eventImage}
                  resizeMode="cover"
                />

                {/* Gradient Overlay */}
                <LinearGradient
                  colors={['transparent', 'rgba(0, 0, 0, 0.6)', 'rgba(0, 0, 0, 0.9)']}
                  style={styles.eventOverlay}
                  locations={[0, 0.5, 1]}
                />

                {/* Date Badge */}
                <View style={styles.dateBadge}>
                  <GlassView
                    style={styles.dateBlur}
                    tintColor="rgba(0,0,0,0.5)"
                    glassEffectStyle="regular"
                  >
                    <View style={styles.dateContent}>
                      <Text style={styles.dateNumber}>{event['date.num']}</Text>
                      <Text style={styles.dateMonth}>{event['date.month']}</Text>
                    </View>
                  </GlassView>
                </View>

                {/* Event Content */}
                <View style={styles.eventContent}>
                  <Text style={styles.eventTitle} numberOfLines={2}>
                    {event.name}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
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
  dateBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  dateBlur: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  dateContent: {
    alignItems: 'center',
  },
  dateNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    lineHeight: 20,
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
  eventVenue: {
    fontSize: 11,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.6)',
  },
});
