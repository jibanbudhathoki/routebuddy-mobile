import AsyncStorage from "@react-native-async-storage/async-storage";
import { UnistylesRuntime } from "react-native-unistyles";

export type ThemePreference = "system" | "light" | "dark";

const THEME_PREFERENCE_KEY = "routebuddy.theme-preference";

export async function getThemePreference(): Promise<ThemePreference | null> {
  const preference = await AsyncStorage.getItem(THEME_PREFERENCE_KEY);

  if (
    preference === "system" ||
    preference === "light" ||
    preference === "dark"
  ) {
    return preference;
  }

  return null;
}

export async function saveThemePreference(
  preference: ThemePreference,
): Promise<void> {
  await AsyncStorage.setItem(THEME_PREFERENCE_KEY, preference);
}

export function applyThemePreference(preference: ThemePreference): void {
  if (preference === "system") {
    UnistylesRuntime.setAdaptiveThemes(true);
    return;
  }

  UnistylesRuntime.setAdaptiveThemes(false);
  UnistylesRuntime.setTheme(preference);
}
