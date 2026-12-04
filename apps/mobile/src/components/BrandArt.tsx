// Custom Foresty vector artwork & Reanimated storytelling visuals.
// shortcut: SVG + Reanimated instead of Skia/Lottie so iOS, Android, Expo Go, and Web work at 60fps with zero native C++ prebuild overhead; upgrade only if raster shaders or 1000+ particle effects are needed.
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { BRAND, FONTS } from '../theme/tokens';

export function ForestyLogo({
  size = 56,
  showWordmark = true,
  layout = 'stacked',
  dark = false,
}: {
  size?: number;
  showWordmark?: boolean;
  layout?: 'stacked' | 'horizontal';
  dark?: boolean;
}) {
  const trunkColor = dark ? '#E8F7E6' : BRAND.ink;
  const wordColor = dark ? '#68D33A' : BRAND.primary;
  return (
    <View style={layout === 'horizontal' ? styles.logoRow : styles.logoStack}>
      <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel="Foresty canopy emblem">
        <Defs>
          <ClipPath id="canopyClip">
            <Circle cx="50" cy="43" r="33" />
          </ClipPath>
        </Defs>
        {/* 4-shade layered canopy matching Branding.png */}
        <G clipPath="url(#canopyClip)">
          <Rect x="14" y="8" width="72" height="18" fill="#B6F08A" />
          <Rect x="14" y="26" width="72" height="17" fill="#68D33A" />
          <Rect x="14" y="43" width="72" height="17" fill="#17A00D" />
          <Rect x="14" y="60" width="72" height="20" fill="#0B6B28" />
        </G>
        {/* Geometric Y-trunk & grounded root line */}
        <Line x1="50" y1="38" x2="50" y2="88" stroke={trunkColor} strokeWidth="6" strokeLinecap="round" />
        <Line x1="50" y1="59" x2="36" y2="46" stroke={trunkColor} strokeWidth="5.5" strokeLinecap="round" />
        <Line x1="50" y1="54" x2="64" y2="42" stroke={trunkColor} strokeWidth="5.5" strokeLinecap="round" />
        <Line x1="20" y1="88" x2="80" y2="88" stroke={trunkColor} strokeWidth="5.5" strokeLinecap="round" />
      </Svg>
      {showWordmark && (
        <View style={layout === 'horizontal' ? styles.wordmarkH : styles.wordmarkV}>
          <Text style={[styles.wordmarkText, { color: wordColor, fontSize: Math.max(18, size * 0.42) }]}>
            foresty
          </Text>
          {layout === 'horizontal' && <View style={[styles.wordmarkUnderline, { backgroundColor: wordColor }]} />}
        </View>
      )}
    </View>
  );
}

