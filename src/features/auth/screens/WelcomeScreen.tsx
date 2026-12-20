import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '../../../shared/components/Button';
import { WelcomeHero } from '../components/WelcomeHero';

type WelcomeScreenProps = {
  onGetStarted: () => void;
  onLogIn: () => void;
};

const welcomeNavy = '#052342';

const benefits: Array<{
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  title: string;
}> = [
  { icon: 'cart-outline', title: 'GROCERY &\nESSENTIALS\nDELIVERY' },
  { icon: 'map-marker-outline', title: 'RURAL COMMUNITIES\nWE KNOW &\nWE CARE' },
  { icon: 'account-group-outline', title: 'LOCAL DRIVERS.\nREAL PEOPLE.\nYOU CAN TRUST.' },
  { icon: 'heart-outline', title: 'SUPPORTING OUR\nNEIGHBOURS,\nTOGETHER.' },
];

export function WelcomeScreen({ onGetStarted, onLogIn }: WelcomeScreenProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <WelcomeHero />

        <View style={styles.benefits}>
          {benefits.map((benefit, index) => (
            <View key={benefit.title} style={[styles.benefit, index > 0 && styles.divider]}>
              <View style={styles.benefitIcon}>
                <MaterialCommunityIcons name={benefit.icon} size={25} color={styles.icon.color} />
              </View>
              <Text style={styles.benefitText}>{benefit.title}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: bottom + 16 }]}>
        <Button title="Get Started" onPress={onGetStarted} style={styles.primaryButton} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log in to your account"
          onPress={onLogIn}
          style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]}
        >
          <MaterialCommunityIcons name="account-outline" size={28} color={styles.loginIcon.color} />
          <Text style={styles.loginLabel}>Log In to Your Account</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    backgroundColor: welcomeNavy,
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  scroll: {
    flex: 1,
  },
  benefits: {
    flexDirection: 'row',
    flexShrink: 0,
    paddingHorizontal: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  benefit: {
    alignItems: 'center',
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 1,
  },
  divider: {
    borderLeftColor: 'rgba(255, 255, 255, 0.16)',
    borderLeftWidth: 1,
  },
  benefitIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(36, 106, 166, 0.14)',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
    width: 44,
  },
  icon: {
    color: theme.colors.onPrimary,
  },
  benefitText: {
    color: theme.colors.onPrimary,
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: -0.25,
    lineHeight: 14,
    textAlign: 'center',
  },
  actions: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.md,
    borderTopRightRadius: theme.radius.md,
    flexShrink: 0,
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  loginButton: {
    alignItems: 'center',
    borderColor: theme.colors.primaryAccent,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: theme.sizes.actionButtonHeight,
  },
  primaryButton: {
    backgroundColor: welcomeNavy,
    borderColor: theme.colors.primaryAccent,
    borderWidth: runtime.themeName === 'dark' ? 1 : 0,
    height: 'auto',
    minHeight: theme.sizes.actionButtonHeight,
  },
  pressed: {
    backgroundColor: theme.colors.primarySoft,
  },
  loginIcon: {
    color: theme.colors.text,
    fontSize: 24,
    marginRight: theme.spacing.sm,
  },
  loginLabel: {
    flexShrink: 1,
    textAlign: 'center',
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
}));
