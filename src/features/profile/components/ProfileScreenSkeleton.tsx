import { ScrollView, Text, View } from "react-native";

import { SkeletonBlock } from "../../../shared/components/SkeletonLoader";
import { ProfileSection } from "./ProfileSection";
import { StyleSheet } from "react-native-unistyles";

export function ProfileScreenSkeleton() {
  const sections = [
    { title: "ACCOUNT", rows: 4 },
    { title: "WALLET", rows: 1 },
    { title: "PREFERENCES", rows: 4 },
    { title: "Legal & Info", rows: 3 },
    { title: "Security", rows: 3 },
  ];

  return (
    <>
      <View style={styles.topBar}>
        <Text style={styles.title}>Profile</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.skeletonProfileHeader}>
          <SkeletonBlock width={80} height={80} borderRadius={40} />
          <View style={styles.skeletonProfileInfo}>
            <SkeletonBlock width="68%" height={26} />
            <View style={styles.skeletonRating}>
              <SkeletonBlock width={14} height={14} borderRadius={7} />
              <SkeletonBlock width={78} height={15} />
            </View>
          </View>
        </View>
        {sections.map((section) => (
          <ProfileSection key={section.title} title={section.title}>
            {Array.from({ length: section.rows }, (_, index) => (
              <View
                key={`${section.title}-${index}`}
                style={[
                  styles.skeletonMenuItem,
                  index > 0 && styles.skeletonMenuItemDivider,
                ]}
              >
                <SkeletonBlock
                  width={24}
                  height={24}
                  borderRadius={4}
                  marginRight={16}
                />
                <View style={styles.skeletonMenuCopy}>
                  <SkeletonBlock width="58%" height={18} />
                  <SkeletonBlock width="72%" height={15} />
                </View>
                <SkeletonBlock width={18} height={18} borderRadius={9} />
              </View>
            ))}
          </ProfileSection>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create((theme) => ({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.spacing.sm,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.screenTitle,
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  skeletonProfileHeader: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 16,
    paddingHorizontal: theme.spacing.sm,
  },
  skeletonProfileInfo: {
    flex: 1,
    gap: theme.spacing.xs,
    marginLeft: 20,
  },
  skeletonRating: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  skeletonMenuItem: {
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  skeletonMenuItemDivider: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
  },
  skeletonMenuCopy: {
    flex: 1,
    gap: 4,
  },
}));
