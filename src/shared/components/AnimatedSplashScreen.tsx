import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";
import { StyleSheet } from "react-native-unistyles";

// Must match the expo-splash-screen plugin in app.json (image, imageWidth,
// backgroundColor) so the hand-off from the native splash is seamless.
const SPLASH_LOGO = require("../../../assets/splash-logo.png");
const SPLASH_LOGO_SIZE = 200;
const NATIVE_SPLASH_FALLBACK_MS = 1500;

/**
 * Drawn over the app on launch: takes over from the static native splash,
 * plays a short logo animation, then fades out to reveal the app.
 */
export function AnimatedSplashScreen() {
  const [isFinished, setIsFinished] = useState(false);
  const hasStarted = useRef(false);
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(1)).current;

  const start = () => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    SplashScreen.hide();

    void AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        const fadeOut = Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: reduceMotion ? 250 : 350,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        });

        const animation = reduceMotion
          ? Animated.sequence([Animated.delay(300), fadeOut])
          : Animated.sequence([
              Animated.delay(250),
              // Small "wind-up" squeeze…
              Animated.timing(logoScale, {
                toValue: 0.9,
                duration: 180,
                easing: Easing.inOut(Easing.quad),
                useNativeDriver: true,
              }),
              // …then zoom towards the viewer while everything fades away.
              Animated.parallel([
                Animated.timing(logoScale, {
                  toValue: 1.6,
                  duration: 380,
                  easing: Easing.in(Easing.cubic),
                  useNativeDriver: true,
                }),
                Animated.timing(logoOpacity, {
                  toValue: 0,
                  duration: 320,
                  delay: 60,
                  useNativeDriver: true,
                }),
                Animated.sequence([Animated.delay(80), fadeOut]),
              ]),
            ]);

        animation.start(() => setIsFinished(true));
      });
  };

  // Never leave the native splash up if the logo fails to report loading.
  useEffect(() => {
    const timeout = setTimeout(start, NATIVE_SPLASH_FALLBACK_MS);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isFinished) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.overlay, { opacity: overlayOpacity }]}
    >
      <Animated.Image
        source={SPLASH_LOGO}
        onLoadEnd={start}
        resizeMode="contain"
        style={[
          styles.logo,
          { opacity: logoOpacity, transform: [{ scale: logoScale }] },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create(() => ({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    zIndex: 1000,
  },
  logo: {
    height: SPLASH_LOGO_SIZE,
    width: SPLASH_LOGO_SIZE,
  },
}));
