import RenderHTML, { type RenderersProps } from "@native-html/render";
import { useState } from "react";
import { Alert, Linking, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { formatShortDate } from "../../../shared/utils/dateFormat";
import type { PageDetail } from "../types/page";

const ignoredTags = ["script", "style", "iframe", "form", "object", "embed"];
const renderersProps: Partial<RenderersProps> = {
  a: {
    onPress: (_, href) => {
      if (!/^(https?:\/\/|mailto:)/i.test(href)) return;
      void Linking.openURL(href).catch(() => Alert.alert("Unable to open this link."));
    },
  },
};

interface PageContentProps {
  page: PageDetail;
}

export function PageContent({ page }: PageContentProps) {
  const { theme } = useUnistyles();
  const [contentWidth, setContentWidth] = useState(0);

  return (
    <View style={styles.article}>
      {page.updatedAt && (
        <Text style={styles.updated}>
          Last updated {formatShortDate(page.updatedAt)}
        </Text>
      )}
      {page.contentHtml ? (
        <View onLayout={({ nativeEvent }) => setContentWidth(nativeEvent.layout.width)}>
          {contentWidth > 0 && (
            <RenderHTML
              contentWidth={contentWidth}
              source={{ html: page.contentHtml }}
              ignoredDomTags={ignoredTags}
              enableCSSInlineProcessing={false}
              renderersProps={renderersProps}
              baseStyle={{ color: theme.colors.text, fontSize: 16 }}
              tagsStyles={{
                a: { color: theme.colors.primaryAccent, textDecorationLine: "underline" },
                p: { lineHeight: 25, marginTop: 0, marginBottom: 12 },
                h2: { fontSize: 21, marginTop: 8, marginBottom: 10 },
              }}
            />
          )}
        </View>
      ) : (
        <Text selectable style={styles.body}>
          {page.content || "This page has no content yet."}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  article: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  updated: {
    color: theme.colors.muted,
    fontSize: theme.typography.bodySmall,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingBottom: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  body: {
    color: theme.colors.text,
    fontSize: 16,
    lineHeight: 25,
  },
}));
