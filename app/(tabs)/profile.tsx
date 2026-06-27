import React from 'react';
import {
  View, StyleSheet, Text, TouchableOpacity, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface SettingItem {
  icon: IconName;
  label: string;
  value?: string;
  destructive?: boolean;
}

const SETTINGS: SettingItem[][] = [
  [
    { icon: 'notifications-outline', label: 'Notifications' },
    { icon: 'download-outline', label: 'Downloads', value: 'Auto' },
    { icon: 'language-outline', label: 'Language', value: 'English' },
    { icon: 'videocam-outline', label: 'Playback Quality', value: 'Auto' },
  ],
  [
    { icon: 'shield-checkmark-outline', label: 'Privacy & Security' },
    { icon: 'card-outline', label: 'Subscription & Billing' },
    { icon: 'person-add-outline', label: 'Manage Profiles' },
  ],
  [
    { icon: 'help-circle-outline', label: 'Help & Support' },
    { icon: 'information-circle-outline', label: 'About OS5' },
    { icon: 'log-out-outline', label: 'Sign Out', destructive: true },
  ],
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { watchlist } = useApp();

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Profile</Text>

      {/* Avatar & Info */}
      <View style={styles.profileCard}>
        <LinearGradient
          colors={[COLORS.primaryDim, COLORS.glass]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.avatarRing}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.accent]}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.avatarLetter}>U</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>User</Text>
          <View style={styles.premiumBadge}>
            <Ionicons name="star" size={11} color={COLORS.warning} />
            <Text style={styles.premiumText}>OS5 Premium</Text>
          </View>
          <Text style={styles.profileEmail}>user@example.com</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatCard label="Saved" value={String(watchlist.length)} icon="bookmark" />
        <StatCard label="Hours" value="0" icon="time" />
        <StatCard label="This Week" value="0" icon="calendar" />
      </View>

      {/* Settings */}
      {SETTINGS.map((group, gi) => (
        <View key={gi} style={styles.settingsGroup}>
          {group.map((item, ii) => (
            <TouchableOpacity key={item.label} style={styles.settingRow} activeOpacity={0.7}>
              <View style={[styles.settingIcon, item.destructive && styles.settingIconDestructive]}>
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={item.destructive ? COLORS.error : COLORS.foregroundSecondary}
                />
              </View>
              <Text style={[styles.settingLabel, item.destructive && styles.settingLabelDestructive]}>
                {item.label}
              </Text>
              {item.value ? (
                <Text style={styles.settingValue}>{item.value}</Text>
              ) : null}
              {!item.destructive && (
                <Ionicons name="chevron-forward" size={16} color={COLORS.border} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      ))}

      <Text style={styles.version}>OS5 · Version 1.0.0</Text>
    </ScrollView>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: IconName }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={20} color={COLORS.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: COLORS.foreground,
    fontFamily: 'Outfit_800ExtraBold',
    letterSpacing: -0.5,
    marginBottom: 20,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: COLORS.radiusLg,
    padding: 20,
    gap: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: COLORS.foreground,
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.foreground,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,159,10,0.15)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,159,10,0.3)',
  },
  premiumText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: COLORS.warning,
  },
  profileEmail: {
    fontSize: 13,
    color: COLORS.mutedForeground,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: COLORS.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: COLORS.foreground,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.mutedForeground,
    fontWeight: '500' as const,
  },
  settingsGroup: {
    backgroundColor: COLORS.surface,
    borderRadius: COLORS.radiusLg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.separator,
    gap: 14,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingIconDestructive: {
    backgroundColor: 'rgba(255,69,58,0.15)',
  },
  settingLabel: {
    flex: 1,
    fontSize: 15,
    color: COLORS.foreground,
    fontWeight: '500' as const,
  },
  settingLabelDestructive: {
    color: COLORS.error,
  },
  settingValue: {
    fontSize: 13,
    color: COLORS.mutedForeground,
    marginRight: 4,
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.border,
    marginTop: 8,
  },
});