/** Signature illustrated horizontal tree line anchored above bottom safe area on Onboarding/Auth/Recovery screens. */
export function BotanicalHorizon({ dark = false }: { dark?: boolean }) {
  const stroke = dark ? '#8AC999' : '#1F3A28';
  const c1 = '#68D33A';
  const c2 = '#17A00D';
  const c3 = '#9DE46A';
  const c4 = '#136F2D';

  const trees = [
    { x: 18, type: 'pine', h: 30, fill: c3 },
    { x: 42, type: 'round', h: 36, fill: c1 },
    { x: 66, type: 'oval', h: 32, fill: c2 },
    { x: 92, type: 'round', h: 42, fill: c3 },
    { x: 118, type: 'pine', h: 28, fill: c4 },
    { x: 144, type: 'oval', h: 38, fill: c1 },
    { x: 170, type: 'round', h: 26, fill: c2 },
    { x: 196, type: 'pine', h: 40, fill: c3 },
    { x: 224, type: 'round', h: 34, fill: c1 },
    { x: 250, type: 'oval', h: 42, fill: c4 },
    { x: 278, type: 'pine', h: 32, fill: c2 },
    { x: 304, type: 'round', h: 38, fill: c3 },
    { x: 332, type: 'oval', h: 30, fill: c1 },
    { x: 356, type: 'round', h: 26, fill: c2 },
  ] as const;

  return (
    <View style={styles.horizonWrap} pointerEvents="none" accessible={false}>
      <Svg width="100%" height={54} viewBox="0 0 375 54" preserveAspectRatio="xMidYMax meet">
        <Line x1="8" y1="50" x2="367" y2="50" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        {trees.map((t, i) => {
          const topY = 50 - t.h;
          if (t.type === 'pine') {
            return (
              <G key={i}>
                <Line x1={t.x} y1={topY + 12} x2={t.x} y2="50" stroke={stroke} strokeWidth="1.6" />
                <Path
                  d={`M ${t.x} ${topY} L ${t.x - 10} ${topY + 22} L ${t.x + 10} ${topY + 22} Z`}
                  fill={t.fill}
                  stroke={stroke}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <Line x1={t.x - 5} y1={topY + 13} x2={t.x + 5} y2={topY + 13} stroke={stroke} strokeWidth="1" />
              </G>
            );
          }
          if (t.type === 'oval') {
            return (
              <G key={i}>
                <Line x1={t.x} y1={topY + 18} x2={t.x} y2="50" stroke={stroke} strokeWidth="1.6" />
                <Ellipse cx={t.x} cy={topY + 13} rx="9" ry="13" fill={t.fill} stroke={stroke} strokeWidth="1.4" />
                <Line x1={t.x} y1={topY + 4} x2={t.x} y2={topY + 22} stroke={stroke} strokeWidth="1" />
              </G>
            );
          }
          return (
            <G key={i}>
              <Line x1={t.x} y1={topY + 16} x2={t.x} y2="50" stroke={stroke} strokeWidth="1.6" />
              <Circle cx={t.x} cy={topY + 12} r="11" fill={t.fill} stroke={stroke} strokeWidth="1.4" />
              <Line x1={t.x - 4} y1={topY + 11} x2={t.x} y2={topY + 15} stroke={stroke} strokeWidth="1" />
              <Line x1={t.x + 4} y1={topY + 9} x2={t.x} y2={topY + 14} stroke={stroke} strokeWidth="1" />
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

/** Illustrated Earth with sprouting leaves for the Onboarding Hook Screen. */
export function SproutingEarth({ size = 190 }: { size?: number }) {
  const reduced = useReducedMotion();
  const floatY = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    floatY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [reduced, floatY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="Illustrated Earth with sprouting leaves">
        {/* Soft mint aura */}
        <Circle cx="100" cy="105" r="82" fill="#E8F7E6" opacity={0.75} />
        {/* Ocean */}
        <Circle cx="100" cy="105" r="68" fill="#6FB3E8" stroke="#243B2E" strokeWidth="3.5" />
        {/* Stylized lush continents */}
        <Path
          d="M 55 72 C 66 56, 98 54, 108 72 C 115 84, 96 96, 84 102 C 74 108, 72 126, 86 142 C 94 152, 78 164, 65 154 C 52 144, 48 118, 54 96 Z"
          fill="#8CD457"
          stroke="#243B2E"
          strokeWidth="2.5"
        />
        <Path
          d="M 122 68 C 138 66, 156 80, 156 102 C 156 124, 140 144, 126 142 C 116 140, 114 122, 120 110 C 125 100, 110 80, 122 68 Z"
          fill="#68D33A"
          stroke="#243B2E"
          strokeWidth="2.5"
        />
        <Path
          d="M 86 158 C 98 152, 118 154, 124 162 C 114 170, 94 170, 86 158 Z"
          fill="#C5EA7D"
          stroke="#243B2E"
          strokeWidth="2"
        />
        {/* Sprouting leaves bursting around the globe */}
        <G transform="translate(46, 36) rotate(-22)">
          <Path d="M 14 28 C 2 20, 2 4, 14 0 C 26 4, 26 20, 14 28 Z" fill="#68D33A" stroke="#243B2E" strokeWidth="2.4" />
          <Line x1="14" y1="5" x2="14" y2="27" stroke="#243B2E" strokeWidth="2" />
        </G>
        <G transform="translate(132, 42) rotate(26)">
          <Path d="M 13 26 C 2 18, 2 4, 13 0 C 24 4, 24 18, 13 26 Z" fill="#17A00D" stroke="#243B2E" strokeWidth="2.4" />
          <Line x1="13" y1="5" x2="13" y2="25" stroke="#243B2E" strokeWidth="2" />
        </G>
        <G transform="translate(96, 86) rotate(12)">
          <Path d="M 12 24 C 2 16, 2 4, 12 0 C 22 4, 22 16, 12 24 Z" fill="#17A00D" stroke="#243B2E" strokeWidth="2.2" />
          <Line x1="12" y1="5" x2="12" y2="23" stroke="#243B2E" strokeWidth="1.8" />
        </G>
      </Svg>
    </Animated.View>
  );
}

/** Animated football pitch deforestation morph — pulses every 1 second to illustrate urgency. */
export function DeforestationPitch() {
  const reduced = useReducedMotion();
  const clearProgress = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      clearProgress.value = 0.45;
      return;
    }
    clearProgress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [reduced, clearProgress]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + clearProgress.value * 0.65,
    transform: [{ scaleX: 1 - clearProgress.value * 0.45 }],
  }));

  return (
    <View style={styles.pitchWrap}>
      <View style={styles.pitchTilted}>
        <Svg width={246} height={154} viewBox="0 0 246 154" accessibilityLabel="Football pitch forest loss animation">
          {/* Pitch frame */}
          <Rect x="6" y="6" width="234" height="142" rx="16" fill="#68D33A" stroke="#243B2E" strokeWidth="5" />
          {/* Left penalty & goal */}
          <Rect x="6" y="34" width="38" height="86" rx="4" fill="#17A00D" stroke="#243B2E" strokeWidth="4" />
          <Rect x="6" y="54" width="16" height="46" fill="#0A6A28" stroke="#243B2E" strokeWidth="3.5" />
          {/* Right penalty & goal */}
          <Rect x="202" y="34" width="38" height="86" rx="4" fill="#17A00D" stroke="#243B2E" strokeWidth="4" />
          <Rect x="224" y="54" width="16" height="46" fill="#0A6A28" stroke="#243B2E" strokeWidth="3.5" />
          {/* Center line & circle */}
          <Line x1="123" y1="6" x2="123" y2="148" stroke="#243B2E" strokeWidth="4" />
          <Circle cx="123" cy="77" r="24" fill="none" stroke="#243B2E" strokeWidth="4" />
          {/* Soccer ball */}
          <Circle cx="123" cy="77" r="11" fill="#FFFFFF" stroke="#243B2E" strokeWidth="3" />
          <Circle cx="123" cy="77" r="4" fill="#243B2E" />
        </Svg>
        {/* Amber deforestation sweep pulse overlay */}
        <Animated.View style={[styles.pitchClearedOverlay, pulseStyle]} pointerEvents="none" />
      </View>
    </View>
  );
}

/** Animated sapling sprout celebration on Aha! Welcome Seed & Quiz round win. */
export function SaplingSprout({ active = true, size = 120 }: { active?: boolean; size?: number }) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(active ? 0.65 : 1);

  useEffect(() => {
    if (!active) return;
    scale.value = reduced ? 1 : withSpring(1, { damping: 10, stiffness: 140 });
  }, [active, reduced, scale]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={anim}>
      <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="Growing green sapling">
        <Circle cx="60" cy="60" r="54" fill="#E8F7E6" />
        {/* Rich soil mound */}
        <Path d="M 28 92 C 38 78, 82 78, 92 92 Z" fill="#8B5A2B" />
        {/* Stem */}
        <Path d="M 60 88 C 60 72, 60 56, 60 44" stroke="#136F2D" strokeWidth="6" strokeLinecap="round" />
        {/* Left & right fresh leaves */}
        <Path d="M 60 60 C 42 58, 30 46, 36 34 C 50 32, 60 44, 60 60 Z" fill="#68D33A" stroke="#0A3D1C" strokeWidth="2.5" />
        <Path d="M 60 54 C 78 52, 90 38, 84 26 C 70 26, 60 38, 60 54 Z" fill="#17A00D" stroke="#0A3D1C" strokeWidth="2.5" />
        {/* Sparkles */}
        <Circle cx="30" cy="28" r="3.5" fill={BRAND.amber} />
        <Circle cx="92" cy="24" r="4" fill="#68D33A" />
        <Circle cx="96" cy="54" r="3" fill={BRAND.amber} />
      </Svg>
    </Animated.View>
  );
}

/** Custom SVG illustrations for the 4 core quiz categories (matching GAMING PHASE.png). */
export function CategoryIllustration({
  iconKey,
  size = 52,
}: {
  iconKey: 'tree' | 'roots' | 'earth' | 'recycle';
  size?: number;
}) {
  if (iconKey === 'tree') {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path d="M 28 56 L 28 36 L 36 36 L 36 56 Z" fill="#8B5A2B" />
        <Circle cx="32" cy="24" r="16" fill="#68D33A" />
        <Circle cx="21" cy="30" r="11" fill="#17A00D" />
        <Circle cx="43" cy="30" r="11" fill="#136F2D" />
        <Circle cx="32" cy="18" r="10" fill="#9AE86B" />
      </Svg>
    );
  }
  if (iconKey === 'roots') {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Ellipse cx="32" cy="19" rx="13" ry="6" fill="#D9A05B" stroke="#7A491D" strokeWidth="2.5" />
        <Ellipse cx="32" cy="19" rx="7" ry="3" fill="#B87A35" />
        <Path d="M 21 20 L 23 42 L 12 52 M 28 40 L 25 54 M 36 40 L 39 54 M 43 20 L 41 42 L 52 52" stroke="#7A491D" strokeWidth="5" strokeLinecap="round" fill="none" />
        <Path d="M 22 20 L 42 20 L 40 42 L 24 42 Z" fill="#8B5A2B" />
      </Svg>
    );
  }
  if (iconKey === 'earth') {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Circle cx="32" cy="32" r="24" fill="#3B9AE1" />
        <Path d="M 16 24 C 22 16, 34 16, 36 26 C 38 34, 28 38, 28 46 C 20 46, 12 34, 16 24 Z" fill="#68D33A" />
        <Path d="M 40 18 C 48 20, 54 28, 52 38 C 48 44, 40 42, 40 34 C 40 28, 36 22, 40 18 Z" fill="#17A00D" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d="M 22 24 L 32 10 L 42 24 M 46 32 L 52 46 L 36 46 M 28 46 L 12 46 L 18 32"
        stroke="#0A5A23"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M 22 24 L 32 10 L 42 24 M 46 32 L 52 46 L 36 46 M 28 46 L 12 46 L 18 32"
        stroke="#A4F077"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

/** Hand-drawn leaf branch for the Community Friends invite view (matching COMUNITY.png). */
export function FriendsBranchIllustration({ size = 128 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="Sprouting friendship branch">
      <Path d="M 60 108 C 58 76, 62 46, 60 22" stroke="#243B2E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <Path d="M 60 32 C 42 24, 34 14, 42 8 C 54 8, 60 20, 60 32 Z" fill="#9AE86B" stroke="#243B2E" strokeWidth="2.5" />
      <Path d="M 60 38 C 78 30, 86 18, 78 12 C 66 12, 60 24, 60 38 Z" fill="#68D33A" stroke="#243B2E" strokeWidth="2.5" />
      <Path d="M 60 56 C 40 50, 30 38, 38 30 C 50 32, 58 44, 60 56 Z" fill="#68D33A" stroke="#243B2E" strokeWidth="2.5" />
      <Path d="M 60 62 C 80 56, 90 44, 82 36 C 70 38, 62 50, 60 62 Z" fill="#17A00D" stroke="#243B2E" strokeWidth="2.5" />
      <Path d="M 60 80 C 42 74, 34 62, 42 54 C 52 58, 58 68, 60 80 Z" fill="#9AE86B" stroke="#243B2E" strokeWidth="2.5" />
      <Path d="M 60 84 C 78 78, 86 66, 78 58 C 68 62, 62 72, 60 84 Z" fill="#68D33A" stroke="#243B2E" strokeWidth="2.5" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  logoStack: { alignItems: 'center' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wordmarkV: { alignItems: 'center', marginTop: 4 },
  wordmarkH: { alignItems: 'flex-start' },
  wordmarkText: { fontFamily: FONTS.bold, letterSpacing: -0.6 },
  wordmarkUnderline: { height: 3, width: '100%', borderRadius: 2, marginTop: 2 },
  horizonWrap: { width: '100%', paddingHorizontal: 12, paddingTop: 8 },
  pitchWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  pitchTilted: {
    transform: [{ rotate: '-10deg' }],
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  pitchClearedOverlay: {
    position: 'absolute',
    right: 6,
    top: 6,
    bottom: 6,
    width: '48%',
    backgroundColor: BRAND.amber,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
});
