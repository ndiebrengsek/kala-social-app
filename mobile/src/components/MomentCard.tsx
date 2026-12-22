import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, EMOTIONS, type EmotionKey } from '../theme';
import type { Moment } from '../types';
import { resolveMediaUrl } from '../api';

interface MomentCardProps {
  moment: Moment;
  currentUserId: string;
  onReact: (momentId: string, emotion: EmotionKey) => void;
  onComment: (momentId: string, text: string) => void;
  onDelete: (momentId: string) => void;
  onPressAuthor: (userId: string) => void;
}

function formatTimeAgo(dateStr: string): string {
  const iso = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T') + 'Z';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Baru saja';
  if (mins < 60) return `${mins}m lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}j lalu`;
  const days = Math.floor(hours / 24);
  return `${days}h lalu`;
}

export function MomentCard({
  moment,
  currentUserId,
  onReact,
  onComment,
  onDelete,
  onPressAuthor,
}: MomentCardProps) {
  const [showReactions, setShowReactions] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const typeBadge = () => {
    switch (moment.type) {
      case 'photo':
        return { icon: 'camera', label: 'Foto', bg: '#E0F2FE', color: '#0284C7' };
      case 'place':
        return { icon: 'location', label: 'Check-in', bg: COLORS.accentLight, color: '#B45309' };
      case 'music':
        return { icon: 'musical-notes', label: 'Musik', bg: '#EDE9FE', color: '#7C3AED' };
      case 'movie':
        return { icon: 'film', label: 'Film', bg: '#FCE7F3', color: '#DB2777' };
      case 'book':
        return { icon: 'book', label: 'Buku', bg: '#FCE7F3', color: '#DB2777' };
      case 'sleep':
        return { icon: 'moon', label: 'Tidur', bg: '#E0E7FF', color: COLORS.sleep };
      case 'awake':
        return { icon: 'sunny', label: 'Bangun', bg: COLORS.accentLight, color: '#D97706' };
      default:
        return { icon: 'chatbubble-ellipses', label: 'Pikiran', bg: COLORS.primarySoft, color: COLORS.primaryDark };
    }
  };

  const badge = typeBadge();

  const submitComment = () => {
    if (!commentText.trim()) return;
    onComment(moment.id, commentText.trim());
    setCommentText('');
    setShowComments(true);
  };

  // Group reaction counts
  const reactionCounts: Record<string, number> = {};
  moment.reactions.forEach((r) => {
    reactionCounts[r.emotion] = (reactionCounts[r.emotion] || 0) + 1;
  });

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.authorRow} onPress={() => onPressAuthor(moment.author.id)}>
          <View>
            <Image source={{ uri: resolveMediaUrl(moment.author.avatar_url) }} style={styles.avatar} />
            {moment.author.sleep_status === 'sleeping' && (
              <View style={styles.sleepDot}>
                <Text style={{ fontSize: 9 }}>💤</Text>
              </View>
            )}
          </View>
          <View style={styles.authorMeta}>
            <View style={styles.nameLine}>
              <Text style={styles.authorName}>{moment.author.name}</Text>
              {moment.visibility === 'inner_circle' && (
                <View style={styles.innerBadge}>
                  <Ionicons name="star" size={10} color={COLORS.accent} />
                  <Text style={styles.innerBadgeText}>Inner Circle</Text>
                </View>
              )}
              {moment.visibility === 'private' && (
                <View style={styles.privateBadge}>
                  <Ionicons name="lock-closed" size={10} color={COLORS.inkMuted} />
                  <Text style={styles.privateBadgeText}>Pribadi</Text>
                </View>
              )}
            </View>
            <Text style={styles.timeText}>
              {formatTimeAgo(moment.created_at)}
              {moment.metadata?.location ? ` · 📍 ${moment.metadata.location}` : ''}
              {moment.metadata?.weather ? ` · ${moment.metadata.weather}` : ''}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <View style={[styles.typePill, { backgroundColor: badge.bg }]}>
            <Ionicons name={badge.icon as any} size={12} color={badge.color} />
            <Text style={[styles.typePillText, { color: badge.color }]}>{badge.label}</Text>
          </View>
          {moment.user_id === currentUserId && (
            <TouchableOpacity onPress={() => onDelete(moment.id)} style={{ paddingLeft: 6 }}>
              <Ionicons name="trash-outline" size={16} color={COLORS.inkSubtle} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Rich Type Sub-cards */}
      {moment.type === 'music' && moment.metadata?.musicTitle && (
        <View style={styles.mediaSubCard}>
          <View style={[styles.mediaIconBox, { backgroundColor: '#8B5CF6' }]}>
            <Ionicons name="musical-notes" size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.mediaSubLabel}>Sedang mendengarkan</Text>
            <Text style={styles.mediaSubTitle}>{moment.metadata.musicTitle}</Text>
            {moment.metadata.musicArtist && (
              <Text style={styles.mediaSubDesc}>{moment.metadata.musicArtist}</Text>
            )}
          </View>
        </View>
      )}

      {(moment.type === 'movie' || moment.type === 'book') && (moment.metadata?.movieTitle || moment.metadata?.bookTitle) && (
        <View style={styles.mediaSubCard}>
          <View style={[styles.mediaIconBox, { backgroundColor: '#EC4899' }]}>
            <Ionicons name={moment.type === 'movie' ? 'film' : 'book'} size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.mediaSubLabel}>
              {moment.type === 'movie' ? 'Menonton film' : 'Membaca buku'}
            </Text>
            <Text style={styles.mediaSubTitle}>
              {moment.metadata.movieTitle || moment.metadata.bookTitle}
            </Text>
            {moment.metadata.rating && (
              <Text style={styles.mediaSubDesc}>⭐ {moment.metadata.rating}</Text>
            )}
          </View>
        </View>
      )}

      {(moment.type === 'sleep' || moment.type === 'awake') && (
        <View style={[styles.mediaSubCard, { backgroundColor: moment.type === 'sleep' ? '#EEF2FF' : '#FFFBEB' }]}>
          <View style={[styles.mediaIconBox, { backgroundColor: moment.type === 'sleep' ? COLORS.sleep : COLORS.accent }]}>
            <Ionicons name={moment.type === 'sleep' ? 'moon' : 'sunny'} size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.mediaSubTitle}>
              {moment.type === 'sleep' ? 'Pergi tidur 🌙' : 'Sudah bangun! ☀️'}
            </Text>
            {moment.metadata?.sleepDuration && (
              <Text style={styles.mediaSubDesc}>Durasi tidur: {moment.metadata.sleepDuration}</Text>
            )}
          </View>
        </View>
      )}

      {/* Photo */}
      {moment.media_url ? (
        <Image source={{ uri: resolveMediaUrl(moment.media_url) }} style={styles.photo} resizeMode="cover" />
      ) : null}

      {/* Content text */}
      {moment.content ? <Text style={styles.content}>{moment.content}</Text> : null}

      {/* Reaction Summary + Seen By */}
      <View style={styles.metaBar}>
        <View style={styles.reactionPills}>
          {Object.entries(reactionCounts).map(([emo, count]) => {
            const def = EMOTIONS.find((e) => e.key === emo);
            return (
              <View key={emo} style={styles.reactionPill}>
                <Text style={{ fontSize: 12 }}>{def?.emoji}</Text>
                <Text style={styles.reactionCount}>{count}</Text>
              </View>
            );
          })}
        </View>

        {moment.seenBy.length > 0 && (
          <View style={styles.seenByRow}>
            <Ionicons name="eye-outline" size={13} color={COLORS.inkSubtle} />
            <Text style={styles.seenByText}>
              Dilihat {moment.seenBy.length} teman
            </Text>
          </View>
        )}
      </View>

      {/* 5-Emotion Picker Popup */}
      {showReactions && (
        <View style={styles.emotionTray}>
          {EMOTIONS.map((e) => {
            const active = moment.myReaction === e.key;
            return (
              <TouchableOpacity
                key={e.key}
                style={[styles.emotionBtn, active && styles.emotionBtnActive]}
                onPress={() => {
                  onReact(moment.id, e.key);
                  setShowReactions(false);
                }}
              >
                <Text style={{ fontSize: 22 }}>{e.emoji}</Text>
                <Text style={styles.emotionLabel}>{e.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Action Bar */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setShowReactions((v) => !v)}
        >
          <Text style={{ fontSize: 16 }}>
            {moment.myReaction ? EMOTIONS.find((e) => e.key === moment.myReaction)?.emoji : '😊'}
          </Text>
          <Text style={[styles.actionText, moment.myReaction && { color: COLORS.primary, fontWeight: '700' }]}>
            {moment.myReaction ? EMOTIONS.find((e) => e.key === moment.myReaction)?.label : 'Reaksi'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setShowComments((v) => !v)}
        >
          <Ionicons name="chatbubble-outline" size={16} color={COLORS.inkMuted} />
          <Text style={styles.actionText}>
            Komentar {moment.comments.length > 0 ? `(${moment.comments.length})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Comments Section */}
      {showComments && (
        <View style={styles.commentsBox}>
          {moment.comments.map((c) => (
            <View key={c.id} style={styles.commentRow}>
              <Image source={{ uri: resolveMediaUrl(c.avatar_url) }} style={styles.commentAvatar} />
              <View style={styles.commentBubble}>
                <Text style={styles.commentAuthor}>{c.name}</Text>
                <Text style={styles.commentText}>{c.text}</Text>
              </View>
            </View>
          ))}
          <View style={styles.commentInputRow}>
            <TextInput
              style={styles.commentInput}
              placeholder="Tulis komentar hangat..."
              placeholderTextColor={COLORS.inkSubtle}
              value={commentText}
              onChangeText={setCommentText}
              onSubmitEditing={submitComment}
            />
            <TouchableOpacity style={styles.sendCommentBtn} onPress={submitComment}>
              <Ionicons name="send" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    marginHorizontal: 14,
    marginBottom: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.border,
  },
  sleepDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 1,
  },
  authorMeta: {
    marginLeft: 10,
    flex: 1,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  innerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  innerBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  privateBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  timeText: {
    fontSize: 11.5,
    color: COLORS.inkSubtle,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  typePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  mediaSubCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    gap: 10,
  },
  mediaIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaSubLabel: {
    fontSize: 11,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  mediaSubTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  mediaSubDesc: {
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  photo: {
    width: '100%',
    height: 230,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: COLORS.border,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.ink,
    marginBottom: 10,
  },
  metaBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reactionPills: {
    flexDirection: 'row',
    gap: 6,
  },
  reactionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 3,
  },
  reactionCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  seenByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seenByText: {
    fontSize: 11,
    color: COLORS.inkSubtle,
  },
  emotionTray: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.primarySoft,
    borderRadius: 14,
    paddingVertical: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  emotionBtn: {
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  emotionBtnActive: {
    backgroundColor: COLORS.primaryLight,
  },
  emotionLabel: {
    fontSize: 10,
    color: COLORS.inkMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    gap: 16,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  commentsBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  commentRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  commentAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  commentBubble: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  commentAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  commentText: {
    fontSize: 13,
    color: COLORS.inkMuted,
    marginTop: 1,
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.ink,
  },
  sendCommentBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
