// Legal (Privacy Policy, RA 10173 / COPPA, Terms), FAQ, and Contact screen.
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, ScreenHeader, SegmentedToggle } from '../../src/components/Primitives';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, getPalette } from '../../src/theme/tokens';

export default function LegalFaqContactScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const theme = useForestyStore((s) => s.theme);
  const palette = getPalette(theme);

  const initialTab = params.tab === 'faq' || params.tab === 'contact' ? params.tab : 'legal';
  const [tab, setTab] = useState<'legal' | 'faq' | 'contact'>(initialTab);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader
        title={tab === 'legal' ? 'Legal & Privacy' : tab === 'faq' ? 'FAQ' : 'Contact'}
        onBack={() => router.back()}
        palette={palette}
      />
      <View style={{ paddingHorizontal: 18, paddingBottom: 10 }}>
        <SegmentedToggle
          compact
          value={tab}
          onChange={setTab}
          palette={palette}
          options={[
            { value: 'legal', label: 'Legal' },
            { value: 'faq', label: 'FAQ' },
            { value: 'contact', label: 'Contact' },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'legal' && (
          <>
            <Card palette={palette} style={styles.card}>
              <Text style={[styles.heading, { color: BRAND.primary }]}>Privacy Policy & Youth Safety</Text>
              <Text style={[styles.body, { color: palette.textSecondary }]}>
                Foresty complies with the Philippine Data Privacy Act of 2012 (RA 10173), COPPA, and GDPR-K. Planters under 13 receive contextual non-personalized ads only, are excluded from public leaderboards, and have Contact Sync permanently disabled.
              </Text>
            </Card>
            <Card palette={palette} style={styles.card}>
              <Text style={[styles.heading, { color: BRAND.primary }]}>Contact Hashing & Deletion Rights</Text>
              <Text style={[styles.body, { color: palette.textSecondary }]}>
                When opted in by users 13+, contact phone numbers are hashed on-device with SHA-256 and never stored in raw form. You can permanently delete your account anytime inside Settings → Account → Delete Account.
              </Text>
            </Card>
            <Card palette={palette} style={styles.card}>
              <Text style={[styles.heading, { color: BRAND.primary }]}>Terms of Use</Text>
              <Text style={[styles.body, { color: palette.textSecondary }]}>
                Free quiz points convert to real trees at 1,000 pts per tree, capped at 300 tree-pool pts/day to prevent automated farming. Direct tree gifts (₱50/tree) are allocated to verified NGO partner batches across the Philippines.
              </Text>
            </Card>
          </>
        )}

        {tab === 'faq' && (
          <>
            {[
              {
                q: 'How are free quiz trees actually funded?',
                a: 'Ad revenue on the free Seedling tier plus corporate/school sponsor pools fund verified Philippine NGO planting batches.',
              },
              {
                q: 'Why is there a 300 points/day cap?',
                a: 'The daily cap stops automated bots from draining the sponsor tree pool while letting you keep earning knowledge XP.',
              },
              {
                q: 'How can I verify my trees were planted?',
                a: 'Open the Impact tab and tap any tree allocation to view its NGO Partner Verified Badge, Batch Code, GPS polygon, native species, and survival rate.',
              },
              {
                q: 'How does Streak Freeze work?',
                a: 'Seedling planters receive 1 free Streak Freeze/week (Sapling & Forest receive 2/week) that automatically protects your streak if you miss a day.',
              },
            ].map((item) => (
              <Card key={item.q} palette={palette} style={styles.card}>
                <Text style={[styles.heading, { color: palette.textPrimary }]}>{item.q}</Text>
                <Text style={[styles.body, { color: palette.textSecondary }]}>{item.a}</Text>
              </Card>
            ))}
          </>
        )}

        {tab === 'contact' && (
          <Card palette={palette} style={styles.card}>
            <Text style={[styles.heading, { color: BRAND.primary }]}>Get in Touch</Text>
            <Text style={[styles.body, { color: palette.textSecondary }]}>
              Support & Account Recovery: support@foresty.ph{'\n'}
              NGO & School Partnerships: partners@foresty.ph{'\n'}
              Data Protection Officer (RA 10173): privacy@foresty.ph{'\n\n'}
              Headquarters: Taguig City, Metro Manila, Philippines
            </Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32, gap: 14 },
  card: { gap: 6 },
  heading: { fontFamily: FONTS.bold, fontSize: 16 },
  body: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 21 },
});
