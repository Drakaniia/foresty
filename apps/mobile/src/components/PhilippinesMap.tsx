// Custom-illustrated Philippines SVG Vector Map with interactive Canopy Pins.
// 100% offline-capable, zero map-tile API cost, crisp Light & Dark mode palettes.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { PlantingSite } from '../data/seedData';
import { BRAND, FONTS, MIN_TOUCH, type SemanticPalette } from '../theme/tokens';

interface PhilippinesMapProps {
  sites: PlantingSite[];
  selectedSiteId: string;
  onSelectSite: (siteId: string) => void;
  plantedBySite: Record<string, number>;
  palette: SemanticPalette;
}

export function PhilippinesMap({
  sites,
  selectedSiteId,
  onSelectSite,
  plantedBySite,
  palette,
}: PhilippinesMapProps) {
  return (
    <View style={[styles.container, { backgroundColor: palette.mapOcean }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 620"
        preserveAspectRatio="xMidYMid slice"
        accessibilityLabel="Interactive map of Philippine reforestation sites"
      >
        <Defs>
          <LinearGradient id="phOcean" x1="0" y1="0" x2="0.4" y2="1">
            <Stop offset="0%" stopColor={palette.mapOcean} />
            <Stop offset="100%" stopColor={palette.mapOceanDeep} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="400" height="620" fill="url(#phOcean)" />

        {/* Subtle bathymetry arcs */}
        <Circle cx="75" cy="140" r="110" fill={palette.mapOceanDeep} opacity={0.18} />
        <Circle cx="340" cy="240" r="140" fill={palette.mapOceanDeep} opacity={0.16} />
        <Circle cx="90" cy="450" r="120" fill={palette.mapOceanDeep} opacity={0.22} />

        {/* Luzon */}
        <Path
          d="M 168 42 C 192 38, 224 52, 232 82 C 238 108, 232 146, 226 178 C 222 198, 238 214, 260 226 C 276 236, 290 256, 282 270 C 272 280, 250 270, 238 254 C 224 238, 204 236, 190 248 C 176 254, 162 240, 158 220 C 154 198, 146 184, 140 162 C 134 134, 142 86, 156 58 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Sierra Madre mountain green spine */}
        <Path
          d="M 212 86 C 222 118, 220 162, 212 196 C 204 186, 204 138, 206 96 Z"
          fill={palette.mapLandAccent}
          opacity={0.75}
        />

        {/* Mindoro */}
        <Path
          d="M 152 262 C 166 258, 180 276, 178 296 C 176 312, 162 316, 150 304 C 142 292, 142 270, 152 262 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="3"
        />

        {/* Palawan */}
        <Path
          d="M 134 342 C 142 346, 140 364, 128 386 C 114 412, 92 436, 74 446 C 64 448, 58 438, 66 424 C 82 400, 108 366, 124 346 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="3.5"
        />

        {/* Visayas: Panay, Negros, Cebu, Bohol, Samar, Leyte */}
        <Path
          d="M 192 318 C 208 312, 224 324, 222 344 C 218 362, 202 368, 190 356 C 182 344, 184 326, 192 318 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="3"
        />
        <Path
          d="M 224 352 C 236 350, 244 370, 238 394 C 232 412, 218 412, 214 396 C 210 378, 214 358, 224 352 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="3"
        />
        <Path
          d="M 248 346 C 256 346, 258 370, 250 398 C 244 406, 238 398, 240 382 C 242 366, 242 350, 248 346 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="2.5"
        />
        <Path
          d="M 258 380 C 268 376, 276 384, 272 394 C 266 400, 256 394, 258 380 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="2.5"
        />
        {/* Samar & Leyte */}
        <Path
          d="M 282 284 C 300 282, 314 298, 312 322 C 310 338, 294 344, 282 332 C 274 318, 274 294, 282 284 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="3"
        />
        <Path
          d="M 274 334 C 288 334, 296 354, 294 378 C 292 390, 280 390, 274 374 C 268 358, 266 340, 274 334 Z"
          fill={palette.mapLandAccent}
          stroke={palette.mapCoast}
          strokeWidth="3"
        />

        {/* Mindanao */}
        <Path
          d="M 232 436 C 254 420, 294 416, 318 434 C 336 452, 338 492, 326 528 C 314 556, 288 572, 266 566 C 248 560, 238 542, 232 522 C 224 504, 198 512, 180 518 C 166 520, 160 506, 174 494 C 192 480, 210 474, 218 456 Z"
          fill={palette.mapLand}
          stroke={palette.mapCoast}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Bukidnon highland canopy patch */}
        <Path
          d="M 256 446 C 276 442, 298 456, 296 482 C 294 504, 270 508, 256 492 C 246 476, 246 454, 256 446 Z"
          fill={palette.mapLandAccent}
          opacity={0.75}
        />

        {/* Cartographic ocean & archipelago labels */}
        <SvgText x="52" y="346" fill="#FFFFFF" opacity={0.62} fontSize="11" fontWeight="600" letterSpacing="1">
          SULU SEA
        </SvgText>
        <SvgText x="255" y="168" fill="#FFFFFF" opacity={0.55} fontSize="11" fontWeight="600" letterSpacing="1">
          PHILIPPINE SEA
        </SvgText>
        <SvgText x="166" y="302" fill={palette.mode === 'dark' ? '#E8F7E6' : '#0A3D1C'} opacity={0.7} fontSize="12" fontWeight="700">
          Philippines
        </SvgText>
      </Svg>

      {/* Interactive Canopy Pins positioned over the Philippines archipelago */}
      {sites.map((site) => {
        const selected = site.id === selectedSiteId;
        const userTrees = plantedBySite[site.id] ?? 0;
        return (
          <Pressable
            key={site.id}
            onPress={() => onSelectSite(site.id)}
            accessibilityRole="button"
            accessibilityLabel={`${site.name}, ${site.region}. ${userTrees} trees planted.${selected ? ' Selected.' : ''}`}
            style={[
              styles.pinAnchor,
              {
                left: `${site.mapX}%`,
                top: `${site.mapY}%`,
                zIndex: selected ? 20 : 10,
              },
            ]}
          >
            <View
              style={[
                styles.pinPill,
                {
                  backgroundColor: selected ? BRAND.primary : BRAND.green700,
                  borderColor: selected ? '#FFFFFF' : 'rgba(255,255,255,0.75)',
                  transform: [{ scale: selected ? 1.08 : 0.96 }],
                },
              ]}
            >
              <Text style={styles.pinIcon}>{userTrees > 0 ? '✓' : '●'}</Text>
              <Text style={styles.pinLabel} numberOfLines={1}>
                {site.name}
              </Text>
              {userTrees > 0 && (
                <View style={styles.pinCountBadge}>
                  <Text style={styles.pinCountText}>{userTrees}</Text>
                </View>
              )}
            </View>
            <View
              style={[
                styles.pinTail,
                { borderTopColor: selected ? BRAND.primary : BRAND.green700 },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  pinAnchor: {
    position: 'absolute',
    minWidth: MIN_TOUCH,
    minHeight: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -52 }, { translateY: -26 }],
  },
  pinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 2,
    shadowColor: '#0A3D1C',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  pinIcon: {
    color: '#B6F08A',
    fontSize: 10,
    fontFamily: FONTS.bold,
  },
  pinLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: FONTS.bold,
  },
  pinCountBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 2,
  },
  pinCountText: {
    color: BRAND.green900,
    fontSize: 10,
    fontFamily: FONTS.bold,
    fontVariant: ['tabular-nums'],
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
});
