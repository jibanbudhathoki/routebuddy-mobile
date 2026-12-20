import { Link } from "expo-router";
import { Keyboard } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { pageHref } from "../utils/pageRoutes";

interface PageLinkProps {
  slug: string;
  children: string;
}

export function PageLink({ slug, children }: PageLinkProps) {
  return (
    <Link
      accessibilityRole="link"
      href={pageHref(slug)}
      onPress={Keyboard.dismiss}
      style={styles.link}
    >
      {children}
    </Link>
  );
}

const styles = StyleSheet.create((theme) => ({
  link: {
    color: theme.colors.primaryAccent,
    fontSize: theme.typography.body,
    fontWeight: "600",
    lineHeight: 22,
    textDecorationLine: "underline",
  },
}));
