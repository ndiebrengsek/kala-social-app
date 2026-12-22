import type { EmotionKey } from './theme';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  bio: string;
  avatar_url: string;
  cover_url: string;
  sleep_status: 'awake' | 'sleeping';
  friendCount?: number;
  innerCount?: number;
  maxFriends?: number;
}

export type MomentType = 'thought' | 'photo' | 'place' | 'music' | 'movie' | 'book' | 'sleep' | 'awake';

export interface Reaction {
  id: string;
  emotion: EmotionKey;
  user_id: string;
  name: string;
  avatar_url: string;
}

export interface Comment {
  id: string;
  text: string;
  created_at: string;
  user_id: string;
  name: string;
  username: string;
  avatar_url: string;
}

export interface SeenUser {
  id: string;
  name: string;
  avatar_url: string;
  viewed_at: string;
}

export interface Moment {
  id: string;
  user_id: string;
  type: MomentType;
  content: string;
  media_url: string;
  metadata: {
    location?: string;
    weather?: string;
    musicTitle?: string;
    musicArtist?: string;
    movieTitle?: string;
    bookTitle?: string;
    rating?: string;
    sleepDuration?: string;
  };
  visibility: 'all' | 'inner_circle' | 'private';
  created_at: string;
  author: {
    id: string;
    name: string;
    username: string;
    avatar_url: string;
    sleep_status: 'awake' | 'sleeping';
  };
  reactions: Reaction[];
  myReaction: EmotionKey | null;
  comments: Comment[];
  seenBy: SeenUser[];
}

export interface Friend {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatar_url: string;
  sleep_status: 'awake' | 'sleeping';
  is_inner_circle: number;
}

export interface ChatPreview {
  friend: {
    id: string;
    name: string;
    username: string;
    avatar_url: string;
    sleep_status: 'awake' | 'sleeping';
  };
  lastMessage: {
    id: string;
    sender_id: string;
    receiver_id: string;
    type: string;
    content: string;
    created_at: string;
  } | null;
  unreadCount: number;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  type: string;
  content: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_username: string;
  actor_avatar: string;
  type: string;
  moment_id: string | null;
  message: string;
  is_read: number;
  created_at: string;
}

export interface Visitor {
  id: string;
  name: string;
  username: string;
  avatar_url: string;
  visited_at: string;
}
