import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { SkeletonBlock } from "../../../shared/components/SkeletonLoader";
import type { PageSummary } from "../../pages/types/page";
import { pageHref, pageSlugs } from "../../pages/utils/pageRoutes";
import { ProfileMenuItem } from "./ProfileMenuItem";
import { ProfileSection } from "./ProfileSection";

function pageIcon(slug: string) {
  switch (slug) {
    case pageSlugs.about:
      return "information-outline";
    case pageSlugs.privacy:
      return "shield-lock-outline";
    case pageSlugs.terms:
      return "file-document-outline";
    default:
      return "text-box-outline";
  }
}

interface ProfilePagesSectionProps {
  pages?: readonly PageSummary[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function ProfilePagesSection({
  pages,
  isLoading,
  isError,
  onRetry,
}: ProfilePagesSectionProps) {
  const router = useRouter();

  return (
    <ProfileSection title="Legal & Info">
      {isLoading ? (
        <View style={styles.state} accessibilityRole="progressbar" accessibilityLabel="Loading pages">
          <SkeletonBlock width="50%" height={18} />
        </View>
      ) : pages?.length ? (
        pages.map((page, index) => (
          <ProfileMenuItem
            key={page.slug}
            isFirst={index === 0}
            iconName={pageIcon(page.slug)}
            title={page.title}
            onPress={() => router.push(pageHref(page.slug))}
          />
        ))
      ) : isError ? (
        <ProfileMenuItem
          isFirst
          iconName="refresh"
          title="Could not load pages"
          subtitle="Tap to try again"
          onPress={onRetry}
        />
      ) : (
        <Text style={styles.state}>No pages are available yet.</Text>
      )}
    </ProfileSection>
  );
}

const styles = StyleSheet.create((theme) => ({
  state: {
    color: theme.colors.muted,
    padding: theme.spacing.md,
  },
}));
