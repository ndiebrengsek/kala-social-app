import React from 'react';
import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { resolveMediaUrl } from '../api';
import type { NotificationItem } from '../types';

interface NotificationsModalProps {
  visible: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
}

export function NotificationsModal({
  visible,
  notifications,
  onClose,
}: NotificationsModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Aktivitas & Notifikasi</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          <FlatList
            data={notifications}
            keyExtractor={(n) => n.id}
            renderItem={({ item }) => (
              <View style={[styles.row, !item.is_read && styles.unreadRow]}>
                <Image
                  source={{ uri: resolveMediaUrl(item.actor_avatar) }}
                  style={styles.avatar}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.msg}>
                    <Text style={styles.actor}>{item.actor_name} </Text>
                    {item.message}
                  </Text>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.empty}>Belum ada notifikasi baru.</Text>
            }
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '78%',
    padding: 16,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 10,
  },
  unreadRow: {
    backgroundColor: COLORS.primarySoft,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  msg: {
    fontSize: 13.5,
    color: COLORS.inkMuted,
    lineHeight: 19,
  },
  actor: {
    fontWeight: '700',
    color: COLORS.ink,
  },
  empty: {
    textAlign: 'center',
    color: COLORS.inkSubtle,
    paddingVertical: 30,
  },
});
