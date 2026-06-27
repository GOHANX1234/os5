# OS5 - Premium Movie Streaming App

## Overview
OS5 is a Netflix-style movie streaming app built with React Native + Expo SDK 56. It features a cinematic dark theme, liquid glass UI elements, smooth animations, transparent system bars, and a premium mobile-native design.

## Architecture
- **Framework**: React Native + Expo SDK 56
- **Navigation**: Expo Router (file-based routing)
- **Animations**: React Native Reanimated
- **State**: React Context + AsyncStorage
- **Server state**: TanStack React Query
- **Fonts**: Outfit (Google Fonts)
- **Icons**: @expo/vector-icons (Ionicons)

## Screens
- `app/(tabs)/index.tsx` — Home with hero banner and category rows
- `app/(tabs)/search.tsx` — Search with genre filtering
- `app/(tabs)/mylist.tsx` — Saved watchlist
- `app/(tabs)/profile.tsx` — User profile and settings
- `app/movie/[id].tsx` — Movie detail (modal)

## Design System
- **Theme**: Dark only (`constants/colors.ts`)
- **Primary accent**: Cinematic red `#E8173A`
- **Background**: Near-black `#07070F`
- **Glass**: `rgba(255,255,255,0.06)` with blur
- **Font**: Outfit (400/500/600/700/800)

## Running
Scan the QR code in Replit's URL bar with Expo Go to preview on device.

## User Preferences
- Premium dark UI with cinematic feel
- iOS-level smooth animations throughout
- Transparent status bar and navigation bar
- Liquid glass design elements
