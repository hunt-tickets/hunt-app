import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Typography } from '../constants/fonts';

interface NotificationContextMenuProps {
  visible: boolean;
  notification: any;
  onClose: () => void;
  onMenuAction: (actionId: string) => void;
}

export default function NotificationContextMenu({
  visible,
  notification,
  onClose,
  onMenuAction,
}: NotificationContextMenuProps) {
  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.modalOverlay} onPress={handleClose}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFillObject} />

        <View style={styles.contextMenuContainer}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View style={styles.contextMenu}>
              {/* Mark as read/unread */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => onMenuAction(notification?.isRead ? 'unread' : 'read')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={notification?.isRead ? 'mail-unread-outline' : 'mail-open-outline'}
                  size={22}
                  color="#FFFFFF"
                />
                <Text style={styles.menuItemText}>
                  {notification?.isRead ? 'Marcar como no leída' : 'Marcar como leída'}
                </Text>
              </TouchableOpacity>

              {/* Primary action */}
              {notification?.primaryAction?.redirect?.url && (
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => onMenuAction('primary')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="arrow-forward-circle-outline" size={22} color="#007AFF" />
                  <Text style={[styles.menuItemText, { color: '#007AFF' }]}>
                    {notification.primaryAction.label}
                  </Text>
                </TouchableOpacity>
              )}

              {/* Secondary action */}
              {notification?.secondaryAction?.redirect?.url && (
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => onMenuAction('secondary')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="ellipsis-horizontal-circle-outline" size={22} color="#007AFF" />
                  <Text style={[styles.menuItemText, { color: '#007AFF' }]}>
                    {notification.secondaryAction.label}
                  </Text>
                </TouchableOpacity>
              )}

              {/* Separator */}
              <View style={styles.menuSeparator} />

              {/* Delete action */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => onMenuAction('delete')}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={22} color="#FF3B30" />
                <Text style={[styles.menuItemText, { color: '#FF3B30' }]}>
                  Eliminar
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Context Menu Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  contextMenuContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  contextMenu: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 16,
    backgroundColor: '#1C1C1E',
  },
  menuItemText: {
    ...Typography.body,
    fontSize: 17,
    fontWeight: '500',
    color: '#FFFFFF',
    flex: 1,
  },
  menuSeparator: {
    height: 0.5,
    backgroundColor: '#2C2C2E',
    marginHorizontal: 20,
  },
});
