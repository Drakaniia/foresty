// Root 5-tab bar: Home | Game | Community | Gift | Impact (deterministic cross-platform layout matching prototype).
import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { triggerHaptic } from '../../src/components/Primitives';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, MIN_TOUCH, getPalette } from '../../src/theme/tokens';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_META: Record<
  string,
  { label: string; href: string; activeIcon: keyof typeof Ionicons.glyphMap; inactiveIcon: keyof typeof Ionicons.glyphMap }
> = {
  index: { label: 'Home', href: '/(tabs)', activeIcon: 'earth', inactiveIcon: 'earth-outline' },
  game: { label: 'Game', href: '/(tabs)/game', activeIcon: 'game-controller', inactiveIcon: 'game-controller-outline' },
  community: { label: 'Community', href: '/(tabs)/community', activeIcon: 'people', inactiveIcon: 'people-outline' },
  gift: { label: 'Gift', href: '/(tabs)/gift', activeIcon: 'gift', inactiveIcon: 'gift-outline' },
  impact: { label: 'Impact', href: '/(tabs)/impact', activeIcon: 'happy', inactiveIcon: 'happy-outline' },
};

function ForestyTabBar({ state }: TabBarProps) {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const palette = getPalette(theme);

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.barWrap, { backgroundColor: palette.bgCanvas, borderTopColor: palette.borderSubtle }]}
    >
      <View style={styles.barRow} accessibilityRole="tablist">
        {state.routes.map((route, idx) => {
          const meta = TAB_META[route.name] ?? {
            label: route.name,
            href: `/(tabs)/${route.name}`,
            activeIcon: 'leaf',
            inactiveIcon: 'leaf-outline',
          };
          const focused = state.index === idx;
          const color = focused ? BRAND.primary : palette.textInactive;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
              onPress={() => {
                triggerHaptic('light');
                if (!focused) router.navigate(meta.href as never);
              }}
              style={styles.tabItem}
            >
              <View style={[styles.topIndicator, { backgroundColor: focused ? BRAND.primary : 'transparent' }]} />
              <Ionicons name={focused ? meta.activeIcon : meta.inactiveIcon} size={22} color={color} />
              <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <ForestyTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="game" options={{ title: 'Game' }} />
      <Tabs.Screen name="community" options={{ title: 'Community' }} />
      <Tabs.Screen name="gift" options={{ title: 'Gift' }} />
      <Tabs.Screen name="impact" options={{ title: 'Impact' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barWrap: { borderTopWidth: 1 },
  barRow: { flexDirection: 'row', height: 60 },
  tabItem: {
    flex: 1,
    minHeight: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingBottom: 4,
    position: 'relative',
  },
  topIndicator: {
    position: 'absolute',
    top: 0,
    width: 36,
    height: 3,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  tabLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    lineHeight: 14,
  },
});
