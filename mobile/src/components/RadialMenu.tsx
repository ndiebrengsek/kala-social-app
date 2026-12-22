import React, { useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import type { MomentType } from '../types';

interface RadialMenuProps {
  isSleeping: boolean;
  onSelectType: (type: MomentType) => void;
}

export function RadialMenu({ isSleeping, onSelectType }: RadialMenuProps) {
  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const items: { type: MomentType; icon: keyof typeof Ionicons.glyphMap; label: string; color: string }[] = [
    { type: 'thought', icon: 'chatbubble-ellipses', label: 'Pikiran', color: '#0D9488' },
    { type: 'photo', icon: 'camera', label: 'Foto', color: '#0EA5E9' },
    { type: 'place', icon: 'location', label: 'Lokasi', color: '#F59E0B' },
    { type: 'music', icon: 'musical-notes', label: 'Musik', color: '#8B5CF6' },
    { type: 'movie', icon: 'film', label: 'Film/Buku', color: '#EC4899' },
    {
      type: isSleeping ? 'awake' : 'sleep',
      icon: isSleeping ? 'sunny' : 'moon',
      label: isSleeping ? 'Bangun' : 'Tidur',
      color: '#312E81',
    },
  ];

  const toggle = () => {
    const next = !open;
    setOpen(next);
    Animated.spring(anim, {
      toValue: next ? 1 : 0,
      friction: 6,
      tension: 65,
      useNativeDriver: true,
    }).start();
  };

  const handlePick = (type: MomentType) => {
    toggle();
    onSelectType(type);
  };

  const rotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  return (
    <>
      {open && (
        <Pressable style={styles.backdrop} onPress={toggle} />
      )}
      <View style={styles.container} pointerEvents="box-none">
        {items.map((item, index) => {
          // Fan out in a graceful arc above/left of the bottom-left/center button
          const angle = (-Math.PI * 0.92) + (index / (items.length - 1)) * (Math.PI * 0.84);
          const radius = 122;
          const targetX = Math.cos(angle) * radius;
          const targetY = Math.sin(angle) * radius;

          const translateX = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, targetX],
          });
          const translateY = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, targetY],
          });
          const scale = anim.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.3, 0.8, 1],
          });

          return (
            <Animated.View
              key={item.type}
              pointerEvents={open ? 'auto' : 'none'}
              style={[
                styles.satelliteWrap,
                {
                  opacity: anim,
                  transform: [{ translateX }, { translateY }, { scale }],
                },
              ]}
            >
              <TouchableOpacity
                style={[styles.satelliteBtn, { backgroundColor: item.color }]}
                onPress={() => handlePick(item.type)}
                activeOpacity={0.85}
              >
                <Ionicons name={item.icon} size={20} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.satelliteLabel}>{item.label}</Text>
            </Animated.View>
          );
        })}

        <TouchableOpacity
          style={styles.mainBtn}
          onPress={toggle}
          activeOpacity={0.9}
        >
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Ionicons name="add" size={32} color="#FFFFFF" />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    zIndex: 20,
  },
  container: {
    position: 'absolute',
    bottom: 76,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
  mainBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  satelliteWrap: {
    position: 'absolute',
    alignItems: 'center',
  },
  satelliteBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  satelliteLabel: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
});
