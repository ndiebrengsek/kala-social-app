import React, { useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, type EmotionKey } from '../theme';
import type { Moment, User } from '../types';
import { MomentCard } from '../components/MomentCard';
import { resolveMediaUrl } from '../api';

interface TimelineScreenProps {
  user: User;
  moments: Moment[];
  filter: 'all' | 'inner_circle' | 'me';
  refreshing: boolean;
  onChangeFilter: (f: 'all' | 'inner_circle' | 'me') => void;
  onRefresh: () => void;
  onReact: (momentId: string, emotion: EmotionKey) => void;
  onComment: (momentId: string, text: string) => void;
  onDelete: (momentId: string) => void;
  onPressAuthor: (userId: string) => void;
  onOpenNotifications: () => void;
  unreadNotifCount: number;
}

export function TimelineScreen({
  user,
  moments,
  filter,
  refreshing,
  onChangeFilter,
  onRefresh,
  onReact,
  onComment,
  onDelete,
  onPressAuthor,
  onOpenNotifications,
  unreadNotifCount,
}: TimelineScreenProps) {
  return (
    <View style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoDot}>
            <Ionicons name="compass" size={18} color="#FFF" />
          </View>
          <Text style={styles.title}>Kala</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn} onPress={onOpenNotifications}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.ink} />
          {unreadNotifCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadNotifCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={moments}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        ListHeaderComponent={
          <View>
            {/* Path-style Cover Header */}
            <View style={styles.coverWrap}>
              <Image source={{ uri: resolveMediaUrl(user.cover_url) }} style={styles.coverImg} />
              <View style={styles.coverOverlay} />
              <View style={styles.coverProfile}>
                <Image source={{ uri: resolveMediaUrl(user.avatar_url) }} style={styles.coverAvatar} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.coverName}>{user.name}</Text>
                  <Text style={styles.coverSub} numberOfLines={1}>
                    {user.sleep_status === 'sleeping' ? '🌙 Sedang tidur' : '✨ Aktif di lingkaran Kala'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Filter Pills */}
            <View style={styles.filterRow}>
              {(
                [
                  ['all', 'Semua Lingkaran'],
                  ['inner_circle', 'Inner Circle'],
                  ['me', 'Jurnal Saya'],
                ] as const
              ).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.filterPill, filter === key && styles.filterPillActive]}
                  onPress={() => onChangeFilter(key)}
                >
                  <Text style={[styles.filterText, filter === key && styles.filterTextActive]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <MomentCard
            moment={item}
            currentUserId={user.id}
            onReact={onReact}
            onComment={onComment}
            onDelete={onDelete}
            onPressAuthor={onPressAuthor}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="journal-outline" size={40} color={COLORS.inkSubtle} />
            <Text style={styles.emptyTitle}>Belum ada momen di sini</Text>
            <Text style={styles.emptySub}>Tekan tombol + di bawah untuk mulai mencatat hari ini.</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 110 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoDot: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.4,
  },
  notifBtn: {
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  coverWrap: {
    height: 155,
    marginBottom: 12,
    position: 'relative',
  },
  coverImg: {
    width: '100%',
    height: '100%',
  },
  coverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
  },
  coverProfile: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  coverAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2.5,
    borderColor: '#FFF',
  },
  coverName: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  coverSub: {
    color: '#E2E8F0',
    fontSize: 12,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    marginBottom: 12,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  filterTextActive: {
    color: '#FFF',
  },
  emptyBox: {
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.inkMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});
