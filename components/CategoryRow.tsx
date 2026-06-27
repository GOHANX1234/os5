import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Movie } from '@/data/movies';
import { MovieCard } from './MovieCard';
import { COLORS } from '@/constants/colors';

interface CategoryRowProps {
  title: string;
  movies: Movie[];
  cardWidth?: number;
}

export function CategoryRow({ title, movies, cardWidth = 130 }: CategoryRowProps) {
  if (movies.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        data={movies}
        horizontal
        keyExtractor={item => item.id}
        renderItem={({ item }) => <MovieCard movie={item} width={cardWidth} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        scrollEnabled={movies.length > 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
  },
  title: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.foreground,
    marginBottom: 14,
    paddingHorizontal: 20,
    letterSpacing: -0.3,
  },
  list: {
    paddingLeft: 20,
    paddingRight: 8,
  },
});
