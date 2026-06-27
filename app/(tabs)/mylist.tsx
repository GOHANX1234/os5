import React from 'react';
import {
  View, StyleSheet, Text, FlatList, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MovieCard } from '@/components/MovieCard';
import { useApp } from '@/context/AppContext';
import { getMovieById } from '@/data/movies';
import { COLORS } from '@/constants/colors';

const { width: SW } = Dimensions.get('window');
const NUM_COLS = 3;
const CARD_MARGIN = 10;
const CARD_W = (SW - 20 * 2 - CARD_MARGIN * (NUM_COLS - 1)) / NUM_COLS;

export default function MyListScreen() {
  const insets = useSafeAreaInsets();
  const { watchlist } = useApp();

  const movies = watchlist.map(id => getMovieById(id)).filter(Boolean) as ReturnType<typeof getMovieById>[];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>My List</Text>
        {movies.length > 0 && (
          <Text style={styles.count}>{movies.length} {movies.length === 1 ? 'title' : 'titles'}</Text>
        )}
      </View>

      {movies.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrapper}>
            <Ionicons name="bookmark-outline" size={48} color={COLORS.mutedForeground} />
          </View>
          <Text style={styles.emptyTitle}>Your list is empty</Text>
          <Text style={styles.emptySubtitle}>Save movies and shows to watch later. Tap the bookmark icon on any title to add it here.</Text>
        </View>
      ) : (
        <FlatList
          data={movies}
          numColumns={NUM_COLS}
          keyExtractor={item => item!.id}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <View style={[
              { width: CARD_W, marginBottom: 14 },
              (index % NUM_COLS) !== NUM_COLS - 1 && { marginRight: CARD_MARGIN },
            ]}>
              <MovieCard movie={item!} width={CARD_W} />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    marginTop: 8,
  },
  heading: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: COLORS.foreground,
    fontFamily: 'Outfit_800ExtraBold',
    letterSpacing: -0.5,
  },
  count: {
    fontSize: 14,
    color: COLORS.mutedForeground,
    marginTop: 4,
    fontWeight: '500' as const,
  },
  grid: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 16,
  },
  emptyIconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.foreground,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.mutedForeground,
    textAlign: 'center',
    lineHeight: 22,
  },
});
