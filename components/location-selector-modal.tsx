import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Typography } from '../constants/fonts';
import { BlurView } from 'expo-blur';

interface LocationSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (city: string) => void;
  currentLocation: string;
}

const POPULAR_CITIES = [
  'Medellín',
  'Bogotá',
  'Cali',
  'Cartagena',
  'Barranquilla',
  'Bucaramanga',
];

export default function LocationSelectorModal({
  visible,
  onClose,
  onSelectLocation,
  currentLocation,
}: LocationSelectorModalProps) {

  const handleSelectCity = (cityName: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectLocation(cityName);
    onClose();
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.overlay} onPress={handleClose}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFillObject} />

        <Pressable style={styles.bottomSheet} onPress={(e) => e.stopPropagation()}>
          {/* Handle Bar */}
          <View style={styles.handleBar} />

          {/* Title */}
          <Text style={styles.title}>Seleccionar ciudad</Text>

          {/* Cities List */}
          <View style={styles.citiesList}>
            {POPULAR_CITIES.map((city, index) => (
              <TouchableOpacity
                key={index}
                style={styles.cityItem}
                onPress={() => handleSelectCity(city)}
                activeOpacity={0.7}
              >
                <Text style={styles.cityName}>{city}</Text>
                {currentLocation === city && (
                  <Ionicons name="checkmark-circle" size={24} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  bottomSheet: {
    backgroundColor: '#1C1C1E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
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
  title: {
    ...Typography.title3,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  citiesList: {
    gap: 0,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#2C2C2E',
  },
  cityName: {
    ...Typography.body,
    fontSize: 17,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});