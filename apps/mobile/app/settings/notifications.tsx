// Notification Settings — Master toggle, Daily Time Picker, Monday–Sunday toggles (matching Dashboard Screen.png).
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PillButton, ScreenHeader, SegmentedToggle, triggerHaptic } from '../../src/components/Primitives';
import { useForestyStore, type NotificationPrefs } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

const DAY_ROWS: { key: keyof NotificationPrefs['days']; label: string }[] = [
  { key: 'Mon', label: 'Monday' },
  { key: 'Tue', label: 'Tuesday' },
  { key: 'Wed', label: 'Wednesday' },
  { key: 'Thu', label: 'Thursday' },
  { key: 'Fri', label: 'Friday' },
  { key: 'Sat', label: 'Saturday' },
  { key: 'Sun', label: 'Sunday' },
];

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const prefs = useForestyStore((s) => s.notifications);
  const updateNotifications = useForestyStore((s) => s.updateNotifications);
  const toggleNotificationDay = useForestyStore((s) => s.toggleNotificationDay);
  const palette = getPalette(theme);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const pad = (n: number) => String(n).padStart(2, '0');
  const timeDisplay = `${pad(prefs.hour)}:${pad(prefs.minute)} ${prefs.period}`;

  const stepHour = (d: number) => {
    const next = ((prefs.hour - 1 + d + 12) % 12) + 1;
    updateNotifications({ hour: next });
  };

  const stepMinute = (d: number) => {
    const next = (prefs.minute + d + 60) % 60;
    updateNotifications({ minute: next });
  };

  const handleScheduleReminders = async () => {
    triggerHaptic('success');
    if (Platform.OS === 'web') {
      setStatusMsg(prefs.enabled ? `Saved daily reminder for ${timeDisplay} (active on iOS & Android builds).` : 'Planting reminders paused.');
      return;
    }
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!prefs.enabled) {
        setStatusMsg('Planting reminders paused.');
        return;
      }
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        setStatusMsg('Enable notifications in device settings to receive streak reminders.');
        return;
      }
      const hour24 = (prefs.hour % 12) + (prefs.period === 'PM' ? 12 : 0);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Time to grow your forest!',
          body: 'Play a 2-minute Foresty quiz today to keep your Green Streak alive.',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: hour24,
          minute: prefs.minute,
        },
      });
      setStatusMsg(`Daily reminder scheduled for ${timeDisplay}.`);
    } catch {
      setStatusMsg(`Preferences saved for ${timeDisplay}.`);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader title="Notification" onBack={() => router.back()} palette={palette} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.band, { backgroundColor: palette.mintTint }]}>
          <Text style={[styles.bandText, { color: theme === 'dark' ? BRAND.green300 : BRAND.green900 }]}>Planting Reminders</Text>
        </View>

        <View style={{ paddingHorizontal: 18 }}>
          <SegmentedToggle
            value={prefs.enabled ? 'on' : 'off'}
            onChange={(v) => updateNotifications({ enabled: v === 'on' })}
            palette={palette}
            options={[
              { value: 'on', label: 'ON' },
              { value: 'off', label: 'OFF' },
            ]}
          />
        </View>

        <View style={[styles.band, { backgroundColor: palette.mintTint }]}>
          <Text style={[styles.bandText, { color: theme === 'dark' ? BRAND.green300 : BRAND.green900 }]}>Daily Time Reminder</Text>
        </View>

        {/* Tactile Green Time Picker matching Dashboard Screen.png */}
        <View style={styles.pickerRow}>
          <View style={styles.wheelCol}>
            <Pressable onPress={() => stepHour(1)} style={styles.arrowBtn} accessibilityLabel="Increase hour">
              <Ionicons name="chevron-up" size={20} color={palette.textSecondary} />
            </Pressable>
            <View style={styles.timePill}>
              <Text style={styles.timePillText}>{pad(prefs.hour)}</Text>
            </View>
            <Pressable onPress={() => stepHour(-1)} style={styles.arrowBtn} accessibilityLabel="Decrease hour">
              <Ionicons name="chevron-down" size={20} color={palette.textSecondary} />
            </Pressable>
          </View>

          <Text style={[styles.colon, { color: palette.textPrimary }]}>:</Text>

          <View style={styles.wheelCol}>
            <Pressable onPress={() => stepMinute(5)} style={styles.arrowBtn} accessibilityLabel="Increase minute">
              <Ionicons name="chevron-up" size={20} color={palette.textSecondary} />
            </Pressable>
            <View style={styles.timePill}>
              <Text style={styles.timePillText}>{pad(prefs.minute)}</Text>
            </View>
            <Pressable onPress={() => stepMinute(-5)} style={styles.arrowBtn} accessibilityLabel="Decrease minute">
              <Ionicons name="chevron-down" size={20} color={palette.textSecondary} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => updateNotifications({ period: prefs.period === 'AM' ? 'PM' : 'AM' })}
            style={[styles.timePill, { marginLeft: 8 }]}
            accessibilityRole="button"
            accessibilityLabel="Toggle AM or PM"
          >
            <Text style={styles.timePillText}>{prefs.period}</Text>
          </Pressable>
        </View>

        {/* Individual Monday-Sunday toggles */}
        <View style={[styles.daysList, { opacity: prefs.enabled ? 1 : 0.45 }]}>
          {DAY_ROWS.map((d) => (
            <View key={d.key} style={[styles.dayRow, { borderBottomColor: palette.borderSubtle }]}>
              <Text style={[styles.dayLabel, { color: palette.textPrimary }]}>{d.label}</Text>
              <View style={styles.dayRight}>
                <Text style={[styles.dayTime, { color: palette.textSecondary }]}>{timeDisplay}</Text>
                <Switch
                  value={prefs.enabled && prefs.days[d.key]}
                  disabled={!prefs.enabled}
                  onValueChange={() => toggleNotificationDay(d.key)}
                  trackColor={{ false: palette.borderSubtle, true: BRAND.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          ))}
        </View>

        <View style={{ paddingHorizontal: 18, marginTop: 12, gap: 10 }}>
          <PillButton label="SAVE REMINDERS" onPress={handleScheduleReminders} palette={palette} />
          {statusMsg && <Text style={[styles.statusMsg, { color: BRAND.primary }]}>{statusMsg}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32, gap: 14 },
  band: { paddingHorizontal: 18, paddingVertical: 8 },
  bandText: { fontFamily: FONTS.bold, fontSize: 13 },
  pickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  wheelCol: { alignItems: 'center', gap: 4 },
  arrowBtn: { padding: 8 },
  timePill: {
    backgroundColor: BRAND.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    minWidth: 64,
    alignItems: 'center',
  },
  timePillText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 18, fontVariant: ['tabular-nums'] },
  colon: { fontFamily: FONTS.bold, fontSize: 22 },
  daysList: { paddingHorizontal: 18 },
  dayRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  dayLabel: { fontFamily: FONTS.medium, fontSize: 15 },
  dayRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dayTime: { fontFamily: FONTS.medium, fontSize: 12, fontVariant: ['tabular-nums'] },
  statusMsg: { fontFamily: FONTS.semibold, fontSize: 12, textAlign: 'center' },
});
