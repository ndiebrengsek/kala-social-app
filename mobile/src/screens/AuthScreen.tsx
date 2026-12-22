import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { api, saveToken } from '../api';
import type { User } from '../types';

interface AuthScreenProps {
  onSuccess: (user: User) => void;
}

export function AuthScreen({ onSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(name, username, email, password);
      await saveToken(res.token);
      onSuccess(res.user);
    } catch (e: any) {
      setError(e.message || 'Gagal masuk');
    } finally {
      setLoading(false);
    }
  };

  const loginDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login('kamu@kala.app', 'password123');
      await saveToken(res.token);
      onSuccess(res.user);
    } catch (e: any) {
      setError(e.message || 'Gagal masuk akun demo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.brandBox}>
        <View style={styles.logoCircle}>
          <Ionicons name="compass" size={38} color="#FFF" />
        </View>
        <Text style={styles.brandName}>Kala</Text>
        <Text style={styles.brandTag}>Jurnal momen untuk lingkaran terdekatmu.</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, mode === 'login' && styles.tabActive]}
            onPress={() => setMode('login')}
          >
            <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Masuk</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, mode === 'register' && styles.tabActive]}
            onPress={() => setMode('register')}
          >
            <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Daftar</Text>
          </TouchableOpacity>
        </View>

        {mode === 'register' && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Nama Lengkap"
              placeholderTextColor={COLORS.inkSubtle}
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Username (tanpa spasi)"
              placeholderTextColor={COLORS.inkSubtle}
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
          </>
        )}

        <TextInput
          style={styles.input}
          placeholder={mode === 'login' ? 'Email atau Username' : 'Email'}
          placeholderTextColor={COLORS.inkSubtle}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={COLORS.inkSubtle}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitText}>
              {mode === 'login' ? 'Masuk ke Kala' : 'Buat Akun Kala'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.demoBtn} onPress={loginDemo} disabled={loading}>
          <Ionicons name="sparkles" size={16} color={COLORS.primaryDark} />
          <Text style={styles.demoText}>Coba Langsung (Akun Demo)</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    padding: 20,
  },
  brandBox: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  brandName: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.5,
  },
  brandTag: {
    fontSize: 14,
    color: COLORS.inkMuted,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 4,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  tabText: {
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  tabTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.ink,
    marginBottom: 12,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    marginBottom: 10,
    textAlign: 'center',
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 15,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
  },
  demoText: {
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 14,
  },
});
