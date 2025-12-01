import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle, useMemo, useCallback } from 'react';
import {
  SectionList,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { useNotifications } from '@novu/react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { Typography } from '../constants/fonts';
import CustomRefreshLoader from './custom-refresh-loader';
import NotificationCard from './NotificationCard';
import NotificationContextMenu from './NotificationContextMenu';

interface NotificationActionRedirect {
  url: string;
  target?: '_self' | '_blank' | '_parent' | '_top' | '_unfencedTop';
}

interface NotificationAction {
  label: string;
  redirect?: NotificationActionRedirect;
}

// Type-safe notification data object
interface NotificationData {
  // Image URLs
  image?: string;
  avatar?: string;
  thumbnail?: string;
  // Custom data
  [key: string]: any;
}

interface NotificationItem {
  id: string;
  body: string;
  subject?: string;
  avatar?: string;
  createdAt: string;
  isRead: boolean;
  isArchived: boolean;
  isSeen: boolean;
  primaryAction?: NotificationAction;
  secondaryAction?: NotificationAction;
  data?: NotificationData;
  read?: () => Promise<void>;
  unread?: () => Promise<void>;
  archive?: () => Promise<void>;
}

type FilterType = 'all' | 'unread';

interface InboxProps {
  filter: FilterType;
  onFilterChange?: (newFilter: FilterType) => void;
  selectionMode?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}

export interface InboxHandle {
  deleteNotifications: (notificationIds: string[]) => Promise<void>;
  getAllNotificationIds: () => string[];
  markAsRead: (notification: any) => Promise<void>;
  markAsUnread: (notification: any) => Promise<void>;
  archiveNotification: (notification: any) => Promise<void>;
}

export const YourCustomInbox = forwardRef<InboxHandle, InboxProps>(({
  filter,
  onFilterChange,
  selectionMode = false,
  selectedIds = [],
  onSelectionChange,
}, ref) => {
  const { theme } = useTheme();
  const previousFilter = useRef<FilterType>(filter);
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pullDistance = useSharedValue(0);

  const notificationParams = {
    ...(filter === 'unread' && { read: false }),
  };

  const {
    notifications = [],
    isLoading,
    fetchMore,
    hasMore,
    refetch,
  } = useNotifications(notificationParams);

  // Scroll handler to track pull distance
  const handleScroll = useCallback((event: any) => {
    'worklet';
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY < 0) {
      pullDistance.value = Math.abs(offsetY);
    } else {
      pullDistance.value = 0;
    }
  }, []);

  // Handle scroll end to trigger refresh
  const handleScrollEndDrag = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;

    // If user pulled down more than 80px, trigger refresh
    if (offsetY < -80 && !isRefreshing && !isLoading) {
      handleRefresh();
    }
  }, [isRefreshing, isLoading]);

  // Animated style for loader (unified for all loading states)
  const loaderAnimatedStyle = useAnimatedStyle(() => {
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

  // Mark all as read when leaving "unread" tab
  useEffect(() => {
    const markAllAsReadWhenLeavingUnread = async () => {
      // Check if we're changing FROM "unread" TO "all"
      if (previousFilter.current === 'unread' && filter === 'all') {
        console.log('📖 Marking all unread notifications as read...');

        // Mark all unread notifications as read
        if (notifications && notifications.length > 0) {
          try {
            // Use Promise.all to mark all notifications as read in parallel
            await Promise.all(
              notifications.map(async (notification) => {
                if (!notification.isRead && typeof notification.read === 'function') {
                  await notification.read();
                }
              })
            );
            console.log('✅ All notifications marked as read');
          } catch (error) {
            console.error('❌ Error marking notifications as read:', error);
          }
        }
      }

      // Update the previous filter
      previousFilter.current = filter;
    };

    markAllAsReadWhenLeavingUnread();
  }, [filter, notifications]);

  // Notification action handlers
  const markAsRead = useCallback(async (notification: any) => {
    if (!notification.isRead && typeof notification.read === 'function') {
      await notification.read();
      console.log('✅ Notification marked as read:', notification.id);
    }
  }, []);

  const markAsUnread = useCallback(async (notification: any) => {
    if (notification.isRead && typeof notification.unread === 'function') {
      await notification.unread();
      console.log('✅ Notification marked as unread:', notification.id);
    }
  }, []);

  const archiveNotification = useCallback(async (notification: any) => {
    if (typeof notification.archive === 'function') {
      await notification.archive();
      console.log('✅ Notification archived:', notification.id);
    }
  }, []);

  // Handlers
  const handleNotificationPress = useCallback((item: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (selectionMode && onSelectionChange) {
      // Toggle selection
      if (selectedIds.includes(item.id)) {
        onSelectionChange(selectedIds.filter(id => id !== item.id));
      } else {
        onSelectionChange([...selectedIds, item.id]);
      }
    }
    // No action on press when not in selection mode - notifications are marked as read when leaving "unread" tab
  }, [selectionMode, selectedIds, onSelectionChange]);

  const toggleSelection = useCallback((itemId: string) => {
    if (!onSelectionChange) return;

    if (selectedIds.includes(itemId)) {
      onSelectionChange(selectedIds.filter(id => id !== itemId));
    } else {
      onSelectionChange([...selectedIds, itemId]);
    }
  }, [selectedIds, onSelectionChange]);

  const handleActionPress = useCallback(async (action: NotificationAction, e: any) => {
    e.stopPropagation();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    console.log('Action pressed:', action);

    if (action.redirect?.url) {
      try {
        console.log('Opening URL:', action.redirect.url);
        await Linking.openURL(action.redirect.url);
      } catch (error) {
        console.error('Error opening URL:', error);
      }
    }
  }, []);

  // Show context menu for notification
  const showContextMenu = useCallback((item: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedNotification(item);
    setContextMenuVisible(true);
  }, []);

  // Handle menu action selection
  const handleMenuAction = useCallback(async (actionId: string) => {
    if (!selectedNotification) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setContextMenuVisible(false);

    // Small delay for smooth animation
    await new Promise(resolve => setTimeout(resolve, 200));

    switch (actionId) {
      case 'read':
        await markAsRead(selectedNotification);
        break;
      case 'unread':
        await markAsUnread(selectedNotification);
        break;
      case 'primary':
        if (selectedNotification.primaryAction?.redirect?.url) {
          await Linking.openURL(selectedNotification.primaryAction.redirect.url);
        }
        break;
      case 'secondary':
        if (selectedNotification.secondaryAction?.redirect?.url) {
          await Linking.openURL(selectedNotification.secondaryAction.redirect.url);
        }
        break;
      case 'delete':
        await archiveNotification(selectedNotification);
        break;
    }

    setSelectedNotification(null);
  }, [selectedNotification, markAsRead, markAsUnread, archiveNotification]);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  }, [refetch]);

  // Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    deleteNotifications: async (notificationIds: string[]) => {
      const notificationsToDelete = notifications.filter(n => notificationIds.includes(n.id));

      await Promise.all(
        notificationsToDelete.map(async (notification) => {
          await archiveNotification(notification);
        })
      );
    },
    getAllNotificationIds: () => {
      return notifications.map(n => n.id);
    },
    markAsRead,
    markAsUnread,
    archiveNotification,
  }), [notifications, markAsRead, markAsUnread, archiveNotification]);


  // Utilities
  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;

    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
    });
  }, []);

  const getDateGroup = useCallback((dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const notificationDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (notificationDate.getTime() === today.getTime()) {
      return 'Hoy';
    } else if (notificationDate.getTime() === yesterday.getTime()) {
      return 'Ayer';
    } else if (now.getTime() - notificationDate.getTime() < 7 * 24 * 60 * 60 * 1000) {
      return 'Esta semana';
    } else if (now.getTime() - notificationDate.getTime() < 30 * 24 * 60 * 60 * 1000) {
      return 'Este mes';
    } else {
      return 'Anteriores';
    }
  }, []);

  // MEMOIZED: Group notifications by date
  const groupedNotifications = useMemo(() => {
    const groups: { [key: string]: any[] } = {};
    const groupOrder = ['Hoy', 'Ayer', 'Esta semana', 'Este mes', 'Anteriores'];

    notifications.forEach((notification) => {
      const group = getDateGroup(notification.createdAt);
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(notification);
    });

    return groupOrder
      .filter((group) => groups[group] && groups[group].length > 0)
      .map((group) => ({
        title: group,
        data: groups[group],
      }));
  }, [notifications, getDateGroup]);

  // Render functions
  const renderItem = useCallback(({ item }: { item: any }) => {
    const isSelected = selectedIds.includes(item.id);

    return (
      <NotificationCard
        item={item}
        isSelected={isSelected}
        selectionMode={selectionMode}
        onPress={handleNotificationPress}
        onLongPress={showContextMenu}
        onToggleSelection={toggleSelection}
        onActionPress={handleActionPress}
        formatDate={formatDate}
        onMarkAsRead={markAsRead}
        onArchive={archiveNotification}
        onDelete={archiveNotification}
      />
    );
  }, [
    selectedIds,
    selectionMode,
    handleNotificationPress,
    showContextMenu,
    toggleSelection,
    handleActionPress,
    formatDate,
    markAsRead,
    archiveNotification,
  ]);

  const renderFooter = useCallback(() => {
    // Show unified loader when loading more (pagination)
    if (!hasMore) return null;
    if (!isLoading) return null;

    return (
      <View style={styles.footer}>
        <CustomRefreshLoader />
      </View>
    );
  }, [hasMore, isLoading]);

  const renderEmpty = useCallback(() => {
    // Don't show empty state while loading
    if (isLoading) {
      return null;
    }

    const emptyConfig = {
      all: {
        icon: 'mail-open-outline' as const,
        title: 'Sin notificaciones',
        message: 'Aquí aparecerán tus notificaciones',
      },
      unread: {
        icon: 'checkmark-done-circle-outline' as const,
        title: 'Todo al día',
        message: 'No tienes notificaciones sin leer',
      },
    };

    const config = emptyConfig[filter];

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Ionicons name={config.icon} size={48} color="#3A3A3C" />
        </View>
        <Text style={styles.emptyTitle}>{config.title}</Text>
        <Text style={styles.emptyMessage}>{config.message}</Text>
      </View>
    );
  }, [isLoading, filter]);

  const renderSectionHeader = useCallback(({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{section.title}</Text>
    </View>
  ), []);

  // UNIFIED LOADING STATE: Show single loader for initial load
  if (isLoading && !notifications.length && !isRefreshing) {
    return (
      <View style={styles.loadingContainer}>
        <CustomRefreshLoader />
      </View>
    );
  }

  // Main render
  return (
    <View style={styles.container}>
      {/* UNIFIED LOADER: Pull-to-refresh - only show when there are notifications */}
      {(notifications.length > 0 || isRefreshing) && (
        <Animated.View
          style={[styles.pullLoaderContainer, loaderAnimatedStyle]}
          pointerEvents="none"
        >
          <CustomRefreshLoader />
        </Animated.View>
      )}

      <SectionList
        key={filter}
        sections={groupedNotifications}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollEndDrag={handleScrollEndDrag}
        scrollEventThrottle={32}
        onEndReached={fetchMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        stickySectionHeadersEnabled={false}
        maintainVisibleContentPosition={{
          minIndexForVisible: 0,
        }}
      />

      {/* Context Menu Modal */}
      <NotificationContextMenu
        visible={contextMenuVisible}
        notification={selectedNotification}
        onClose={() => setContextMenuVisible(false)}
        onMenuAction={handleMenuAction}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  pullLoaderContainer: {
    position: 'absolute',
    top: 90,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  listContainer: {
    paddingTop: 90,
    paddingBottom: 20,
  },

  // Section Header
  sectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
    backgroundColor: 'transparent',
  },
  sectionHeaderText: {
    ...Typography.headline,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Footer
  footer: {
    paddingVertical: 24,
    alignItems: 'center',
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 200,
    paddingBottom: 120,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1C1C1E',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    ...Typography.title3,
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptyMessage: {
    ...Typography.body,
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
});
