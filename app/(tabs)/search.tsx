import React, { useState, useMemo } from 'react';
import {
  View, StyleSheet, Text, FlatList, TouchableOpacity, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SearchBar } from '@/components/SearchBar';
import { MovieCard } from '@/components/MovieCard';
import { MOVIES } from '@/data/movies';
import { COLORS } from '@/constants/colors';
import { useApp } from '@/context/AppContext';

const { width: SW } = Dimensions.get('window');
const NUM_COLS = 3;
const CARD_MARGIN = 8;
const CARD_W = (SW - 20 * 2 - CARD_MARGIN * (NUM_COLS - 1)) / NUM_COLS;

const GENRES = ['Action', 'Drama', 'Sci-Fi', 'Fantasy', 'Thriller', 'Mystery', 'Romance', 'Horror', 'Adventure', 'Crime', 'War', 'Spy'];

const GENRE_COLORS: Record<string, readonly [string, string]> = {
  Action: ['#3A0A0A', '#1E0505'],
  Drama: ['#0A1A3A', '#050D1E'],
  'Sci-Fi': ['#0A0A3A', '#05051E'],
  Fantasy: ['#1A0A3A', '#0D051E'],
  Thriller: ['#1A1A0A', '#0D0D05'],
  Mystery: ['#0A1A1A', '#050D0D'],
  Romance: ['#3A0A1A', '#1E050D'],
  Horror: ['#2A0A0A', '#150505'],
  Adventure: ['#0A2A1A', '#05150D'],
  Crime: ['#1A0A0A', '#0D0505'],
  War: ['#1A1408', '#0D0A04'],
  Spy: ['#0A0D1A', '#05060D'],
};

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const { addRecentSearch, recentlySearched, clearRecentSearches } = useApp();

  const results = useMemo(() => {
    if (!query && !selectedGenre) return [];
    return MOVIES.filter(m => {
      const matchesQuery = !query || m.title.toLowerCase().includes(query.toLowerCase()) ||
        m.genre.some(g => g.toLowerCase().includes(query.toLowerCase())) ||
        m.cast.some(c => c.toLowerCase().includes(query.toLowerCase()));
      const matchesGenre = !selectedGenre || m.genre.includes(selectedGenre);
      return matchesQuery && matchesGenre;
    });
  }, [query, selectedGenre]);

  const showResults = query.length > 0 || selectedGenre !== null;

  const handleSearch = (text: string) => {
    setQuery(text);
    if (text.length > 2) addRecentSearch(text);
  };

  const handleGenre = (genre: string) => {
    setSelectedGenre(prev => prev === genre ? null : genre);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>Discover</Text>
        <SearchBar
          value={query}
          onChangeText={handleSearch}
          onClear={() => { setQuery(''); setSelectedGenre(null); }}
        />
      </View>

      {!showResults ? (
        <FlatList
          key="genre-grid"
          data={GENRES}
          numColumns={2}
          keyExtractor={item => item}
          contentContainerStyle={styles.genreGrid}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            recentlySearched.length > 0 ? (
              <View style={styles.recentSection}>
                <View style={styles.recentHeader}>
                  <Text style={styles.sectionTitle}>Recent</Text>
                  <TouchableOpacity onPress={clearRecentSearches}>
                    <Text style={styles.clearText}>Clear</Text>
                  </TouchableOpacity>
                </View>
                {recentlySearched.map(s => (
                  <TouchableOpacity key={s} style={styles.recentItem} onPress={() => handleSearch(s)}>
                    <Ionicons name="time-outline" size={16} color={COLORS.mutedForeground} />
                    <Text style={styles.recentText}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null
          }
          renderItem={({ item }) => {
            const colors = GENRE_COLORS[item] ?? ['#1A1A2E', '#0D0D1A'];
            return (
              <TouchableOpacity
                style={[styles.genreCard, selectedGenre === item && styles.genreCardActive]}
                onPress={() => handleGenre(item)}
                activeOpacity={0.8}
              >
                <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
                <Text style={styles.genreText}>{item}</Text>
                {selectedGenre === item && (
                  <View style={styles.checkIcon}>
                    <Ionicons name="checkmark" size={14} color={COLORS.foreground} />
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      ) : (
        <FlatList
          key="results-grid"
          data={results}
          numColumns={NUM_COLS}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.resultsGrid}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={48} color={COLORS.border} />
              <Text style={styles.emptyText}>No results found</Text>
              <Text style={styles.emptySubText}>Try different keywords or genres</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={{ width: CARD_W, marginRight: CARD_MARGIN, marginBottom: CARD_MARGIN }}>
              <MovieCard movie={item} width={CARD_W} />
            </View>
          )}
          columnWrapperStyle={{ marginBottom: 0 }}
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
    paddingBottom: 16,
    gap: 14,
  },
  heading: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: COLORS.foreground,
    fontFamily: 'Outfit_800ExtraBold',
    letterSpacing: -0.5,
    marginTop: 8,
  },
  genreGrid: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    gap: 12,
  },
  genreCard: {
    flex: 1,
    height: 90,
    borderRadius: COLORS.radius,
    marginHorizontal: 6,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  genreCardActive: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  genreText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: COLORS.foreground,
    textAlign: 'center',
  },
  checkIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultsGrid: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.foreground,
  },
  recentSection: {
    marginBottom: 20,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  clearText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500' as const,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.separator,
  },
  recentText: {
    fontSize: 14,
    color: COLORS.foregroundSecondary,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: COLORS.foreground,
  },
  emptySubText: {
    fontSize: 14,
    color: COLORS.mutedForeground,
  },
});
