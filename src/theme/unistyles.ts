import { StyleSheet } from "react-native-unistyles";

const lightTheme = {
  colors: {
    background: "#F7F9FC",
    surface: "#FFFFFF",
    text: "#102D56",
    muted: "#7B89A3",
    primary: "#102D56",
    primaryRaised: "#173B6C",
    secondary: "#D6A83D",
    onPrimary: "#FFFFFF",
    primarySoft: "#E7EDF5",
    secondarySoft: "#E7D9A9",
    border: "#DCE4EF",
    error: "#B42318",
    success: "#16856F",
    successSoft: "#E6F5F3",
    request: "#066678",
    requestSoft: "#E6F2F4",
    requestSoftText: "#066678",
    overlay: "rgba(0, 0, 0, 0.4)",
    black: "#000000",
    google: "#4285F4",
    facebook: "#1877F2",
    white: "#FFFFFF",
    cardVisa: "#0E2443",
    cardMastercard: "#18202F",
    cardAmex: "#0B5CAD",
    cardDiscover: "#1F252D",
    cardCircleRed: "#EB001B",
    cardCircleOrange: "#F79E1B",
    cardDiscoverOrange: "#FF6000",
    stripe: "#635BFF",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  typography: {
    screenTitle: 24,
    heading: 20,
    sectionTitle: 16,
    body: 14,
    bodySmall: 13,
    caption: 12,
    compact: 11,
  },
  sizes: {
    actionButtonHeight: 48,
  },
  radius: {
    sm: 10,
    md: 16,
    lg: 24,
  },
} as const;

const darkTheme = {
  ...lightTheme,
  colors: {
    ...lightTheme.colors,
    background: "#0B1729",
    surface: "#142642",
    text: "#F4F7FC",
    muted: "#AAB7CC",
    primary: "#2B568A",
    primaryRaised: "#315B8F",
    secondary: "#D6A83D",
    onPrimary: "#FFFFFF",
    primarySoft: "#203A5D",
    secondarySoft: "#67592B",
    border: "#2D4464",
    error: "#F97066",
    success: "#48C5A6",
    successSoft: "#173A39",
    request: "#25818A",
    requestSoft: "#102A35",
    requestSoftText: "#F4F7FC",
    overlay: "rgba(0, 0, 0, 0.4)",
    google: "#7AA7FF",
    facebook: "#6FA8FF",
    white: "#FFFFFF",
    cardVisa: "#102747",
    cardMastercard: "#1C273B",
    cardAmex: "#1D6BB8",
    cardDiscover: "#28303B",
    cardCircleRed: "#EB001B",
    cardCircleOrange: "#F79E1B",
    cardDiscoverOrange: "#FF6000",
    stripe: "#7A73FF",
  },
} as const;

const themes = {
  light: lightTheme,
  dark: darkTheme,
};

const breakpoints = {
  compact: 0,
  medium: 500,
  expanded: 800,
};

type AppThemes = typeof themes;
type AppBreakpoints = typeof breakpoints;

declare module "react-native-unistyles" {
  export interface UnistylesThemes extends AppThemes {}
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  themes,
  breakpoints,
  settings: {
    adaptiveThemes: true,
  },
});
