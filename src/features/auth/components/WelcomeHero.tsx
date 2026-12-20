import { Image, Text, View, useWindowDimensions } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getTopSafeAreaInset } from '../../../shared/utils/safeArea';

type WelcomeHeroProps = {
  variant?: 'curved' | 'flat';
};

// Widen the circular clip into a shallow arc, keeping the artwork at screen width.
const arcScale = 1.48;
const brandNavy = '#062142';

export function WelcomeHero({ variant = 'curved' }: WelcomeHeroProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const curved = variant === 'curved';
  const top = getTopSafeAreaInset(insets.top);
  const radius = width / 2;

  return (
    <View style={[styles.hero, { minHeight: top + 314 }]}>
      {curved && <View style={[styles.arc(radius), styles.rim]} />}
      <View style={curved ? [styles.arc(radius), styles.photoClip] : styles.flat}>
        <Image
          source={require('../../../../assets/welcome-road.jpg')}
          resizeMode="stretch"
          style={[styles.photo, curved && styles.curvedPhoto]}
        />
      </View>

      <View style={[styles.branding, { paddingTop: top + 6 }]}>
        <Image
          source={require('../../../../assets/rb-logo-circle.png')}
          resizeMode="contain"
          style={[styles.logo, { maxHeight: Math.min(width * 0.41, 190) }]}
        />
        <Text style={styles.brandName(curved)} numberOfLines={1} adjustsFontSizeToFit>
          Route Buddy
        </Text>
        <View style={styles.taglineRow}>
          <View style={styles.taglineLine} />
          <Text style={styles.tagline} numberOfLines={1} adjustsFontSizeToFit>
            ALREADY GOING. HAPPY TO HELP.
          </Text>
          <View style={styles.taglineLine} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  hero: {
    flexGrow: 1,
    overflow: 'hidden',
  },
  arc: (radius: number) => ({
    position: 'absolute',
    inset: 0,
    borderBottomLeftRadius: radius,
    borderBottomRightRadius: radius,
    overflow: 'hidden',
  }),
  rim: {
    backgroundColor: '#F7F7F6',
    transform: [{ scaleX: 1.63 }],
  },
  photoClip: {
    bottom: 5,
    transform: [{ scaleX: arcScale }],
  },
  flat: {
    position: 'absolute',
    inset: 0,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  curvedPhoto: {
    height: '105%',
    transform: [{ scaleX: 1 / arcScale }],
  },
  branding: {
    position: 'absolute',
    top: 0,
    bottom: '38%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  logo: {
    flex: 1,
    width: '100%',
  },
  brandName: (curved: boolean) => ({
    color: brandNavy,
    fontSize: curved ? 40 : 32,
    fontStyle: 'italic',
    fontWeight: '800',
    textAlign: 'center',
  }),
  taglineRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.spacing.sm,
    justifyContent: 'center',
    marginTop: theme.spacing.sm,
  },
  taglineLine: {
    backgroundColor: brandNavy,
    height: 1.5,
    width: 20,
  },
  tagline: {
    flexShrink: 1,
    color: brandNavy,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
}));
