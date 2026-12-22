export const COLORS = {
  primary: '#0D9488',       // Deep Teal (replaces Path's red)
  primaryDark: '#0F766E',   // Darker Teal for pressed/headers
  primaryLight: '#CCFBF1',  // Soft Mint Teal tint
  primarySoft: '#F0FDFA',   // Ultra-light teal background
  accent: '#F59E0B',        // Warm Amber for Inner Circle & highlights
  accentLight: '#FEF3C7',
  ink: '#0F172A',           // Midnight Slate
  inkMuted: '#475569',
  inkSubtle: '#94A3B8',
  bg: '#F4F7F6',            // Calm sage-tinted off-white
  card: '#FFFFFF',
  border: '#E2E8F0',
  danger: '#EF4444',
  sleep: '#312E81',         // Deep Indigo for sleep mode
};

export const EMOTIONS = [
  { key: 'love', emoji: '❤️', label: 'Suka' },
  { key: 'smile', emoji: '😊', label: 'Senyum' },
  { key: 'laugh', emoji: '😂', label: 'Ngakak' },
  { key: 'surprised', emoji: '😮', label: 'Kaget' },
  { key: 'sad', emoji: '😢', label: 'Sedih' },
] as const;

export type EmotionKey = (typeof EMOTIONS)[number]['key'];
