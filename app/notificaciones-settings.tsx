import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from 'expo-glass-effect';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { useTheme, Theme } from '../contexts/ThemeContext';
import { Typography } from '../constants/fonts';

// Sound files - must be imported statically for React Native
const SOUND_FILES = {
  default: require('../assets/sounds/default.mp3'),
  chime: require('../assets/sounds/chime.mp3'),
  bell: require('../assets/sounds/bell.mp3'),
};

export default function NotificacionesSettingsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  // Estados para las notificaciones
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailPromotions, setEmailPromotions] = useState(true);
  const [specialOffers, setSpecialOffers] = useState(true);
  const [vendorNotifications, setVendorNotifications] = useState(true);
  const [notificationSound, setNotificationSound] = useState('default'); // default, chime, bell, none

  // Configure audio mode on mount
  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
  }, []);

  const soundOptions = [
    { id: 'default', name: 'Por defecto', description: 'Sonido estándar del sistema' },
    { id: 'chime', name: 'Chime', description: 'Sonido suave y agradable' },
    { id: 'bell', name: 'Bell', description: 'Campana tradicional' },
    { id: 'none', name: 'Ninguno', description: 'Sin sonido' },
  ];

  const playPreviewSound = async (soundId: string) => {
    try {
      if (soundId === 'none') {
        // No sound for "none" option, just haptic
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      }

      // Get the sound file
      const soundFile = SOUND_FILES[soundId as keyof typeof SOUND_FILES];
      if (!soundFile) return;

      // Create and play sound
      const { sound } = await Audio.Sound.createAsync(soundFile);
      await sound.playAsync();

      // Clean up after sound finishes
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.error('Error playing preview sound:', error);
    }
  };

  const handleSoundSelect = async (soundId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNotificationSound(soundId);

    // Play preview sound
    await playPreviewSound(soundId);
  };

  const notificationSettings = [
    {
      id: 1,
      title: 'Notificaciones',
      items: [
        {
          id: 'push',
          title: 'Notificaciones',
          subtitle: 'Eventos, recordatorios y alertas',
          icon: 'notifications-outline',
          value: pushNotifications,
          action: setPushNotifications,
        },
        {
          id: 'vendor',
          title: 'Ventas',
          subtitle: 'Ventas y actualizaciones',
          icon: 'storefront-outline',
          value: vendorNotifications,
          action: setVendorNotifications,
        },
      ],
    },
    {
      id: 2,
      title: 'Sonido',
      items: [],
    },
    {
      id: 3,
      title: 'Email',
      items: [
        {
          id: 'email-promo',
          title: 'Emails promocionales',
          subtitle: 'Ofertas y eventos especiales',
          icon: 'mail-outline',
          value: emailPromotions,
          action: setEmailPromotions,
        },
        {
          id: 'special-offers',
          title: 'Ofertas especiales',
          subtitle: 'Descuentos y promociones exclusivas',
          icon: 'pricetag-outline',
          value: specialOffers,
          action: setSpecialOffers,
        },
      ],
    },
  ];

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
          pointerEvents="none"
        />
        <View style={styles.headerContent}>
          {/* Native Liquid Glass Back Button */}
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
              <Ionicons name="chevron-back" size={20} color={theme.colors.text} />
            </GlassView>
          </TouchableOpacity>

          <Text style={styles.title}>Notificaciones</Text>

          <View style={styles.glassBackButton} />
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {notificationSettings.map((group) => (
          <View key={group.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{group.title}</Text>

            {/* Sound Options Section */}
            {group.id === 2 ? (
              soundOptions.map((sound) => (
                <TouchableOpacity
                  key={sound.id}
                  style={styles.settingItem}
                  onPress={() => handleSoundSelect(sound.id)}
                >
                  <View style={styles.settingIcon}>
                    <Ionicons
                      name={sound.id === 'none' ? 'volume-mute-outline' : 'musical-notes-outline'}
                      size={20}
                      color={theme.colors.text}
                    />
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={styles.settingTitle}>{sound.name}</Text>
                    <Text style={styles.settingSubtitle}>{sound.description}</Text>
                  </View>
                  {notificationSound === sound.id && (
                    <Ionicons name="checkmark" size={24} color={theme.colors.text} />
                  )}
                </TouchableOpacity>
              ))
            ) : (
              /* Regular Toggle Items */
              group.items.map((item) => (
                <View key={item.id} style={styles.settingItem}>
                  <View style={styles.settingIcon}>
                    <Ionicons name={item.icon as any} size={20} color={theme.colors.text} />
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={styles.settingTitle}>{item.title}</Text>
                    {item.subtitle && (
                      <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                    )}
                  </View>
                  <Switch
                    value={item.value}
                    onValueChange={item.action}
                    trackColor={{
                      false: theme.isDark ? '#333333' : '#e0e0e0',
                      true: theme.isDark ? '#888888' : '#555555'
                    }}
                    thumbColor={item.value ? '#ffffff' : (theme.isDark ? '#999999' : '#f4f4f4')}
                    style={{ transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] }}
                  />
                </View>
              ))
            )}
          </View>
        ))}

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} />
          <Text style={styles.infoText}>
            Puedes gestionar tus preferencias de notificaciones en cualquier momento.
            Los cambios se aplicarán inmediatamente.
          </Text>
        </View>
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
    height: 140,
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
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    ...Typography.title2,
  },
  content: {
    flex: 1,
    paddingTop: 140,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
    paddingTop: 20,
  },
  section: {
    marginBottom: 36,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 12,
    marginLeft: 4,
    letterSpacing: -0.3,
  },
  settingItem: {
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
  settingIcon: {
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
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
    lineHeight: 22,
  },
  settingSubtitle: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    fontWeight: '400',
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.surface,
    padding: 20,
    borderRadius: 20,
    marginTop: 12,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    fontWeight: '400',
  },
});
