import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { api, resolveMediaUrl } from '../api';
import type { Friend } from '../types';

export function CircleScreen() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [discover, setDiscover] = useState<any[]>([]);
  const [maxFriends, setMaxFriends] = useState(150);

  const load = async () => {
    try {
      const data = await api.getFriends();
      setFriends(data.friends || []);
      setRequests(data.incomingRequests || []);
      setDiscover(data.discover || []);
      setMaxFriends(data.maxFriends || 150);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const respond = async (fromUserId: string, accept: boolean) => {
    await api.respondFriendRequest(fromUserId, accept);
    load();
  };

  const toggleInner = async (friendId: string, current: number) => {
    await api.toggleInnerCircle(friendId, current === 0);
    load();
  };

  const addFriend = async (targetUserId: string) => {
    await api.sendFriendRequest(targetUserId);
    load();
  };

  const progress = Math.min(100, Math.round((friends.length / maxFriends) * 100));

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 110 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lingkaran Kala</Text>
        <Text style={styles.headerSub}>
          Jaga lingkaranmu tetap hangat & privat (maks {maxFriends} teman)
        </Text>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${Math.max(4, progress)}%` }]} />
        </View>
        <Text style={styles.countText}>
          {friends.length} / {maxFriends} teman · {friends.filter((f) => f.is_inner_circle).length} Inner Circle
        </Text>
      </View>

      {/* Incoming Requests */}
      {requests.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Permintaan Masuk ({requests.length})</Text>
          {requests.map((r) => (
            <View key={r.id} style={styles.card}>
              <Image source={{ uri: resolveMediaUrl(r.avatar_url) }} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{r.name}</Text>
                <Text style={styles.username}>@{r.username}</Text>
              </View>
              <TouchableOpacity style={styles.acceptBtn} onPress={() => respond(r.id, true)}>
                <Text style={styles.acceptText}>Terima</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.rejectBtn} onPress={() => respond(r.id, false)}>
                <Ionicons name="close" size={18} color={COLORS.inkMuted} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Friends List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Teman Dekat ({friends.length})</Text>
        {friends.map((f) => (
          <View key={f.id} style={styles.card}>
            <Image source={{ uri: resolveMediaUrl(f.avatar_url) }} style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{f.name}</Text>
              <Text style={styles.username} numberOfLines={1}>
                @{f.username} {f.sleep_status === 'sleeping' ? '· 🌙 Sedang tidur' : ''}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.innerBtn, f.is_inner_circle ? styles.innerBtnActive : null]}
              onPress={() => toggleInner(f.id, f.is_inner_circle)}
            >
              <Ionicons
                name={f.is_inner_circle ? 'star' : 'star-outline'}
                size={16}
                color={f.is_inner_circle ? COLORS.accent : COLORS.inkSubtle}
              />
              <Text style={[styles.innerBtnText, f.is_inner_circle ? { color: '#B45309' } : null]}>
                {f.is_inner_circle ? 'Inner' : 'Tambahkan'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Discover */}
      {discover.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kenalan yang Mungkin Kamu Tahu</Text>
          {discover.map((d) => (
            <View key={d.id} style={styles.card}>
              <Image source={{ uri: resolveMediaUrl(d.avatar_url) }} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{d.name}</Text>
                <Text style={styles.username}>@{d.username}</Text>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => addFriend(d.id)}>
                <Ionicons name="person-add" size={14} color="#FFF" />
                <Text style={styles.addText}>Undang</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.ink,
  },
  headerSub: {
    fontSize: 12.5,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  progressBg: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  countText: {
    fontSize: 11.5,
    color: COLORS.primaryDark,
    fontWeight: '700',
    marginTop: 6,
  },
  section: {
    paddingHorizontal: 14,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  username: {
    fontSize: 12,
    color: COLORS.inkSubtle,
  },
  acceptBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  acceptText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },
  rejectBtn: {
    padding: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
  },
  innerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  innerBtnActive: {
    backgroundColor: COLORS.accentLight,
    borderColor: COLORS.accent,
  },
  innerBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  addText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },
});
