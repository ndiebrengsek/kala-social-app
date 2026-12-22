import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, type EmotionKey } from './src/theme';
import { api, loadToken, saveToken } from './src/api';
import type { Moment, MomentType, NotificationItem, User } from './src/types';
import { AuthScreen } from './src/screens/AuthScreen';
import { TimelineScreen } from './src/screens/TimelineScreen';
import { TalkScreen } from './src/screens/TalkScreen';
import { CircleScreen } from './src/screens/CircleScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { NotificationsModal } from './src/screens/NotificationsModal';
import { RadialMenu } from './src/components/RadialMenu';
import { CreateMomentModal } from './src/components/CreateMomentModal';

type TabKey = 'timeline' | 'talk' | 'circle' | 'profile';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<TabKey>('timeline');

  const [moments, setMoments] = useState<Moment[]>([]);
  const [filter, setFilter] = useState<'all' | 'inner_circle' | 'me'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [createType, setCreateType] = useState<MomentType>('thought');

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifVisible, setNotifVisible] = useState(false);

  const loadData = useCallback(async (activeFilter = filter) => {
    try {
      const [me, feed, notifs] = await Promise.all([
        api.me(),
        api.getMoments(activeFilter),
        api.getNotifications(),
      ]);
      setUser(me);
      setMoments(feed);
      setNotifications(notifs);
    } catch {
      // ignore if offline
    }
  }, [filter]);

  useEffect(() => {
    (async () => {
      const token = await loadToken();
      if (token) {
        try {
          const me = await api.me();
          setUser(me);
          await loadData('all');
        } catch {
          await saveToken(null);
        }
      }
      setBooting(false);
    })();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData(filter);
    setRefreshing(false);
  };

  const handleChangeFilter = async (f: 'all' | 'inner_circle' | 'me') => {
    setFilter(f);
    const feed = await api.getMoments(f);
    setMoments(feed);
  };

  const handleCreateMoment = async (payload: {
    type: MomentType;
    content: string;
    media_url?: string;
    metadata?: Record<string, any>;
    visibility: 'all' | 'inner_circle' | 'private';
  }) => {
    const created = await api.createMoment(payload);
    setMoments((prev) => [created, ...prev]);
    const me = await api.me();
    setUser(me);
  };

  const handleReact = async (momentId: string, emotion: EmotionKey) => {
    const updated = await api.reactMoment(momentId, emotion);
    setMoments((prev) => prev.map((m) => (m.id === momentId ? updated : m)));
  };

  const handleComment = async (momentId: string, text: string) => {
    const updated = await api.commentMoment(momentId, text);
    setMoments((prev) => prev.map((m) => (m.id === momentId ? updated : m)));
  };

  const handleDelete = async (momentId: string) => {
    await api.deleteMoment(momentId);
    setMoments((prev) => prev.filter((m) => m.id !== momentId));
  };

  const handlePressAuthor = async (userId: string) => {
    if (userId === user?.id) {
      setTab('profile');
      return;
    }
    try {
      const data = await api.getUserProfile(userId);
      Alert.alert(data.user.name, data.user.bio || `@${data.user.username}`);
    } catch {
      // ignore
    }
  };

  const handleOpenNotifs = async () => {
    setNotifVisible(true);
    await api.markNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  };

  const handleLogout = async () => {
    await saveToken(null);
    setUser(null);
    setMoments([]);
  };

  if (booting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.primarySoft }}>
          <AuthScreen
            onSuccess={async (loggedUser) => {
              setUser(loggedUser);
              await loadData('all');
            }}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const unreadNotifs = notifications.filter((n) => !n.is_read).length;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.appWrap} edges={['top', 'bottom']}>
        <View style={{ flex: 1 }}>
          {tab === 'timeline' && (
            <TimelineScreen
              user={user}
              moments={moments}
              filter={filter}
              refreshing={refreshing}
              onChangeFilter={handleChangeFilter}
              onRefresh={handleRefresh}
              onReact={handleReact}
              onComment={handleComment}
              onDelete={handleDelete}
              onPressAuthor={handlePressAuthor}
              onOpenNotifications={handleOpenNotifs}
              unreadNotifCount={unreadNotifs}
            />
          )}
          {tab === 'talk' && <TalkScreen currentUser={user} />}
          {tab === 'circle' && <CircleScreen />}
          {tab === 'profile' && (
            <ProfileScreen
              user={user}
              onUpdateUser={setUser}
              onLogout={handleLogout}
            />
          )}
        </View>

        {/* Iconic Radial + Menu on Timeline */}
        {tab === 'timeline' && (
          <RadialMenu
            isSleeping={user.sleep_status === 'sleeping'}
            onSelectType={(t) => {
              setCreateType(t);
              setCreateVisible(true);
            }}
          />
        )}

        {/* Bottom Tab Bar */}
        <View style={styles.tabBar}>
          {(
            [
              ['timeline', 'journal', 'Jurnal'],
              ['talk', 'chatbubbles', 'Talk'],
              ['circle', 'people', 'Lingkaran'],
              ['profile', 'person', 'Profil'],
            ] as [TabKey, keyof typeof Ionicons.glyphMap, string][]
          ).map(([key, icon, label]) => {
            const active = tab === key;
            return (
              <TouchableOpacity
                key={key}
                style={styles.tabItem}
                onPress={() => setTab(key)}
              >
                <Ionicons
                  name={(active ? icon : `${icon}-outline`) as any}
                  size={22}
                  color={active ? COLORS.primary : COLORS.inkSubtle}
                />
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <CreateMomentModal
          visible={createVisible}
          initialType={createType}
          onClose={() => setCreateVisible(false)}
          onSubmit={handleCreateMoment}
        />

        <NotificationsModal
          visible={notifVisible}
          notifications={notifications}
          onClose={() => setNotifVisible(false)}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bg,
  },
  appWrap: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkSubtle,
    marginTop: 2,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
