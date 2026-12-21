import { Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { StoreLogo } from "./StoreLogo";

export interface StoreListItem {
  uid: string;
  name: string;
  imageUrl?: string | null;
}

export function StoreListCard({ stores }: { stores: readonly StoreListItem[] }) {
  if (stores.length === 0) return null;
  const rows: StoreListItem[][] = [];
  for (let index = 0; index < stores.length; index += 3) {
    rows.push(stores.slice(index, index + 3));
  }

  return (
    <View style={styles.card}>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>Stores</Text>
        <Text style={styles.count}>{stores.length}</Text>
      </View>
      <View style={styles.grid}>
        {rows.map((row, rowIndex) => (
          <View key={`store-row-${rowIndex}`} style={styles.storeRow}>
            {row.map((store) => (
              <View key={store.uid} style={styles.store}>
                <StoreLogo
                  imageUrl={store.imageUrl}
                  name={store.name}
                  size={40}
                />
                <Text style={styles.storeName} numberOfLines={2}>
                  {store.name}
                </Text>
              </View>
            ))}
            {stores.length > 3
              ? Array.from({ length: 3 - row.length }, (_, index) => (
                  <View
                    key={`store-placeholder-${rowIndex}-${index}`}
                    style={styles.storePlaceholder}
                  />
                ))
              : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  headingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  heading: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  count: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  grid: {
    gap: theme.spacing.xs,
  },
  storeRow: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  store: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    gap: theme.spacing.xs,
    minWidth: 0,
    padding: theme.spacing.sm,
  },
  storePlaceholder: {
    flex: 1,
  },
  storeName: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "600",
    textAlign: "center",
  },
}));
