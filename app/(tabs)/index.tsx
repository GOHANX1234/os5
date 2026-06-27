import React, { useRef } from 'react';
import {
  View, ScrollView, StyleSheet, Text, TouchableOpacity, Animated as RNAnimated,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { HeroSection } from '@/components/HeroSection';
import { CategoryRow } from '@/components/CategoryRow';
import { COLORS } from '@/constants/colors';
import { CATEGORIES, MOVIES } from '@/data/movies';

const HEADER_HEIGHT = 56;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new RNAnimated.Value(0)).current;

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const topPadding = insets.top;

  return (
    <View style={styles.root}>
      <RNAnimated.ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={RNAnimated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <HeroSection topPadding={topPadding + HEADER_HEIGHT} />

        <CategoryRow title="Trending Now" movies={CATEGORIES.trending} cardWidth={130} />
        <CategoryRow title="New Releases" movies={CATEGORIES.newReleases} cardWidth={130} />
        <CategoryRow title="Action & Thrillers" movies={CATEGORIES.action} cardWidth={130} />
        <CategoryRow title="Sci-Fi & Fantasy" movies={CATEGORIES.scifi} cardWidth={130} />
        <CategoryRow title="Drama" movies={CATEGORIES.drama} cardWidth={130} />
        <CategoryRow title="All Movies" movies={MOVIES.slice(0, 15)} cardWidth={130} />
      </RNAnimated.ScrollView>

      {/* Floating Header */}
      <View style={[styles.header, { paddingTop: topPadding }]} pointerEvents="box-none">
        <RNAnimated.View style={[StyleSheet.absoluteFill, { opacity: headerOpacity }]}>
          <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.headerBorder} />
        </RNAnimated.View>
        <View style={styles.headerContent}>
          <Text style={styles.logo}>OS5</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerIcon} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="search-outline" size={22} color={COLORS.foreground} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIcon} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>U</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    overflow: 'hidden',
  },
  headerBorder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.glassBorder,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  logo: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: COLORS.primary,
    letterSpacing: -1,
    fontFamily: 'Outfit_800ExtraBold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.foreground,
    fontSize: 13,
    fontWeight: '700' as const,
  },
});
