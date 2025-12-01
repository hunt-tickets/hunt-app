import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Pressable,
  Alert,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';
import { GlassView } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Typography } from '../constants/fonts';
import { YourCustomInbox, InboxHandle } from './Inbox';

type FilterType = 'all' | 'unread';

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function NotificationsModal({ visible, onClose }: NotificationsModalProps) {
  const [filter, setFilter] = useState<FilterType>('unread');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const inboxRef = useRef<InboxHandle>(null);
  const opacity = useSharedValue(0);

  // Fade in/out when modal opens or closes
  React.useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, {
        duration: 250,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
    } else {
      opacity.value = 0;
    }
  }, [visible]);

  const handleFilterChange = useCallback((newFilter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilter(newFilter);
  }, []);

  const toggleSelectionMode = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectionMode(!selectionMode);
    setSelectedIds([]);
  }, [selectionMode]);

  const handleSelectAll = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const allIds = inboxRef.current?.getAllNotificationIds() || [];

    if (selectedIds.length === allIds.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(allIds);
    }
  }, [selectedIds]);

  const handleDelete = useCallback(async () => {
    if (selectedIds.length === 0) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    Alert.alert(
      'Eliminar notificaciones',
      `¿Estás seguro de eliminar ${selectedIds.length} notificación${selectedIds.length !== 1 ? 'es' : ''}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

            try {
              await inboxRef.current?.deleteNotifications(selectedIds);
              setSelectedIds([]);
              setSelectionMode(false);
            } catch (error) {
              console.error('Error deleting notifications:', error);
              Alert.alert('Error', 'No se pudieron eliminar algunas notificaciones');
            }
          },
        },
      ]
    );
  }, [selectedIds]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* Blur Overlay Background - Full screen */}
        <BlurView intensity={40} tint="dark" style={styles.blurOverlay}>
          {/* Dark overlay on top of blur */}
          <View style={styles.darkOverlay} />

          <Animated.View style={[styles.modalContainer, animatedStyle]}>
            {/* Header with Gradient Overlay (no blur) */}
            <View style={styles.headerContainer}>
              <LinearGradient
                colors={['rgba(0, 0, 0, 0.95)', 'rgba(0, 0, 0, 0.7)', 'transparent']}
                locations={[0, 0.5, 1]}
                style={styles.headerGradient}
              />
              <View style={styles.header}>
                {/* Selection Mode Button or Empty Space */}
                {!selectionMode ? (
                  <TouchableOpacity
                    style={styles.glassBackButton}
                    onPress={toggleSelectionMode}
                    activeOpacity={0.8}
                  >
                    <GlassView
                      glassEffectStyle="regular"
                      isInteractive={true}
                      tintColor="rgba(255,255,255,0)"
                      style={styles.glassViewButton}
                    >
                      <Ionicons name="ellipsis-horizontal" size={20} color="#FFFFFF" />
                    </GlassView>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.glassBackButton} />
                )}

                {/* Native Badge-style Tabs */}
                <View style={styles.tabsContainer}>
                  <TouchableOpacity
                    onPress={() => handleFilterChange('unread')}
                    activeOpacity={0.8}
                  >
                    <GlassView
                      glassEffectStyle={filter === 'unread' ? "regular" : "clear"}
                      isInteractive={true}
                      style={styles.badgeTab}
                    >
                      <Text style={[styles.badgeTabText, filter === 'unread' && styles.badgeTabTextActive]}>
                        No leídas
                      </Text>
                    </GlassView>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleFilterChange('all')}
                    activeOpacity={0.8}
                  >
                    <GlassView
                      glassEffectStyle={filter === 'all' ? "regular" : "clear"}
                      isInteractive={true}
                      style={styles.badgeTab}
                    >
                      <Text style={[styles.badgeTabText, filter === 'all' && styles.badgeTabTextActive]}>
                        Todas
                      </Text>
                    </GlassView>
                  </TouchableOpacity>
                </View>

                {/* Close Button or Close Selection */}
                <TouchableOpacity
                  style={styles.glassBackButton}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    if (selectionMode) {
                      toggleSelectionMode();
                    } else {
                      onClose();
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <GlassView
                    glassEffectStyle="regular"
                    isInteractive={true}
                    tintColor="rgba(255,255,255,0)"
                    style={styles.glassViewButton}
                  >
                    <Ionicons
                      name="close"
                      size={20}
                      color="#FFFFFF"
                    />
                  </GlassView>
                </TouchableOpacity>
              </View>
            </View>

            {/* Novu Inbox */}
            <YourCustomInbox
              ref={inboxRef}
              filter={filter}
              selectionMode={selectionMode}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
            />

            {/* Selection Action Bar */}
            {selectionMode && (
              <View style={styles.actionBar}>
                <View style={styles.actionBarContent}>
                  <TouchableOpacity
                    style={styles.selectAllButton}
                    onPress={handleSelectAll}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={selectedIds.length === inboxRef.current?.getAllNotificationIds().length ? "checkbox" : "square-outline"}
                      size={20}
                      color="#FFFFFF"
                    />
                    <Text style={styles.selectAllText}>
                      {selectedIds.length === inboxRef.current?.getAllNotificationIds().length ? 'Deseleccionar' : 'Seleccionar'} todo
                    </Text>
                  </TouchableOpacity>
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.actionButton, selectedIds.length === 0 && styles.actionButtonDisabled]}
                      onPress={handleDelete}
                      disabled={selectedIds.length === 0}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={selectedIds.length === 0 ? '#3A3A3C' : '#FF3B30'}
                      />
                      <Text
                        style={[
                          styles.actionButtonText,
                          selectedIds.length === 0 && styles.actionButtonTextDisabled,
                          { color: selectedIds.length === 0 ? '#3A3A3C' : '#FF3B30' },
                        ]}
                      >
                        Eliminar ({selectedIds.length})
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </Animated.View>
        </BlurView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  blurOverlay: {
    flex: 1,
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  modalContainer: {
    flex: 1,
    paddingTop: 60,
  },
  headerContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
  },
  glassBackButton: {
    width: 44,
    height: 44,
  },
  glassViewButton: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
    justifyContent: 'center',
  },
  badgeTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeTabText: {
    ...Typography.subheadline,
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  badgeTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  actionBarContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  selectAllText: {
    ...Typography.subheadline,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  actionButtonDisabled: {
    backgroundColor: 'rgba(58, 58, 60, 0.15)',
    borderColor: 'rgba(58, 58, 60, 0.3)',
  },
  actionButtonText: {
    ...Typography.subheadline,
    fontSize: 15,
    fontWeight: '600',
  },
  actionButtonTextDisabled: {
    color: '#3A3A3C',
  },
});
