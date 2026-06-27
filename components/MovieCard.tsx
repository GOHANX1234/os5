import React from 'react';
import { StyleSheet, TouchableOpacity, View, Text, ImageBackground, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Movie, POSTER_IMAGES } from '@/data/movies';
import { COLORS } from '@/constants/colors';

const CARD_WIDTH = 120;
const CARD_HEIGHT = 178;

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface MovieCardProps {
  movie: Movie;
  width?: number;
}

export function MovieCard({ movie, width = CARD_WIDTH }: MovieCardProps) {
  const height = width * (CARD_HEIGHT / CARD_WIDTH);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = () => {
    scale.value = withSpring(0.94, { damping: 20, stiffness: 300 });
  };

  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 20, stiffness: 300 });
  };

  const onPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/movie/${movie.id}`);
  };

  const posterImage = POSTER_IMAGES[movie.posterIndex % POSTER_IMAGES.length];

  return (
    <AnimatedTouchable
      style={[styles.container, animStyle, { width, height }]}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
      activeOpacity={1}
    >
      <ImageBackground
        source={posterImage}
        style={styles.image}
        imageStyle={styles.imageStyle}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['transparent', 'rgba(7,7,15,0.75)', 'rgba(7,7,15,0.95)']}
          style={styles.gradient}
          locations={[0.4, 0.75, 1]}
        />
        <View style={styles.overlay}>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>{movie.rating.toFixed(1)}</Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>{movie.title}</Text>
          <Text style={styles.genre} numberOfLines={1}>{movie.genre[0]}</Text>
        </View>
      </ImageBackground>
      {movie.isNew && (
        <View style={styles.newBadge}>
          <Text style={styles.newBadgeText}>NEW</Text>
        </View>
      )}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: COLORS.radius,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: COLORS.backgroundSecondary,
  },
  image: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  imageStyle: {
    borderRadius: COLORS.radius,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    padding: 10,
  },
  ratingBadge: {
    backgroundColor: COLORS.primaryDim,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  ratingText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700' as const,
  },
  title: {
    color: COLORS.foreground,
    fontSize: 12,
    fontWeight: '600' as const,
    lineHeight: 16,
    marginBottom: 2,
  },
  genre: {
    color: COLORS.mutedForeground,
    fontSize: 10,
    fontWeight: '500' as const,
  },
  newBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  newBadgeText: {
    color: COLORS.foreground,
    fontSize: 9,
    fontWeight: '800' as const,
    letterSpacing: 0.5,
  },
});
