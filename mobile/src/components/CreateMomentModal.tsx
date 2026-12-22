import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { COLORS } from '../theme';
import type { MomentType } from '../types';

interface CreateMomentModalProps {
  visible: boolean;
  initialType: MomentType;
  onClose: () => void;
  onSubmit: (payload: {
    type: MomentType;
    content: string;
    media_url?: string;
    metadata?: Record<string, any>;
    visibility: 'all' | 'inner_circle' | 'private';
  }) => Promise<void>;
}

export function CreateMomentModal({
  visible,
  initialType,
  onClose,
  onSubmit,
}: CreateMomentModalProps) {
  const [type, setType] = useState<MomentType>(initialType);
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [locationText, setLocationText] = useState('');
  const [musicTitle, setMusicTitle] = useState('');
  const [musicArtist, setMusicArtist] = useState('');
  const [movieTitle, setMovieTitle] = useState('');
  const [visibility, setVisibility] = useState<'all' | 'inner_circle' | 'private'>('all');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    setType(initialType);
  }, [initialType, visible]);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      base64: true,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      if (asset.base64) {
        setMediaUrl(`data:image/jpeg;base64,${asset.base64}`);
      } else {
        setMediaUrl(asset.uri);
      }
    }
  };

  const detectLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationText('Jakarta, Indonesia');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const rev = await Location.reverseGeocodeAsync(pos.coords);
      if (rev[0]) {
        setLocationText([rev[0].district || rev[0].street, rev[0].city].filter(Boolean).join(', '));
      }
    } catch {
      setLocationText('Jakarta Selatan');
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const metadata: Record<string, any> = {};
      if (locationText.trim()) metadata.location = locationText.trim();
      if (type === 'music') {
        metadata.musicTitle = musicTitle.trim() || 'Lagu Favorit';
        metadata.musicArtist = musicArtist.trim() || 'Artis';
      }
      if (type === 'movie' || type === 'book') {
        if (type === 'movie') metadata.movieTitle = movieTitle.trim() || 'Film Pilihan';
        else metadata.bookTitle = movieTitle.trim() || 'Buku Pilihan';
      }

      await onSubmit({
        type,
        content: content.trim(),
        media_url: mediaUrl.trim(),
        metadata,
        visibility,
      });

      setContent('');
      setMediaUrl('');
      setLocationText('');
      setMusicTitle('');
      setMusicArtist('');
      setMovieTitle('');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelText}>Batal</Text>
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Bagikan Momen</Text>
            <TouchableOpacity onPress={handleSave} disabled={loading} style={styles.postBtn}>
              {loading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.postBtnText}>Kirim</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 480 }} showsVerticalScrollIndicator={false}>
            {/* Type Switcher */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
              {(
                [
                  ['thought', 'Pikiran'],
                  ['photo', 'Foto'],
                  ['place', 'Lokasi'],
                  ['music', 'Musik'],
                  ['movie', 'Film'],
                  ['book', 'Buku'],
                  ['sleep', 'Tidur'],
                  ['awake', 'Bangun'],
                ] as [MomentType, string][]
              ).map(([t, label]) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeChip, type === t && styles.typeChipActive]}
                  onPress={() => setType(t)}
                >
                  <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Photo Picker */}
            {type === 'photo' && (
              <View style={styles.section}>
                <TouchableOpacity style={styles.photoPickerBtn} onPress={pickImage}>
                  <Ionicons name="image-outline" size={22} color={COLORS.primary} />
                  <Text style={styles.photoPickerText}>Pilih Foto dari Galeri</Text>
                </TouchableOpacity>
                <TextInput
                  style={styles.input}
                  placeholder="Atau tempel URL foto..."
                  placeholderTextColor={COLORS.inkSubtle}
                  value={mediaUrl.startsWith('data:') ? '' : mediaUrl}
                  onChangeText={setMediaUrl}
                />
                {mediaUrl ? (
                  <Image source={{ uri: mediaUrl }} style={styles.previewImg} />
                ) : null}
              </View>
            )}

            {/* Music fields */}
            {type === 'music' && (
              <View style={styles.section}>
                <TextInput
                  style={styles.input}
                  placeholder="Judul Lagu..."
                  placeholderTextColor={COLORS.inkSubtle}
                  value={musicTitle}
                  onChangeText={setMusicTitle}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Nama Artis / Penyanyi..."
                  placeholderTextColor={COLORS.inkSubtle}
                  value={musicArtist}
                  onChangeText={setMusicArtist}
                />
              </View>
            )}

            {/* Movie/Book fields */}
            {(type === 'movie' || type === 'book') && (
              <View style={styles.section}>
                <TextInput
                  style={styles.input}
                  placeholder={type === 'movie' ? 'Judul Film...' : 'Judul Buku...'}
                  placeholderTextColor={COLORS.inkSubtle}
                  value={movieTitle}
                  onChangeText={setMovieTitle}
                />
              </View>
            )}

            {/* Location */}
            <View style={styles.locationRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Tambah lokasi (opsional)..."
                placeholderTextColor={COLORS.inkSubtle}
                value={locationText}
                onChangeText={setLocationText}
              />
              <TouchableOpacity style={styles.gpsBtn} onPress={detectLocation}>
                <Ionicons name="locate" size={18} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            {/* Caption / Thought */}
            <TextInput
              style={styles.textArea}
              placeholder="Apa yang sedang terjadi di momen ini?"
              placeholderTextColor={COLORS.inkSubtle}
              multiline
              value={content}
              onChangeText={setContent}
            />

            {/* Privacy / Inner Circle Selector */}
            <Text style={styles.visLabel}>Siapa yang bisa melihat?</Text>
            <View style={styles.visRow}>
              {(
                [
                  ['all', 'Semua Teman', 'people'],
                  ['inner_circle', 'Inner Circle', 'star'],
                  ['private', 'Pribadi', 'lock-closed'],
                ] as const
              ).map(([v, label, icon]) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.visBtn, visibility === v && styles.visBtnActive]}
                  onPress={() => setVisibility(v)}
                >
                  <Ionicons
                    name={icon}
                    size={14}
                    color={visibility === v ? '#FFF' : COLORS.inkMuted}
                  />
                  <Text style={[styles.visText, visibility === v && { color: '#FFF' }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 32,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cancelText: {
    fontSize: 15,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  postBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 16,
  },
  postBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  typeRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  typeChipActive: {
    backgroundColor: COLORS.primary,
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  typeChipTextActive: {
    color: '#FFF',
  },
  section: {
    marginBottom: 10,
  },
  photoPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  photoPickerText: {
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 14,
  },
  previewImg: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  gpsBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  textArea: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: 15,
    color: COLORS.ink,
    marginBottom: 14,
  },
  visLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
    marginBottom: 8,
  },
  visRow: {
    flexDirection: 'row',
    gap: 8,
  },
  visBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  visBtnActive: {
    backgroundColor: COLORS.primaryDark,
  },
  visText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
});
