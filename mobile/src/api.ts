import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const DEFAULT_BASE =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000');

let authToken: string | null = null;
let baseUrl = DEFAULT_BASE;

export function getBaseUrl() {
  return baseUrl;
}

export function setBaseUrl(url: string) {
  baseUrl = url.replace(/\/$/, '');
}

export async function loadToken(): Promise<string | null> {
  if (authToken) return authToken;
  authToken = await AsyncStorage.getItem('kala_token');
  return authToken;
}

export async function saveToken(token: string | null) {
  authToken = token;
  if (token) {
    await AsyncStorage.setItem('kala_token', token);
  } else {
    await AsyncStorage.removeItem('kala_token');
  }
}

export function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${baseUrl}${url}`;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await loadToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}/api${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, username: string, email: string, password: string) =>
    request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, username, email, password }),
    }),
  me: () => request<any>('/auth/me'),
  updateProfile: (payload: { name?: string; bio?: string; avatar_url?: string; cover_url?: string }) =>
    request<any>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getMoments: (filter: 'all' | 'inner_circle' | 'me' = 'all') =>
    request<any[]>(`/moments?filter=${filter}`),
  createMoment: (payload: {
    type: string;
    content: string;
    media_url?: string;
    metadata?: Record<string, any>;
    visibility?: 'all' | 'inner_circle' | 'private';
  }) =>
    request<any>('/moments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteMoment: (id: string) =>
    request<{ ok: boolean }>(`/moments/${id}`, { method: 'DELETE' }),
  reactMoment: (id: string, emotion: string) =>
    request<any>(`/moments/${id}/react`, {
      method: 'POST',
      body: JSON.stringify({ emotion }),
    }),
  commentMoment: (id: string, text: string) =>
    request<any>(`/moments/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  viewMoment: (id: string) =>
    request<{ ok: boolean }>(`/moments/${id}/view`, { method: 'POST' }),

  getFriends: () => request<any>('/friends'),
  sendFriendRequest: (targetUserId: string) =>
    request<{ ok: boolean }>('/friends/request', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    }),
  respondFriendRequest: (fromUserId: string, accept: boolean) =>
    request<{ ok: boolean }>('/friends/respond', {
      method: 'POST',
      body: JSON.stringify({ fromUserId, accept }),
    }),
  toggleInnerCircle: (friendId: string, isInnerCircle: boolean) =>
    request<{ ok: boolean }>('/friends/inner-circle', {
      method: 'POST',
      body: JSON.stringify({ friendId, isInnerCircle }),
    }),

  getUserProfile: (id: string) => request<any>(`/users/${id}`),
  getProfileVisitors: () => request<any[]>('/profile/visitors'),

  getChats: () => request<any[]>('/chats'),
  getChatMessages: (friendId: string) => request<any[]>(`/chats/${friendId}`),
  sendMessage: (friendId: string, content: string, type = 'text') =>
    request<any>(`/chats/${friendId}`, {
      method: 'POST',
      body: JSON.stringify({ content, type }),
    }),

  getNotifications: () => request<any[]>('/notifications'),
  markNotificationsRead: () =>
    request<{ ok: boolean }>('/notifications/read', { method: 'POST' }),
};
