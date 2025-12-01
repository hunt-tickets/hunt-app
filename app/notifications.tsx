import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from 'expo-glass-effect';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Typography } from '../constants/fonts';
import { YourCustomInbox, InboxHandle } from '../components/Inbox';
import { useTheme } from '../contexts/ThemeContext';

type FilterType = 'all' | 'unread';

export default function NotificationsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterType>('unread');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const inboxRef = useRef<InboxHandle>(null);

  const handleFilterChange = (newFilter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilter(newFilter);
  };

  const toggleSelectionMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectionMode(!selectionMode);
    setSelectedIds([]); // Clear selections when toggling
  };

  const handleSelectAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const allIds = inboxRef.current?.getAllNotificationIds() || [];

    if (selectedIds.length === allIds.length) {
      // Deselect all
      setSelectedIds([]);
    } else {
      // Select all
      setSelectedIds(allIds);
    }
  };

  const handleDelete = async () => {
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
              // Call the delete method from Inbox component
              await inboxRef.current?.deleteNotifications(selectedIds);

              // Clear selection and exit selection mode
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
  };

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
          {/* Back Button or Close Selection */}
          <TouchableOpacity
            style={styles.glassBackButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (selectionMode) {
                toggleSelectionMode();
              } else {
                router.back();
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
                name={selectionMode ? "close" : "chevron-back"}
                size={20}
                color={theme.colors.text}
              />
            </GlassView>
          </TouchableOpacity>

          {/* Badge-style Tabs */}
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[styles.badgeTab, filter === 'unread' && styles.badgeTabActive]}
              onPress={() => handleFilterChange('unread')}
              activeOpacity={0.7}
            >
              <Text style={[styles.badgeTabText, filter === 'unread' && styles.badgeTabTextActive]}>
                No leídas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.badgeTab, filter === 'all' && styles.badgeTabActive]}
              onPress={() => handleFilterChange('all')}
              activeOpacity={0.7}
            >
              <Text style={[styles.badgeTabText, filter === 'all' && styles.badgeTabTextActive]}>
                Todas
              </Text>
            </TouchableOpacity>
          </View>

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
                <Ionicons name="ellipsis-horizontal" size={20} color={theme.colors.text} />
              </GlassView>
            </TouchableOpacity>
          ) : (
            <View style={styles.glassBackButton} />
          )}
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
        <View style={[styles.actionBar, { paddingBottom: insets.bottom + 16 }]}>
          <LinearGradient
            colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.8)', 'rgba(0, 0, 0, 0.95)']}
            locations={[0, 0.3, 1]}
            style={StyleSheet.absoluteFillObject}
          />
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
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  badgeTabActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  badgeTabText: {
    ...Typography.subheadline,
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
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