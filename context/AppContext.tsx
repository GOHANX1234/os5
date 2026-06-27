import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppContextValue {
  watchlist: string[];
  addToWatchlist: (id: string) => void;
  removeFromWatchlist: (id: string) => void;
  isInWatchlist: (id: string) => boolean;
  continueWatching: string[];
  addToContinueWatching: (id: string) => void;
  recentlySearched: string[];
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const WATCHLIST_KEY = '@os5_watchlist';
const CONTINUE_KEY = '@os5_continue';
const RECENT_SEARCHES_KEY = '@os5_recent_searches';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [continueWatching, setContinueWatching] = useState<string[]>([]);
  const [recentlySearched, setRecentlySearched] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.multiGet([WATCHLIST_KEY, CONTINUE_KEY, RECENT_SEARCHES_KEY]).then(pairs => {
      const wl = pairs[0][1];
      const cw = pairs[1][1];
      const rs = pairs[2][1];
      if (wl) setWatchlist(JSON.parse(wl));
      if (cw) setContinueWatching(JSON.parse(cw));
      if (rs) setRecentlySearched(JSON.parse(rs));
    });
  }, []);

  const addToWatchlist = useCallback((id: string) => {
    setWatchlist(prev => {
      if (prev.includes(id)) return prev;
      const next = [id, ...prev];
      AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeFromWatchlist = useCallback((id: string) => {
    setWatchlist(prev => {
      const next = prev.filter(x => x !== id);
      AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isInWatchlist = useCallback((id: string) => watchlist.includes(id), [watchlist]);

  const addToContinueWatching = useCallback((id: string) => {
    setContinueWatching(prev => {
      const filtered = prev.filter(x => x !== id);
      const next = [id, ...filtered].slice(0, 10);
      AsyncStorage.setItem(CONTINUE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const addRecentSearch = useCallback((query: string) => {
    if (!query.trim()) return;
    setRecentlySearched(prev => {
      const filtered = prev.filter(x => x.toLowerCase() !== query.toLowerCase());
      const next = [query, ...filtered].slice(0, 8);
      AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentlySearched([]);
    AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
  }, []);

  return (
    <AppContext.Provider value={{
      watchlist,
      addToWatchlist,
      removeFromWatchlist,
      isInWatchlist,
      continueWatching,
      addToContinueWatching,
      recentlySearched,
      addRecentSearch,
      clearRecentSearches,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
