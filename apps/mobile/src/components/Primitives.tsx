// Core Foresty UI primitives honoring DESIGN.md tokens, 44pt minimum touch targets, and Light/Dark modes.
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { BRAND, FONTS, MIN_TOUCH, RADII, type SemanticPalette } from '../theme/tokens';

export function triggerHaptic(type: 'light' | 'success' | 'error' = 'light') {
  if (Platform.OS === 'web') return;
  if (type === 'success') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else if (type === 'error') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  else void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

export function PillButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  style,
  palette,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'amber' | 'danger' | 'ghost';
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  palette: SemanticPalette;
}) {
  const bg =
    disabled
      ? palette.borderSubtle
      : variant === 'primary'
        ? BRAND.primary
        : variant === 'amber'
          ? BRAND.amber
          : variant === 'secondary' || variant === 'danger'
            ? palette.bgElevated
            : 'transparent';

  const borderColor =
    variant === 'secondary'
      ? palette.borderSubtle
      : variant === 'danger'
        ? BRAND.danger
        : 'transparent';

  const textColor =
    disabled
      ? palette.textInactive
      : variant === 'primary' || variant === 'amber'
        ? '#FFFFFF'
        : variant === 'danger'
          ? BRAND.danger
          : palette.textPrimary;

  return (
    <Pressable
      onPress={() => {
        if (disabled) return;
        triggerHaptic('light');
        onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.pillBtn,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'secondary' || variant === 'danger' ? 1.5 : 0,
          opacity: pressed ? 0.86 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={textColor} style={{ marginRight: 8 }} />}
      <Text style={[styles.pillBtnText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  palette,
  compact = false,
}: {
  options: { value: T; label: string; icon?: keyof typeof Ionicons.glyphMap }[];
  value: T;
  onChange: (next: T) => void;
  palette: SemanticPalette;
  compact?: boolean;
}) {
  return (
    <View
      style={[
        styles.segmentTrack,
        { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle },
        compact && styles.segmentTrackCompact,
      ]}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              triggerHaptic('light');
              onChange(opt.value);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[
              styles.segmentItem,
              compact && styles.segmentItemCompact,
              active && { backgroundColor: BRAND.primary },
            ]}
          >
            {opt.icon && (
              <Ionicons
                name={opt.icon}
                size={14}
                color={active ? '#FFFFFF' : palette.textSecondary}
                style={{ marginRight: 5 }}
              />
            )}
            <Text
              style={[
                styles.segmentText,
                { color: active ? '#FFFFFF' : palette.textSecondary },
                compact && { fontSize: 12 },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Card({
  children,
  palette,
  style,
}: {
  children: React.ReactNode;
  palette: SemanticPalette;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.bgElevated,
          borderColor: palette.borderSubtle,
          shadowColor: palette.shadow,
          shadowOpacity: palette.shadowOpacity,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function ScreenHeader({
  title,
  onBack,
  rightAction,
  palette,
}: {
  title?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  palette: SemanticPalette;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.iconBtn}
          >
            <Ionicons name="arrow-back" size={22} color={palette.textPrimary} />
          </Pressable>
        ) : null}
      </View>
      <Text style={[styles.headerTitle, { color: palette.textPrimary }]} numberOfLines={1}>
        {title ?? ''}
      </Text>
      <View style={[styles.headerSide, { alignItems: 'flex-end' }]}>{rightAction}</View>
    </View>
  );
}

export function InfoModal({
  visible,
  onClose,
  title,
  body,
  icon = 'leaf',
  iconBg = BRAND.primary,
  primaryLabel = 'OKAY',
  onPrimary,
  secondaryLabel,
  onSecondary,
  palette,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  body: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconBg?: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  palette: SemanticPalette;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.modalSheet, { backgroundColor: palette.bgElevated, borderColor: palette.borderSubtle }]}>
          <View style={[styles.modalBadge, { backgroundColor: iconBg }]}>
            <Ionicons name={icon} size={24} color="#FFFFFF" />
          </View>
          <Text style={[styles.modalTitle, { color: palette.textPrimary }]}>{title}</Text>
          <Text style={[styles.modalBody, { color: palette.textSecondary }]}>{body}</Text>
          <View style={styles.modalActions}>
            <PillButton
              label={primaryLabel}
              onPress={onPrimary ?? onClose}
              palette={palette}
              style={{ width: '100%' }}
            />
            {secondaryLabel && (
              <PillButton
                label={secondaryLabel}
                variant="secondary"
                onPress={onSecondary ?? onClose}
                palette={palette}
                style={{ width: '100%', marginTop: 8 }}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** Rich custom SVG landscape card illustration per PH reforestation site (100% offline-safe). */
export function SiteArtworkBanner({ slug, width = 104, height = 96 }: { slug: string; width?: number | `${number}%`; height?: number }) {
  const isCoastal = slug === 'palawan' || slug === 'leyte';
  const isUrban = slug === 'taguig-city';
  const sky = isCoastal ? '#BCE7FA' : isUrban ? '#DDF5D8' : '#E8F7E6';
  const hillBack = isCoastal ? '#1A927A' : '#136F2D';
  const hillFront = isCoastal ? '#0B6B54' : '#0A3D1C';

  return (
    <View style={[styles.siteArtWrap, { width, height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 180 120" preserveAspectRatio="xMidYMid slice">
        <Rect x="0" y="0" width="180" height="120" fill={sky} />
        <Circle cx="146" cy="26" r="14" fill="#FDE08D" />
        {/* Back ridge */}
        <Path d="M 0 78 Q 48 34, 96 66 T 180 56 L 180 120 L 0 120 Z" fill={hillBack} />
        {isCoastal ? (
          <>
            <Rect x="0" y="88" width="180" height="32" fill="#2A9DF4" />
            <Path d="M 22 92 Q 36 66, 52 92 M 66 94 Q 80 70, 96 94 M 118 92 Q 134 64, 152 92" stroke="#0A3D1C" strokeWidth="4" fill="none" />
            <Circle cx="36" cy="68" r="14" fill="#68D33A" />
            <Circle cx="80" cy="72" r="13" fill="#17A00D" />
            <Circle cx="134" cy="66" r="15" fill="#68D33A" />
          </>
        ) : (
          <>
            <Path d="M 0 92 Q 60 58, 122 86 T 180 76 L 180 120 L 0 120 Z" fill={hillFront} />
            <Circle cx="34" cy="74" r="14" fill="#68D33A" />
            <Circle cx="72" cy="80" r="16" fill="#17A00D" />
            <Circle cx="122" cy="72" r="15" fill="#68D33A" />
            <Circle cx="154" cy="82" r="12" fill="#17A00D" />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  pillBtn: {
    minHeight: 50,
    borderRadius: RADII.pill,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    letterSpacing: 0.4,
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
  },
  segmentTrackCompact: {
    padding: 2,
  },
  segmentItem: {
    flex: 1,
    minHeight: 38,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  segmentItemCompact: {
    minHeight: 32,
    paddingHorizontal: 10,
  },
  segmentText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
  },
  card: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 52,
  },
  headerSide: {
    width: 64,
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTS.bold,
    fontSize: 17,
  },
  iconBtn: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.pill,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 24, 15, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 360,
    borderRadius: RADII.hero,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  modalBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalBody: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalActions: {
    width: '100%',
  },
  siteArtWrap: {
    borderRadius: 12,
    overflow: 'hidden',
  },
});
