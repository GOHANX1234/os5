import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/constants/colors';

const { width: SW, height: SH } = Dimensions.get('window');
const BAR_WIDTH = SW - 80;

interface Props {
  onDone: () => void;
}

export function AnimatedSplash({ onDone }: Props) {
  const containerOpacity = useSharedValue(1);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.78);
  const taglineOpacity = useSharedValue(0);
  const taglineY = useSharedValue(10);
  const progressWidth = useSharedValue(0);
  const glowScale = useSharedValue(0.6);
  const glowOpacity = useSharedValue(0);
  const redLineWidth = useSharedValue(0);

  useEffect(() => {
    // Glow orb grows in
    glowOpacity.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) });
    glowScale.value = withSpring(1, { damping: 18, stiffness: 100 });

    // Logo scales + fades in
    logoOpacity.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) });
    logoScale.value = withSpring(1, { damping: 22, stiffness: 220 });

    // Red divider line draws in
    redLineWidth.value = withDelay(350, withTiming(60, { duration: 500, easing: Easing.out(Easing.cubic) }));

    // Tagline rises and fades in
    taglineOpacity.value = withDelay(500, withTiming(1, { duration: 600 }));
    taglineY.value = withDelay(500, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));

    // Progress bar fills
    progressWidth.value = withDelay(250, withTiming(BAR_WIDTH, {
      duration: 1500,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    }));

    // Dismiss after animations settle
    const dismiss = setTimeout(() => {
      containerOpacity.value = withTiming(0, {
        duration: 480,
        easing: Easing.in(Easing.quad),
      }, (done) => {
        if (done) runOnJS(onDone)();
      });
    }, 2000);

    return () => clearTimeout(dismiss);
  }, []);

  const containerStyle = useAnimatedStyle(() => ({ opacity: containerOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
  }));
  const progressStyle = useAnimatedStyle(() => ({ width: progressWidth.value }));
  const redLineStyle = useAnimatedStyle(() => ({ width: redLineWidth.value }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.container, containerStyle]}>

      {/* Background gradient */}
      <LinearGradient
        colors={['#0D0A18', '#07070F', '#07070F', '#0A0710']}
        locations={[0, 0.3, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Glow orb behind logo */}
      <Animated.View style={[styles.glowWrapper, glowStyle]}>
        <View style={[styles.glowOrb, styles.glowOuter]} />
        <View style={[styles.glowOrb, styles.glowMid]} />
        <View style={[styles.glowOrb, styles.glowInner]} />
      </Animated.View>

      {/* Logo section */}
      <Animated.View style={[styles.logoSection, logoStyle]}>
        <Text style={styles.logoText}>OS5</Text>

        {/* Red accent divider */}
        <Animated.View style={[styles.redLine, redLineStyle]} />

        {/* Tagline */}
        <Animated.Text style={[styles.tagline, taglineStyle]}>
          STREAM EVERYTHING
        </Animated.Text>
      </Animated.View>

      {/* Bottom progress bar */}
      <View style={styles.progressArea}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, progressStyle]}>
            <LinearGradient
              colors={[COLORS.primary, '#FF6B35']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
      </View>

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  glowWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOrb: {
    position: 'absolute',
    borderRadius: 9999,
  },
  glowOuter: {
    width: 420,
    height: 420,
    backgroundColor: COLORS.primary,
    opacity: 0.04,
  },
  glowMid: {
    width: 260,
    height: 260,
    backgroundColor: COLORS.primary,
    opacity: 0.06,
  },
  glowInner: {
    width: 140,
    height: 140,
    backgroundColor: COLORS.primary,
    opacity: 0.10,
  },
  logoSection: {
    alignItems: 'center',
    gap: 16,
  },
  logoText: {
    fontSize: 76,
    fontFamily: 'Outfit_800ExtraBold',
    color: COLORS.foreground,
    letterSpacing: 8,
    includeFontPadding: false,
  },
  redLine: {
    height: 2.5,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    overflow: 'hidden',
  },
  tagline: {
    fontSize: 11,
    fontFamily: 'Outfit_500Medium',
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 5,
    textTransform: 'uppercase',
  },
  progressArea: {
    position: 'absolute',
    bottom: 56,
    left: 40,
    right: 40,
  },
  progressTrack: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 1,
    overflow: 'hidden',
  },
});
