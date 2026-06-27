import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  Dimensions, Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue, withTiming, withSequence, runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Movie, MOVIES, POSTER_IMAGES, HERO_IMAGE } from '@/data/movies';
import { COLORS } from '@/constants/colors';
import { useApp } from '@/context/AppContext';

const { width: SW, height: SH } = Dimensions.get('window');
const HERO_HEIGHT = SH * 0.62;

const FEATURED = MOVIES.filter(m => m.isFeatured || m.isTrending).slice(0, 5);

interface HeroSectionProps {
  topPadding: number;
}

export function HeroSection({ topPadding }: HeroSectionProps) {
  const [index, setIndex] = useState(0);
  const opacity = useSharedValue(1);
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useApp();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const movie = FEATURED[index];
  const inWatchlist = isInWatchlist(movie.id);

  const fadeToNext = () => {
    opacity.value = withSequence(
      withTiming(0, { duration: 400 }),
      withTiming(1, { duration: 400 }),
    );
    setIndex(prev => (prev + 1) % FEATURED.length);
  };

  useEffect(() => {
    timerRef.current = setInterval(fadeToNext, 5000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const onPlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/movie/${movie.id}`);
  };

  const onWatchlist = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (inWatchlist) removeFromWatchlist(movie.id);
    else addToWatchlist(movie.id);
  };

  const posterImage = POSTER_IMAGES[movie.posterIndex % POSTER_IMAGES.length];

  return (
    <View style={[styles.container, { height: HERO_HEIGHT + topPadding }]}>
      <Animated.View style={[StyleSheet.absoluteFill, animStyle]}>
        <ImageBackground source={posterImage} style={StyleSheet.absoluteFill} resizeMode="cover">
          <LinearGradient
            colors={['rgba(7,7,15,0.15)', 'rgba(7,7,15,0.5)', COLORS.background]}
            style={StyleSheet.absoluteFill}
            locations={[0, 0.55, 1]}
          />
        </ImageBackground>
      </Animated.View>

      <View style={[styles.content, { paddingTop: topPadding + 20 }]}>
        <View style={styles.spacer} />

        <Animated.View style={animStyle}>
          <View style={styles.genreRow}>
            {movie.genre.slice(0, 2).map((g, i) => (
              <React.Fragment key={g}>
                {i > 0 && <View style={styles.dot} />}
                <Text style={styles.genre}>{g}</Text>
              </React.Fragment>
            ))}
          </View>

          <Text style={styles.title}>{movie.title}</Text>
          <Text style={styles.meta}>{movie.year}  ·  {movie.maturityRating}  ·  {Math.floor(movie.duration / 60)}h {movie.duration % 60}m</Text>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.playButton} onPress={onPlay} activeOpacity={0.85}>
              <Ionicons name="play" size={18} color={COLORS.background} />
              <Text style={styles.playText}>Play</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={onWatchlist} activeOpacity={0.75}>
              <Ionicons
                name={inWatchlist ? 'checkmark' : 'add'}
                size={20}
                color={inWatchlist ? COLORS.success : COLORS.foreground}
              />
              <Text style={[styles.secondaryText, inWatchlist && { color: COLORS.success }]}>
                {inWatchlist ? 'Saved' : 'My List'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.infoButton}
              onPress={() => router.push(`/movie/${movie.id}`)}
              activeOpacity={0.75}
            >
              <Ionicons name="information-circle-outline" size={20} color={COLORS.foreground} />
              <Text style={styles.secondaryText}>Info</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={styles.dotsRow}>
          {FEATURED.map((_, i) => (
            <View
              key={i}
              style={[styles.dotIndicator, i === index && styles.dotIndicatorActive]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SW,
  },
  content: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 20,
    justifyContent: 'flex-end',
    paddingBottom: 24,
  },
  spacer: { flex: 1 },
  genreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  genre: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.muted,
    marginHorizontal: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '800' as const,
    color: COLORS.foreground,
    letterSpacing: -0.5,
    marginBottom: 6,
    lineHeight: 38,
  },
  meta: {
    fontSize: 13,
    color: COLORS.foregroundSecondary,
    marginBottom: 20,
    fontWeight: '500' as const,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.foreground,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: COLORS.radius,
    gap: 8,
  },
  playText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: '700' as const,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: COLORS.radius,
    gap: 6,
  },
  secondaryText: {
    color: COLORS.foreground,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: COLORS.radius,
    gap: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dotIndicator: {
    width: 16,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.muted,
  },
  dotIndicatorActive: {
    width: 28,
    backgroundColor: COLORS.primary,
  },
});
