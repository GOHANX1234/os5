import React, { useEffect } from 'react';
import {
  View, StyleSheet, Text, TouchableOpacity, ScrollView,
  ImageBackground, Dimensions, Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, interpolate, useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { getMovieById, POSTER_IMAGES, formatDuration } from '@/data/movies';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

const { width: SW, height: SH } = Dimensions.get('window');
const POSTER_H = SH * 0.55;

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist, addToContinueWatching } = useApp();

  const movie = getMovieById(id ?? '');
  const scrollY = useSharedValue(0);

  const inWatchlist = movie ? isInWatchlist(movie.id) : false;

  const scrollHandler = useAnimatedScrollHandler(e => {
    scrollY.value = e.contentOffset.y;
  });

  const posterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, POSTER_H * 0.5], [1, 0.4], 'clamp'),
    transform: [{ scale: interpolate(scrollY.value, [-100, 0], [1.15, 1], 'clamp') }],
  }));

  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [POSTER_H * 0.3, POSTER_H * 0.55], [0, 1], 'clamp'),
  }));

  if (!movie) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Movie not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: COLORS.primary }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const posterImage = POSTER_IMAGES[movie.posterIndex % POSTER_IMAGES.length];

  const handlePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToContinueWatching(movie.id);
  };

  const handleWatchlist = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (inWatchlist) removeFromWatchlist(movie.id);
    else addToWatchlist(movie.id);
  };

  return (
    <View style={styles.root}>
      {/* Poster (parallax bg) */}
      <Animated.View style={[styles.posterContainer, posterStyle]}>
        <ImageBackground source={posterImage} style={styles.poster} resizeMode="cover">
          <LinearGradient
            colors={['transparent', 'rgba(7,7,15,0.6)', COLORS.background]}
            style={StyleSheet.absoluteFill}
            locations={[0.3, 0.7, 1]}
          />
        </ImageBackground>
      </Animated.View>

      {/* Scrollable content */}
      <AnimatedScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {/* Spacer to show poster */}
        <View style={{ height: POSTER_H * 0.75 }} />

        {/* Info card */}
        <View style={styles.infoCard}>
          <View style={styles.genreRow}>
            {movie.genre.map((g, i) => (
              <React.Fragment key={g}>
                {i > 0 && <Text style={styles.genreSep}>·</Text>}
                <Text style={styles.genreTag}>{g}</Text>
              </React.Fragment>
            ))}
          </View>

          <Text style={styles.title}>{movie.title}</Text>

          <View style={styles.metaRow}>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={13} color={COLORS.warning} />
              <Text style={styles.ratingText}>{movie.rating.toFixed(1)}</Text>
            </View>
            <Text style={styles.metaText}>{movie.year}</Text>
            <View style={styles.maturityBadge}>
              <Text style={styles.maturityText}>{movie.maturityRating}</Text>
            </View>
            <Text style={styles.metaText}>{formatDuration(movie.duration)}</Text>
          </View>

          <Text style={styles.description}>{movie.description}</Text>

          {/* Buttons */}
          <TouchableOpacity style={styles.playButton} onPress={handlePlay} activeOpacity={0.85}>
            <Ionicons name="play" size={20} color={COLORS.background} />
            <Text style={styles.playText}>Play Now</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.trailerButton} activeOpacity={0.75}>
            <Ionicons name="play-circle-outline" size={20} color={COLORS.foreground} />
            <Text style={styles.trailerText}>Watch Trailer</Text>
          </TouchableOpacity>

          {/* Action row */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleWatchlist}>
              <Ionicons
                name={inWatchlist ? 'checkmark-circle' : 'add-circle-outline'}
                size={26}
                color={inWatchlist ? COLORS.success : COLORS.foreground}
              />
              <Text style={[styles.actionLabel, inWatchlist && { color: COLORS.success }]}>
                {inWatchlist ? 'Saved' : 'My List'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn}>
              <Ionicons name="thumbs-up-outline" size={26} color={COLORS.foreground} />
              <Text style={styles.actionLabel}>Rate</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn}>
              <Ionicons name="share-outline" size={26} color={COLORS.foreground} />
              <Text style={styles.actionLabel}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn}>
              <Ionicons name="download-outline" size={26} color={COLORS.foreground} />
              <Text style={styles.actionLabel}>Download</Text>
            </TouchableOpacity>
          </View>

          {/* Details */}
          <View style={styles.detailsCard}>
            <DetailRow label="Director" value={movie.director} />
            <DetailRow label="Cast" value={movie.cast.join(', ')} />
            <DetailRow label="Genre" value={movie.genre.join(', ')} />
            <DetailRow label="Year" value={String(movie.year)} last />
          </View>
        </View>
      </AnimatedScrollView>

      {/* Fixed header */}
      <View style={[styles.header, { paddingTop: insets.top }]} pointerEvents="box-none">
        <Animated.View style={[StyleSheet.absoluteFill, headerStyle, { overflow: 'hidden' }]}>
          <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.headerBorder} />
        </Animated.View>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <View style={styles.closeBtnBg}>
              <Ionicons name="chevron-down" size={22} color={COLORS.foreground} />
            </View>
          </TouchableOpacity>
          <Animated.Text style={[styles.headerTitle, headerStyle]}>{movie.title}</Animated.Text>
          <View style={{ width: 40 }} />
        </View>
      </View>
    </View>
  );
}

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.detailRow, !last && styles.detailRowBorder]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  posterContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: POSTER_H,
  },
  poster: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  infoCard: {
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: COLORS.radiusXl,
    borderTopRightRadius: COLORS.radiusXl,
    marginTop: -COLORS.radiusXl,
  },
  genreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
    gap: 4,
  },
  genreTag: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: COLORS.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  genreSep: {
    color: COLORS.muted,
    marginHorizontal: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: '800' as const,
    color: COLORS.foreground,
    letterSpacing: -0.5,
    marginBottom: 12,
    fontFamily: 'Outfit_800ExtraBold',
    lineHeight: 34,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: COLORS.warning,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.foregroundSecondary,
    fontWeight: '500' as const,
  },
  maturityBadge: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  maturityText: {
    fontSize: 11,
    color: COLORS.mutedForeground,
    fontWeight: '600' as const,
  },
  description: {
    fontSize: 14,
    color: COLORS.foregroundSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.foreground,
    borderRadius: COLORS.radius,
    paddingVertical: 15,
    gap: 10,
    marginBottom: 12,
  },
  playText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.background,
  },
  trailerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: COLORS.radius,
    paddingVertical: 15,
    gap: 10,
    marginBottom: 24,
  },
  trailerText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: COLORS.foreground,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 28,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.separator,
  },
  actionBtn: {
    alignItems: 'center',
    gap: 6,
  },
  actionLabel: {
    fontSize: 11,
    color: COLORS.foregroundSecondary,
    fontWeight: '500' as const,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: COLORS.radiusLg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  detailRow: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  detailRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.separator,
  },
  detailLabel: {
    fontSize: 11,
    color: COLORS.mutedForeground,
    fontWeight: '600' as const,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.foreground,
    fontWeight: '500' as const,
    lineHeight: 20,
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  closeBtn: {
    width: 40,
  },
  closeBtnBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.foreground,
  },
  notFound: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  notFoundText: {
    fontSize: 18,
    color: COLORS.foreground,
  },
});
