import React, { memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassView } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import Markdown from 'react-native-markdown-display';
import { Typography } from '../constants/fonts';
import { Link } from 'expo-router';

interface NotificationCardProps {
  item: any;
  isSelected: boolean;
  selectionMode: boolean;
  onPress: (item: any) => void;
  onLongPress: (item: any) => void;
  onToggleSelection: (itemId: string) => void;
  onActionPress: (action: any, e: any) => void;
  formatDate: (dateString: string) => string;
  onMarkAsRead?: (item: any) => void;
  onArchive?: (item: any) => void;
  onDelete?: (item: any) => void;
}

// Component para el contenido de la tarjeta (usado en ambos modos)
const CardContent = memo(({
  item,
  isSelected,
  selectionMode,
  onToggleSelection,
  onActionPress,
  formatDate
}: {
  item: any;
  isSelected: boolean;
  selectionMode: boolean;
  onToggleSelection: (itemId: string) => void;
  onActionPress: (action: any, e: any) => void;
  formatDate: (dateString: string) => string;
}) => (
  <View style={styles.cardContent}>
    <View style={styles.cardHeader}>
      {/* Checkbox in selection mode, otherwise avatar */}
      {selectionMode ? (
        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => onToggleSelection(item.id)}
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
            {isSelected && (
              <Ionicons name="checkmark" size={16} color="#000000" />
            )}
          </View>
        </TouchableOpacity>
      ) : (
        <>
          {/* Avatar from data object or notification or default Hunt avatar */}
          {((item.data?.avatar && item.data.avatar.trim() !== '') || (item.avatar && item.avatar.trim() !== '')) ? (
            <Image
              source={{ uri: item.data?.avatar || item.avatar }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.defaultAvatar}>
              <Text style={styles.defaultAvatarText}>H</Text>
            </View>
          )}
        </>
      )}
      <View style={styles.headerTextContainer}>
        {item.subject && (
          <View style={styles.subjectContainer}>
            <Markdown style={markdownSubjectStyles}>{item.subject}</Markdown>
          </View>
        )}
        <Text style={styles.timestamp}>{formatDate(item.createdAt)}</Text>
      </View>
    </View>

    <View style={styles.bodyContainer}>
      <Markdown style={markdownStyles}>{item.body}</Markdown>
    </View>

    {/* Image from data object */}
    {item.data?.image && item.data.image.trim() !== '' && (
      <Image
        source={{ uri: item.data.image }}
        style={styles.contentImage}
        resizeMode="cover"
      />
    )}

    {/* Thumbnail from data object */}
    {item.data?.thumbnail && item.data.thumbnail.trim() !== '' && !item.data?.image && (
      <Image
        source={{ uri: item.data.thumbnail }}
        style={styles.thumbnailImage}
        resizeMode="cover"
      />
    )}

    {/* Action Buttons - Order: Secondary (left), Primary (right) */}
    {!selectionMode && (item.primaryAction || item.secondaryAction) && (
      <View style={styles.buttonsContainer}>
        {item.secondaryAction && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={(e) => onActionPress(item.secondaryAction, e)}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>{item.secondaryAction.label}</Text>
          </TouchableOpacity>
        )}
        {item.primaryAction && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={(e) => onActionPress(item.primaryAction, e)}
            activeOpacity={0.7}
          >
            <Text style={styles.primaryButtonText}>{item.primaryAction.label}</Text>
          </TouchableOpacity>
        )}
      </View>
    )}
  </View>
));

CardContent.displayName = 'CardContent';

function NotificationCard({
  item,
  isSelected,
  selectionMode,
  onPress,
  onLongPress,
  onToggleSelection,
  onActionPress,
  formatDate,
  onMarkAsRead,
  onArchive,
  onDelete,
}: NotificationCardProps) {
  const handleMarkAsRead = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onMarkAsRead?.(item);
  };

  const handleArchive = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onArchive?.(item);
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onDelete?.(item);
  };

  // Contenido común de la tarjeta
  const cardContent = (
    <GlassView
      glassEffectStyle={isSelected ? "regular" : "clear"}
      isInteractive={true}
      style={styles.notificationCard}
    >
      <CardContent
        item={item}
        isSelected={isSelected}
        selectionMode={selectionMode}
        onToggleSelection={onToggleSelection}
        onActionPress={onActionPress}
        formatDate={formatDate}
      />
    </GlassView>
  );

  // En modo selección: TouchableOpacity simple
  if (selectionMode) {
    return (
      <TouchableOpacity
        style={styles.notificationCardContainer}
        onPress={() => onPress(item)}
        onLongPress={() => onLongPress(item)}
        activeOpacity={0.8}
      >
        {cardContent}
      </TouchableOpacity>
    );
  }

  // En modo normal: Link con menú contextual y preview
  return (
    <Link href="#" asChild>
      <Link.Trigger asChild>
        <View style={styles.notificationCardContainer}>
          {cardContent}
        </View>
      </Link.Trigger>

      <Link.Menu>
        <Link.MenuAction
          title={item.read ? 'Marcar como no leída' : 'Marcar como leída'}
          systemIcon={item.read ? 'envelope.badge' : 'envelope.open'}
          onPress={handleMarkAsRead}
        />
        <Link.MenuAction
          title="Archivar"
          systemIcon="archivebox"
          onPress={handleArchive}
        />
        <Link.MenuAction
          title="Eliminar"
          systemIcon="trash"
          destructive
          onPress={handleDelete}
        />
      </Link.Menu>
    </Link>
  );
}

// Memoización con comparación personalizada
export default memo(NotificationCard, (prevProps, nextProps) => {
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.selectionMode === nextProps.selectionMode &&
    prevProps.item.read === nextProps.item.read
  );
});

const markdownSubjectStyles = {
  body: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  paragraph: {
    marginTop: 0,
    marginBottom: 0,
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  strong: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  em: {
    fontStyle: 'italic',
    color: '#FFFFFF',
  },
  link: {
    color: '#007AFF',
    fontWeight: '600',
  },
  code_inline: {
    backgroundColor: '#2C2C2E',
    color: '#007AFF',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: 'monospace',
    fontSize: 15,
    fontWeight: '600',
  },
};

const markdownStyles = {
  body: {
    color: '#8E8E93',
    fontSize: 15,
    lineHeight: 20,
  },
  paragraph: {
    marginTop: 0,
    marginBottom: 0,
    color: '#8E8E93',
    fontSize: 15,
    lineHeight: 20,
  },
  strong: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  em: {
    fontStyle: 'italic',
  },
  link: {
    color: '#007AFF',
  },
  code_inline: {
    backgroundColor: '#1C1C1E',
    color: '#007AFF',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: 'monospace',
    fontSize: 14,
  },
};

const styles = StyleSheet.create({
  // Notification Card
  notificationCardContainer: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  notificationCard: {
    borderRadius: 16,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  defaultAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1C1C1E',
  },
  defaultAvatarText: {
    fontFamily: 'LOT',
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3A3A3C',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  headerTextContainer: {
    flex: 1,
  },
  subjectContainer: {
    flex: 1,
    marginBottom: 4,
  },
  timestamp: {
    ...Typography.caption,
    fontSize: 14,
    fontWeight: '500',
    color: '#636366',
  },
  bodyContainer: {
    marginBottom: 12,
  },
  contentImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  thumbnailImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 12,
  },

  // Action Buttons
  buttonsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 0.5,
    borderTopColor: '#2C2C2E',
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    ...Typography.subheadline,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...Typography.subheadline,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
