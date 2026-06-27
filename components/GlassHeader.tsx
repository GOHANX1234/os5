import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/colors';

interface GlassHeaderProps {
  title?: string;
  topInset: number;
  onBack?: () => void;
  rightComponent?: React.ReactNode;
  transparent?: boolean;
}

export function GlassHeader({
  title,
  topInset,
  onBack,
  rightComponent,
  transparent = false,
}: GlassHeaderProps) {
  return (
    <View style={[styles.wrapper, { paddingTop: topInset }]}>
      {!transparent && (
        <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
      )}
      <View style={[styles.border, !transparent && { opacity: 1 }]} />
      <View style={styles.content}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={styles.backButton} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="chevron-back" size={24} color={COLORS.foreground} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backButton} />
        )}
        {title && <Text style={styles.title}>{title}</Text>}
        <View style={styles.right}>{rightComponent ?? null}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
  },
  border: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.glassBorder,
    opacity: 0,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 36,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: COLORS.foreground,
    flex: 1,
    textAlign: 'center',
  },
  right: {
    width: 36,
    alignItems: 'flex-end',
  },
});
