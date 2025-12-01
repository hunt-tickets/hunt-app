import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, Theme } from '../../contexts/ThemeContext';
import { Typography } from '../../constants/fonts';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';

type SecurityOptionCard = {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  enabled?: boolean;
  badge?: string;
  badgeColor?: string;
  onPress?: () => void;
  onToggle?: (value: boolean) => void;
};

export default function SecurityScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(theme);

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [passkeysEnabled, setPasskeysEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(true);

  const handleToggle = (
    setter: (value: boolean) => void,
    currentValue: boolean
  ) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setter(!currentValue);
  };

  const handleCardPress = (title: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(title, `Configurar ${title.toLowerCase()}`);
  };

  const authMethods: SecurityOptionCard[] = [
    {
      id: 'password',
      title: 'Contraseña',
      description: 'Última actualización hace 2 meses',
      icon: 'key',
      iconColor: '#3B82F6',
      iconBg: theme.isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
      badge: 'Activo',
      badgeColor: '#10B981',
      onPress: () => handleCardPress('Contraseña'),
    },
    {
      id: 'email',
      title: 'Email verificado',
      description: 'luis@example.com',
      icon: 'mail',
      iconColor: '#06B6D4',
      iconBg: theme.isDark ? 'rgba(6, 182, 212, 0.1)' : 'rgba(6, 182, 212, 0.1)',
      badge: 'Verificado',
      badgeColor: '#10B981',
      onPress: () => handleCardPress('Email'),
    },
  ];

  const twoFactorMethods: SecurityOptionCard[] = [
    {
      id: '2fa',
      title: 'Autenticación de dos factores',
      description: twoFactorEnabled ? 'Protección activa por SMS' : 'Protege tu cuenta con 2FA',
      icon: 'shield-checkmark',
      iconColor: '#8B5CF6',
      iconBg: theme.isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.1)',
      enabled: twoFactorEnabled,
      onToggle: (value) => handleToggle(setTwoFactorEnabled, twoFactorEnabled),
    },
    {
      id: 'authenticator',
      title: 'Authenticator App',
      description: 'Google Authenticator, Authy',
      icon: 'qr-code',
      iconColor: '#EC4899',
      iconBg: theme.isDark ? 'rgba(236, 72, 153, 0.1)' : 'rgba(236, 72, 153, 0.1)',
      onPress: () => handleCardPress('Authenticator'),
    },
  ];

  const advancedSecurity: SecurityOptionCard[] = [
    {
      id: 'passkeys',
      title: 'Passkeys',
      description: passkeysEnabled ? '2 dispositivos conectados' : 'Login sin contraseña',
      icon: 'finger-print',
      iconColor: '#F59E0B',
      iconBg: theme.isDark ? 'rgba(245, 158, 11, 0.1)' : 'rgba(245, 158, 11, 0.1)',
      enabled: passkeysEnabled,
      badge: passkeysEnabled ? '2 activos' : undefined,
      badgeColor: '#F59E0B',
      onToggle: (value) => handleToggle(setPasskeysEnabled, passkeysEnabled),
    },
    {
      id: 'biometric',
      title: 'Autenticación biométrica',
      description: 'Face ID, Touch ID, huella',
      icon: 'scan',
      iconColor: '#10B981',
      iconBg: theme.isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.1)',
      enabled: biometricEnabled,
      onToggle: (value) => handleToggle(setBiometricEnabled, biometricEnabled),
    },
  ];

  const sessions: SecurityOptionCard[] = [
    {
      id: 'devices',
      title: 'Sesiones activas',
      description: '3 dispositivos conectados',
      icon: 'phone-portrait',
      iconColor: '#6366F1',
      iconBg: theme.isDark ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.1)',
      onPress: () => handleCardPress('Sesiones activas'),
    },
    {
      id: 'activity',
      title: 'Registro de actividad',
      description: 'Historial de inicio de sesión',
      icon: 'time',
      iconColor: '#8B5CF6',
      iconBg: theme.isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.1)',
      onPress: () => handleCardPress('Registro de actividad'),
    },
  ];

  const renderCard = (item: SecurityOptionCard) => (
    <TouchableOpacity
      key={item.id}
      style={styles.card}
      onPress={item.onPress}
      activeOpacity={0.7}
      disabled={item.onToggle !== undefined}
    >
      <BlurView intensity={theme.isDark ? 20 : 10} tint={theme.isDark ? 'dark' : 'light'} style={styles.blurContainer}>
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconContainer, { backgroundColor: item.iconBg }]}>
              <Ionicons name={item.icon} size={24} color={item.iconColor} />
            </View>
            {item.onToggle !== undefined ? (
              <Switch
                value={item.enabled}
                onValueChange={item.onToggle}
                trackColor={{
                  false: theme.isDark ? '#374151' : '#E5E7EB',
                  true: item.iconColor,
                }}
                thumbColor="#FFFFFF"
              />
            ) : (
              item.badge && (
                <View style={[styles.badge, { backgroundColor: item.badgeColor + '20' }]}>
                  <Text style={[styles.badgeText, { color: item.badgeColor }]}>
                    {item.badge}
                  </Text>
                </View>
              )
            )}
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDescription}>{item.description}</Text>
          </View>
          {item.onPress && (
            <View style={styles.cardFooter}>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
            </View>
          )}
        </View>
      </BlurView>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 100 }]}
      >
        {/* Authentication Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Métodos de autenticación</Text>
          <View style={styles.grid}>
            {authMethods.map(renderCard)}
          </View>
        </View>

        {/* Two Factor Authentication */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verificación en dos pasos</Text>
          <View style={styles.grid}>
            {twoFactorMethods.map(renderCard)}
          </View>
        </View>

        {/* Advanced Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seguridad avanzada</Text>
          <View style={styles.grid}>
            {advancedSecurity.map(renderCard)}
          </View>
        </View>

        {/* Active Sessions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestión de sesiones</Text>
          <View style={styles.grid}>
            {sessions.map(renderCard)}
          </View>
        </View>

        {/* Security Tip */}
        <BlurView intensity={theme.isDark ? 15 : 10} tint={theme.isDark ? 'dark' : 'light'} style={styles.tipCard}>
          <View style={styles.tipContent}>
            <View style={[styles.tipIcon, { backgroundColor: theme.isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)' }]}>
              <Ionicons name="shield-checkmark" size={20} color="#3B82F6" />
            </View>
            <View style={styles.tipTextContainer}>
              <Text style={styles.tipTitle}>Mantén tu cuenta segura</Text>
              <Text style={styles.tipDescription}>
                Te recomendamos activar la autenticación de dos factores y usar passkeys para mayor seguridad.
              </Text>
            </View>
          </View>
        </BlurView>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 100,
    },
    section: {
      marginBottom: 40,
    },
    sectionTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.colors.text,
      marginBottom: 20,
      letterSpacing: -0.5,
      fontFamily: 'LOT',
    },
    grid: {
      gap: 16,
    },
    card: {
      borderRadius: 20,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    },
    blurContainer: {
      borderRadius: 20,
      overflow: 'hidden',
    },
    cardContent: {
      padding: 20,
      backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.7)',
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    iconContainer: {
      width: 56,
      height: 56,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
    },
    badge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    cardBody: {
      marginBottom: 4,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: 6,
      letterSpacing: -0.3,
    },
    cardDescription: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      lineHeight: 20,
    },
    cardFooter: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
      alignItems: 'flex-end',
    },
    tipCard: {
      borderRadius: 20,
      overflow: 'hidden',
      marginTop: 8,
      borderWidth: 1,
      borderColor: theme.isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.15)',
    },
    tipContent: {
      padding: 20,
      flexDirection: 'row',
      gap: 16,
      backgroundColor: theme.isDark ? 'rgba(59, 130, 246, 0.05)' : 'rgba(59, 130, 246, 0.05)',
    },
    tipIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    tipTextContainer: {
      flex: 1,
    },
    tipTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: 6,
      letterSpacing: -0.2,
    },
    tipDescription: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      lineHeight: 18,
    },
  });
