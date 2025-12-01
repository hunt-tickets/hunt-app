import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
  Linking,
  useColorScheme,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { Typography, FontFamily } from '../constants/fonts';

const { height } = Dimensions.get('window');

interface SupportModalProps {
  visible: boolean;
  onClose: () => void;
  showMinimal?: boolean;
}

export default function SupportModal({ visible, onClose, showMinimal = false }: SupportModalProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [showPQRsMenu, setShowPQRsMenu] = React.useState(false);
  const translateY = useSharedValue(height);
  const backdropOpacity = useSharedValue(0);
  const modalOpacity = useSharedValue(0);

  // Animated values for menu transitions
  const mainMenuOpacity = useSharedValue(1);
  const pqrMenuOpacity = useSharedValue(0);
  const contentHeight = useSharedValue(height * 0.50);

  React.useEffect(() => {
    if (visible) {
      // Animación slide + fade estilo iOS 16
      backdropOpacity.value = withTiming(1, { duration: 400 });
      modalOpacity.value = withTiming(1, { duration: 300 });
      translateY.value = withSpring(0, {
        damping: 30,
        stiffness: 400,
        mass: 1,
      });
      // Reset menu animations
      mainMenuOpacity.value = withTiming(1, { duration: 300 });
      pqrMenuOpacity.value = 0;
      contentHeight.value = height * 0.50;
    } else {
      // Animación de salida suave con fade
      backdropOpacity.value = withTiming(0, { duration: 300 });
      modalOpacity.value = withTiming(0, { duration: 250 });
      translateY.value = withSpring(height * 0.2, {
        damping: 25,
        stiffness: 500,
        mass: 0.8,
      });
      // Reset to main menu when modal closes
      setShowPQRsMenu(false);
      mainMenuOpacity.value = 1;
      pqrMenuOpacity.value = 0;
    }
  }, [visible]);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    runOnJS(onClose)();
  };

  const handleWhatsApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const phoneNumber = '+573001234567'; // Replace with actual WhatsApp number
    const message = '¡Hola! Necesito ayuda con la app HUNT.';
    const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
    
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        // Fallback to web WhatsApp
        const webUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        Linking.openURL(webUrl);
      }
    });
    
    onClose();
  };

  const handleEmail = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const email = 'soporte@hunt.app'; // Replace with actual email
    const subject = 'Soporte - App HUNT';
    const body = 'Hola,\n\nNecesito ayuda con la siguiente consulta:\n\n';
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(url);
    onClose();
  };

  const handlePQR = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Animate menu transition
    mainMenuOpacity.value = withTiming(0, { duration: 200 });
    pqrMenuOpacity.value = withTiming(1, { duration: 300 });
    contentHeight.value = withTiming(height * 0.60, { duration: 300 });

    // Delay state update to sync with animation
    setTimeout(() => setShowPQRsMenu(true), 100);
  };

  const handleBackToMain = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Animate menu transition back
    pqrMenuOpacity.value = withTiming(0, { duration: 200 });
    mainMenuOpacity.value = withTiming(1, { duration: 300 });
    contentHeight.value = withTiming(height * 0.50, { duration: 300 });

    // Delay state update to sync with animation
    setTimeout(() => setShowPQRsMenu(false), 100);
  };

  const handleReportBug = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = 'https://forms.hunt-tickets.com/bugs';
    try {
      await WebBrowser.openBrowserAsync(url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
        controlsColor: '#FF3B30',
        toolbarColor: '#1c1c1e',
        dismissButtonStyle: 'close',
        enableBarCollapsing: true,
        // iOS specific options for dark theme
        ...(Platform.OS === 'ios' && {
          preferredBarTintColor: '#1c1c1e',
          preferredControlTintColor: '#FF3B30',
        }),
      });
    } catch (error) {
      console.error('Error opening in-app browser:', error);
      // Fallback to external browser
      Linking.openURL(url);
    }
    onClose();
  };

  const handleFeedback = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = 'https://forms.hunt-tickets.com/feedbacks';
    try {
      await WebBrowser.openBrowserAsync(url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
        controlsColor: '#34C759',
        toolbarColor: '#1c1c1e',
        dismissButtonStyle: 'close',
        enableBarCollapsing: true,
        ...(Platform.OS === 'ios' && {
          preferredBarTintColor: '#1c1c1e',
          preferredControlTintColor: '#34C759',
        }),
      });
    } catch (error) {
      console.error('Error opening in-app browser:', error);
      Linking.openURL(url);
    }
    onClose();
  };

  const handleRefundRequest = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = 'https://forms.hunt-tickets.com/refunds';
    try {
      await WebBrowser.openBrowserAsync(url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
        controlsColor: '#007AFF',
        toolbarColor: '#1c1c1e',
        dismissButtonStyle: 'close',
        enableBarCollapsing: true,
        ...(Platform.OS === 'ios' && {
          preferredBarTintColor: '#1c1c1e',
          preferredControlTintColor: '#007AFF',
        }),
      });
    } catch (error) {
      console.error('Error opening in-app browser:', error);
      Linking.openURL(url);
    }
    onClose();
  };

  const handleTermsOfService = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = 'https://hunt-tickets.com/terms'; // Reemplazar con URL real
    try {
      await WebBrowser.openBrowserAsync(url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
        controlsColor: '#5856D6',
        toolbarColor: '#1c1c1e',
        dismissButtonStyle: 'close',
        enableBarCollapsing: true,
        ...(Platform.OS === 'ios' && {
          preferredBarTintColor: '#1c1c1e',
          preferredControlTintColor: '#5856D6',
        }),
      });
    } catch (error) {
      console.error('Error opening in-app browser:', error);
      Linking.openURL(url);
    }
    onClose();
  };

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: modalOpacity.value,
    height: showMinimal ? height * 0.35 : contentHeight.value,
  }));

  const mainMenuStyle = useAnimatedStyle(() => ({
    opacity: mainMenuOpacity.value,
  }));

  const pqrMenuStyle = useAnimatedStyle(() => ({
    opacity: pqrMenuOpacity.value,
  }));

  return (
    <Modal transparent visible={visible} statusBarTranslucent>
      <View style={styles.container}>
        <TouchableOpacity
          style={[styles.backdrop, backdropStyle]}
          onPress={handleClose}
          activeOpacity={1}
        />
        
        <Animated.View style={[styles.modal, modalStyle, { paddingBottom: insets.bottom + 20 }]}>
          {/* Handle */}
          <View style={styles.handle} />
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>¿Necesitas ayuda?</Text>
          </View>
          
          {/* Contact Options */}
          <View style={styles.optionsRow}>
            {/* WhatsApp Option */}
            <TouchableOpacity style={styles.optionColumn} onPress={handleWhatsApp}>
              <View style={[styles.iconContainer, styles.whatsappIcon]}>
                <Ionicons name="logo-whatsapp" size={24} color="#ffffff" />
              </View>
              <Text style={styles.optionTitle}>WhatsApp</Text>
              <Text style={styles.optionDescription}>Respuesta inmediata</Text>
            </TouchableOpacity>

            {/* Email Option */}
            <TouchableOpacity style={styles.optionColumn} onPress={handleEmail}>
              <View style={[styles.iconContainer, styles.emailIcon]}>
                <Ionicons name="mail" size={24} color="#ffffff" />
              </View>
              <Text style={styles.optionTitle}>Correo electrónico</Text>
              <Text style={styles.optionDescription}>Hasta 2 días hábiles</Text>
            </TouchableOpacity>
          </View>

          {/* Additional Options */}
          {!showMinimal && (
            <View style={styles.additionalOptions}>
              {/* Main Menu */}
              <Animated.View style={[mainMenuStyle, !showPQRsMenu ? {} : { position: 'absolute', opacity: 0, pointerEvents: 'none' }]}>
                {/* PQR Option */}
                <TouchableOpacity style={styles.additionalButton} onPress={handlePQR}>
                    <View style={[styles.additionalIconContainer, styles.pqrIcon]}>
                      <Ionicons name="clipboard-outline" size={18} color="#ffffff" />
                    </View>
                    <View style={styles.additionalTextContainer}>
                      <Text style={styles.additionalTitle}>PQRs</Text>
                      <Text style={styles.additionalDescription}>Peticiones, quejas y reclamos</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#999999" />
                  </TouchableOpacity>

                  {/* Terms of Service */}
                  <TouchableOpacity style={styles.additionalButton} onPress={handleTermsOfService}>
                    <View style={[styles.additionalIconContainer, styles.termsIcon]}>
                      <Ionicons name="document-text-outline" size={18} color="#ffffff" />
                    </View>
                    <View style={styles.additionalTextContainer}>
                      <Text style={styles.additionalTitle}>Términos y condiciones</Text>
                      <Text style={styles.additionalDescription}>Condiciones de uso</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#999999" />
                  </TouchableOpacity>
              </Animated.View>

              {/* PQRs Submenu */}
              <Animated.View style={[pqrMenuStyle, showPQRsMenu ? {} : { position: 'absolute', opacity: 0, pointerEvents: 'none' }]}>
                  {/* Report Bug */}
                  <TouchableOpacity style={styles.additionalButton} onPress={handleReportBug}>
                    <View style={[styles.additionalIconContainer, styles.bugIcon]}>
                      <Ionicons name="bug-outline" size={18} color="#ffffff" />
                    </View>
                    <View style={styles.additionalTextContainer}>
                      <Text style={styles.additionalTitle}>Reportar un bug</Text>
                      <Text style={styles.additionalDescription}>Informa problemas técnicos</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#999999" />
                  </TouchableOpacity>

                  {/* Feedback */}
                  <TouchableOpacity style={styles.additionalButton} onPress={handleFeedback}>
                    <View style={[styles.additionalIconContainer, styles.feedbackIcon]}>
                      <Ionicons name="chatbubble-outline" size={18} color="#ffffff" />
                    </View>
                    <View style={styles.additionalTextContainer}>
                      <Text style={styles.additionalTitle}>Dar un feedback</Text>
                      <Text style={styles.additionalDescription}>Comparte tu opinión</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#999999" />
                  </TouchableOpacity>

                  {/* Refund Request */}
                  <TouchableOpacity style={styles.additionalButton} onPress={handleRefundRequest}>
                    <View style={[styles.additionalIconContainer, styles.refundIcon]}>
                      <Ionicons name="cash-outline" size={18} color="#ffffff" />
                    </View>
                    <View style={styles.additionalTextContainer}>
                      <Text style={styles.additionalTitle}>Solicitud de reembolso</Text>
                      <Text style={styles.additionalDescription}>Solicita devolución de dinero</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#999999" />
                  </TouchableOpacity>
              </Animated.View>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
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
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: '#e5e5e5',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    ...Typography.title2,
    color: '#1a1a1a',
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.body,
    color: '#666666',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionColumn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  whatsappIcon: {
    backgroundColor: '#25D366',
  },
  emailIcon: {
    backgroundColor: '#007AFF',
  },
  optionTitle: {
    ...Typography.bodyMedium,
    color: '#1a1a1a',
    marginBottom: 4,
    textAlign: 'center',
  },
  optionDescription: {
    ...Typography.caption,
    color: '#666666',
    textAlign: 'center',
  },
  additionalOptions: {
    marginTop: 24,
    marginBottom: 56,
    paddingBottom: 12,
  },
  additionalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    marginBottom: 12,
  },
  additionalIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pqrIcon: {
    backgroundColor: '#FF9500',
  },
  bugIcon: {
    backgroundColor: '#FF3B30',
  },
  feedbackIcon: {
    backgroundColor: '#34C759',
  },
  refundIcon: {
    backgroundColor: '#007AFF',
  },
  termsIcon: {
    backgroundColor: '#5856D6',
  },
  additionalTextContainer: {
    flex: 1,
  },
  additionalTitle: {
    ...Typography.bodyMedium,
    color: '#1a1a1a',
    marginBottom: 2,
  },
  additionalDescription: {
    ...Typography.caption,
    color: '#666666',
  },
});