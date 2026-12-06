import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { WalletActivityItem } from "../components/WalletActivityItem";
import {
  useWalletActivities,
  useWalletBalance,
} from "../hooks/useWallet";

export function WalletActivityHistoryScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const {
    activities,
    error,
    isFetching,
    isLoading,
    refetch,
  } = useWalletActivities();
  const {
    balance,
    error: balanceError,
    isLoading: isLoadingBalance,
    refetch: refetchBalance,
  } = useWalletBalance();
  const activityError = error ?? balanceError;
  const isLoadingHistory = isLoading || isLoadingBalance;

  const handleRefresh = () => {
    void refetch();
    void refetchBalance();
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={28}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction History</Text>
        <View style={styles.headerSpacer} />
      </View>

      <FlatList
        data={activities}
        keyExtractor={(activity) => activity.id}
        renderItem={({ item }) => (
          <WalletActivityItem activity={item} currency={balance.currency} />
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshing={isFetching && !isLoading}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          isLoadingHistory ? (
            <SkeletonLoader variant="list" rows={5} />
          ) : activityError ? (
            <View style={styles.stateContainer}>
              <Text style={styles.stateText}>
                {activityError instanceof Error
                  ? activityError.message
                  : "Unable to load transaction history."}
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={handleRefresh}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.stateContainer}>
              <Text style={styles.stateText}>No transactions yet.</Text>
            </View>
          )
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.text,
  },
  headerSpacer: {
    width: 44,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl + 20,
  },
  separator: {
    height: theme.spacing.sm,
  },
  stateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  stateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.body,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryText: {
    color: theme.colors.primaryAccent,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
}));
