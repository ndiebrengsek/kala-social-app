import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { api, resolveMediaUrl } from '../api';
import type { User, Visitor } from '../types';

interface ProfileScreenProps {
  user: User;
  onUpdateUser: (u: User) => void;
  onLogout: () => void;
}

export function ProfileScreen({ user, onUpdateUser, onLogout }: ProfileScreenProps) {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);

  useEffect(() => {
    api.getProfileVisitors().then(setVisitors).catch(() => {});
  }, []);

  const saveProfile = async () => {
    const updated = await api.updateProfile({ name, bio });
    onUpdateUser({ ...user, ...updated });
    setEditing(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 110 }}>
      {/* Cover + Avatar */}
      <View style={styles.coverBox}>
        <Image source={{ uri: resolveMediaUrl(user.cover_url) }} style={styles.coverImg} />
        <View style={styles.avatarWrap}>
          <Image source={{ uri: resolveMediaUrl(user.avatar_url) }} style={styles.avatar} />
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.username}>@{user.username}</Text>
        <Text style={styles.bio}>{user.bio || 'Belum ada bio.'}</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{user.friendCount ?? 0}</Text>
            <Text style={styles.statLabel}>Teman</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{user.innerCount ?? 0}</Text>
            <Text style={styles.statLabel}>Inner Circle</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{visitors.length}</Text>
            <Text style={styles.statLabel}>Pengunjung</Text>
          </View>
        </View>

        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.editBtn} onPress={() => setEditing((v) => !v)}>
            <Ionicons name="create-outline" size={16} color={COLORS.primaryDark} />
            <Text style={styles.editBtnText}>{editing ? 'Tutup Edit' : 'Edit Profil'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
            <Ionicons name="log-out-outline" size={16} color={COLORS.danger} />
            <Text style={styles.logoutText}>Keluar</Text>
          </TouchableOpacity>
        </View>

        {editing && (
          <View style={styles.editBox}>
            <TextInput
              style={styles.input}
              placeholder="Nama"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={[styles.input, { minHeight: 60 }]}
              placeholder="Bio singkat"
              multiline
              value={bio}
              onChangeText={setBio}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
              <Text style={styles.saveBtnText}>Simpan Perubahan</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Path Iconic Feature: Profile Visitors */}
      <View style={styles.visitorsSection}>
        <View style={styles.sectionHeader}>
          <Ionicons name="eye" size={16} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Pengunjung Profilmu</Text>
        </View>
        {visitors.length === 0 ? (
          <Text style={styles.emptyVisitors}>Belum ada teman yang mengunjungi profilmu.</Text>
        ) : (
          visitors.map((v) => (
            <View key={v.id} style={styles.visitorRow}>
              <Image source={{ uri: resolveMediaUrl(v.avatar_url) }} style={styles.visitorAvatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.visitorName}>{v.name}</Text>
                <Text style={styles.visitorUser}>@{v.username}</Text>
              </View>
              <Ionicons name="sparkles" size={15} color={COLORS.accent} />
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  coverBox: {
    height: 165,
    marginBottom: 44,
  },
  coverImg: {
    width: '100%',
    height: '100%',
  },
  avatarWrap: {
    position: 'absolute',
    bottom: -40,
    alignSelf: 'center',
    borderRadius: 46,
    padding: 4,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  infoBox: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.ink,
  },
  username: {
    fontSize: 13,
    color: COLORS.inkSubtle,
    marginTop: 2,
  },
  bio: {
    fontSize: 14,
    color: COLORS.inkMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 16,
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  stat: {
    alignItems: 'center',
  },
  statNum: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  statLabel: {
    fontSize: 11.5,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    width: '100%',
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 10,
    borderRadius: 14,
  },
  editBtnText: {
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 13.5,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  logoutText: {
    color: COLORS.danger,
    fontWeight: '700',
    fontSize: 13.5,
  },
  editBox: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    fontSize: 14,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '700',
  },
  visitorsSection: {
    margin: 14,
    marginTop: 20,
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  emptyVisitors: {
    fontSize: 13,
    color: COLORS.inkSubtle,
  },
  visitorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 10,
  },
  visitorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  visitorName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  visitorUser: {
    fontSize: 11.5,
    color: COLORS.inkSubtle,
  },
});
