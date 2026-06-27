import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const { width: SW } = Dimensions.get('window');
const BAR_MARGIN_H = 20;
const BAR_WIDTH = SW - BAR_MARGIN_H * 2;
const PILL_W = BAR_WIDTH / 4;
const BAR_HEIGHT = 62;

const TABS = [
  { name: 'index',   label: 'Home',   icon: 'home-outline' as IconName,     iconActive: 'home' as IconName },
  { name: 'search',  label: 'Search', icon: 'search-outline' as IconName,   iconActive: 'search' as IconName },
  { name: 'mylist',  label: 'My List',icon: 'bookmark-outline' as IconName, iconActive: 'bookmark' as IconName },
  { name: 'profile', label: 'Profile',icon: 'person-outline' as IconName,   iconActive: 'person' as IconName },
];

function TabItem({
  tab,
  isFocused,
  onPress,
  onLongPress,
}: {
  tab: typeof TABS[0];
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const scale     = useSharedValue(1);
  const progress  = useSharedValue(isFocused ? 1 : 0);

  useEffect(() => {
    progress.value = withSpring(isFocused ? 1 : 0, {
      damping: 20,
      stiffness: 300,
      mass: 0.7,
    });
  }, [isFocused]);

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(0.80, { damping: 12, stiffness: 500 }),
      withSpring(1.06, { damping: 10, stiffness: 400 }),
      withSpring(1.0,  { damping: 18, stiffness: 300 }),
    );
    onPress();
  };

  const wrapStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          scale.value === 1 ? progress.value : scale.value,
          [0, 1],
          [0.94, 1],
        ),
      },
      { scale: scale.value },
    ],
  }));

  const inactiveIconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.5], [1, 0]),
  }));

  const activeIconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.3, 1], [0, 1]),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.85, 1]) }],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0.38, 0.95]),
    transform: [{ translateY: interpolate(progress.value, [0, 1], [2, 0]) }],
  }));

  return (
    <TouchableOpacity
      style={styles.tabTouchable}
      onPress={handlePress}
      onLongPress={onLongPress}
      activeOpacity={1}
    >
      <Animated.View style={[styles.tabContent, wrapStyle]}>
        <View style={styles.iconWrapper}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.iconCenter, inactiveIconStyle]}>
            <Ionicons name={tab.icon} size={23} color="rgba(255,255,255,0.45)" />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, styles.iconCenter, activeIconStyle]}>
            <Ionicons name={tab.iconActive} size={23} color={COLORS.foreground} />
          </Animated.View>
        </View>
        <Animated.Text style={[styles.tabLabel, labelStyle]}>
          {tab.label}
        </Animated.Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

function PulsingLine() {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration: 1100, easing: Easing.inOut(Easing.sine) }),
        withTiming(1.0, { duration: 1100, easing: Easing.inOut(Easing.sine) }),
      ),
      -1,
      false,
    );
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.pillRedLine, style]} />;
}

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets    = useSafeAreaInsets();
  const pillX     = useSharedValue(state.index * PILL_W);

  useEffect(() => {
    pillX.value = withSpring(state.index * PILL_W, {
      damping: 22,
      stiffness: 280,
      mass: 0.85,
      overshootClamping: false,
    });
  }, [state.index]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
  }));

  const bottomPad = Math.max(insets.bottom + 8, 20);

  return (
    <View style={[styles.wrapper, { paddingBottom: bottomPad }]} pointerEvents="box-none">
      <View style={styles.bar}>
        {/* Frosted glass */}
        <BlurView intensity={85} tint="dark" style={StyleSheet.absoluteFill} />

        {/* Dark overlay */}
        <View style={styles.overlay} />

        {/* Glass border */}
        <View style={styles.glassBorder} />

        {/* Subtle top shine */}
        <View style={styles.topShine} />

        {/* Sliding active pill */}
        <Animated.View style={[styles.slidingPill, pillStyle]}>
          <View style={styles.pillBg} />
          <PulsingLine />
          {/* Red glow shadow under line */}
          <View style={styles.pillGlow} />
        </Animated.View>

        {/* Tab row */}
        <View style={styles.tabRow}>
          {state.routes.map((route, i) => {
            const tab = TABS.find(t => t.name === route.name) ?? TABS[0];
            const isFocused = state.index === i;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const onLongPress = () => {
              navigation.emit({ type: 'tabLongPress', target: route.key });
            };

            return (
              <TabItem
                key={route.key}
                tab={tab}
                isFocused={isFocused}
                onPress={onPress}
                onLongPress={onLongPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index"   options={{ title: 'Home' }} />
      <Tabs.Screen name="search"  options={{ title: 'Search' }} />
      <Tabs.Screen name="mylist"  options={{ title: 'My List' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: BAR_MARGIN_H,
    right: BAR_MARGIN_H,
  },
  bar: {
    height: BAR_HEIGHT,
    borderRadius: 28,
    overflow: 'hidden',
    // Drop shadow
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.45,
        shadowRadius: 24,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8, 8, 18, 0.62)',
  },
  glassBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
  },
  topShine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.20)',
  },
  slidingPill: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: PILL_W,
    height: BAR_HEIGHT,
  },
  pillBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  pillRedLine: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 2,
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  pillGlow: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 8,
    backgroundColor: COLORS.primary,
    opacity: 0.18,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  tabRow: {
    flexDirection: 'row',
    height: BAR_HEIGHT,
  },
  tabTouchable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconWrapper: {
    width: 24,
    height: 24,
  },
  iconCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontFamily: 'Outfit_500Medium',
    color: COLORS.foreground,
    letterSpacing: 0.2,
  },
});
