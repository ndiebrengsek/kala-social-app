import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { api, resolveMediaUrl } from '../api';
import type { ChatPreview, Message, User } from '../types';

interface TalkScreenProps {
  currentUser: User;
}

const STICKERS = ['👋 Hai!', '☕ Ngopi yuk!', '😂 Ngakak', '❤️ Makasih!', '🌙 Met bobo'];

export function TalkScreen({ currentUser }: TalkScreenProps) {
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [activeFriend, setActiveFriend] = useState<ChatPreview['friend'] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');

  const loadChats = async () => {
    try {
      const list = await api.getChats();
      setChats(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadChats();
  }, []);

  const openChat = async (friend: ChatPreview['friend']) => {
    setActiveFriend(friend);
    const msgs = await api.getChatMessages(friend.id);
    setMessages(msgs);
    loadChats();
  };

  const send = async (content: string, type = 'text') => {
    if (!activeFriend || !content.trim()) return;
    const msg = await api.sendMessage(activeFriend.id, content, type);
    setMessages((prev) => [...prev, msg]);
    setText('');
    loadChats();
  };

  if (activeFriend) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setActiveFriend(null)} style={{ paddingRight: 10 }}>
            <Ionicons name="arrow-back" size={24} color={COLORS.ink} />
          </TouchableOpacity>
          <Image source={{ uri: resolveMediaUrl(activeFriend.avatar_url) }} style={styles.chatAvatar} />
          <View>
            <Text style={styles.chatName}>{activeFriend.name}</Text>
            <Text style={styles.chatSub}>
              {activeFriend.sleep_status === 'sleeping' ? '🌙 Sedang tidur' : '● Kala Talk'}
            </Text>
          </View>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 14, gap: 8 }}
          renderItem={({ item }) => {
            const isMe = item.sender_id === currentUser.id;
            return (
              <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowThem]}>
                <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
                  <Text style={[styles.msgText, isMe && { color: '#FFF' }]}>{item.content}</Text>
                </View>
              </View>
            );
          }}
        />

        {/* Quick Stickers */}
        <View style={styles.stickerBar}>
          {STICKERS.map((s) => (
            <TouchableOpacity key={s} style={styles.stickerChip} onPress={() => send(s, 'sticker')}>
              <Text style={styles.stickerText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Kirim pesan pribadi..."
            placeholderTextColor={COLORS.inkSubtle}
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => send(text)}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => send(text)}>
            <Ionicons name="send" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Kala Talk</Text>
        <Text style={styles.headerSub}>Obrolan pribadi bersama lingkaranmu</Text>
      </View>

      <FlatList
        data={chats}
        keyExtractor={(c) => c.friend.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.chatItem} onPress={() => openChat(item.friend)}>
            <Image source={{ uri: resolveMediaUrl(item.friend.avatar_url) }} style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <View style={styles.chatTopRow}>
                <Text style={styles.friendName}>{item.friend.name}</Text>
                {item.unreadCount > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unreadCount}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.lastMsg} numberOfLines={1}>
                {item.lastMessage ? item.lastMessage.content : 'Mulai obrolan baru...'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.inkSubtle} />
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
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
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 14,
    marginTop: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  chatTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  friendName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  lastMsg: {
    fontSize: 13,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  unreadBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chatAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 10,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  chatSub: {
    fontSize: 11.5,
    color: COLORS.primaryDark,
  },
  msgRow: {
    flexDirection: 'row',
  },
  msgRowMe: {
    justifyContent: 'flex-end',
  },
  msgRowThem: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleMe: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  msgText: {
    fontSize: 14.5,
    color: COLORS.ink,
  },
  stickerBar: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  stickerChip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  stickerText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 10,
    gap: 8,
    paddingBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
