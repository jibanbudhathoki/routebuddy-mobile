import { useState } from "react";
import { CachedImage } from "./CachedImage";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "./PrimaryButton";
import { SearchBar } from "./SearchBar";
import { useStores } from "../store/hooks/useStores";
import { formatStoreCoverage } from "../store/formatStoreCoverage";
import { getTopSafeAreaInset } from "../utils/safeArea";
import { matchesSearchQuery } from "../utils/matchesSearchQuery";
import { SkeletonLoader } from "./SkeletonLoader";

interface StoreSelectionScreenProps {
  initialSelectedStores: string[];
  onSave: (selectedStoreIds: string[]) => void;
  onClose: () => void;
  cityUid?: string;
  accentColor?: string;
  accentSoftColor?: string;
}

export function StoreSelectionScreen({
  initialSelectedStores,
  onSave,
  onClose,
  cityUid,
  accentColor,
  accentSoftColor,
}: StoreSelectionScreenProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const [searchQuery, setSearchQuery] = useState("");
  const { stores, isLoading } = useStores({
    limit: 50,
    cityUid,
  });
  const filteredStores = stores.filter((store) =>
    matchesSearchQuery(searchQuery, [
      store.name,
      formatStoreCoverage(store),
    ]),
  );
  const [selectedStores, setSelectedStores] = useState<string[]>(initialSelectedStores);

  const toggleStore = (id: string) => {
    setSelectedStores((prev) => 
      prev.includes(id) ? prev.filter((storeId) => storeId !== id) : [...prev, id]
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: getTopSafeAreaInset(insets.top),
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={onClose}>
          <MaterialCommunityIcons name="chevron-left" size={32} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Store(s)</Text>
        <TouchableOpacity style={styles.headerButton} onPress={onClose}>
          <MaterialCommunityIcons name="close" size={28} color={theme.colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        data={isLoading ? [] : filteredStores}
        keyExtractor={(store) => store.uid}
        initialNumToRender={8}
        maxToRenderPerBatch={4}
        windowSize={3}
        ListHeaderComponent={
          <>
            <View style={styles.titleSection}>
              <Text style={styles.title}>Select Store(s)</Text>
              <Text style={styles.subtitle}>Choose one or more stores you plan to visit.</Text>
            </View>
            <SearchBar
              accessibilityLabel="Search stores"
              onChangeText={setSearchQuery}
              placeholder="Search stores"
              value={searchQuery}
            />
          </>
        }
        ListEmptyComponent={
          isLoading ? (
            <SkeletonLoader variant="list" rows={4} />
          ) : (
            <Text style={styles.emptyText}>No stores found.</Text>
          )
        }
        renderItem={({ item: store }) => {
          const isSelected = selectedStores.includes(store.uid);

          return (
            <TouchableOpacity
              style={[
                styles.storeCard,
                isSelected ? styles.storeCardSelected : styles.storeCardUnselected,
                isSelected && accentColor
                  ? {
                      borderColor: accentColor,
                      backgroundColor: accentSoftColor ?? accentColor,
                    }
                  : null,
              ]}
              activeOpacity={0.7}
              onPress={() => toggleStore(store.uid)}
            >
              {store.image ? (
                <CachedImage
                  contentFit="cover"
                  source={{ uri: store.image }}
                  style={styles.storeImage}
                />
              ) : (
                <View style={styles.storeLogoPlaceholder}>
                  <MaterialCommunityIcons name="storefront-outline" size={32} color={theme.colors.muted} />
                </View>
              )}

              <View style={styles.storeInfo}>
                <Text style={styles.storeNameText}>{store.name}</Text>
                {formatStoreCoverage(store) ? (
                  <Text style={styles.addressText}>
                    {formatStoreCoverage(store)}
                  </Text>
                ) : null}
              </View>

              <View
                style={[
                  styles.checkbox,
                  isSelected && styles.checkboxSelected,
                  isSelected && accentColor
                    ? { backgroundColor: accentColor, borderColor: accentColor }
                    : null,
                ]}
              >
                {isSelected && (
                  <MaterialCommunityIcons name="check" size={16} color={theme.colors.onPrimary} />
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.footer}>
        <PrimaryButton 
          title={selectedStores.length > 0 ? `Done (${selectedStores.length} Selected)` : "Done"} 
          onPress={() => onSave(selectedStores)} 
          style={accentColor ? { backgroundColor: accentColor } : undefined}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  headerButton: {
    padding: theme.spacing.xs,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  titleSection: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.muted,
  },
  storeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  emptyText: {
    color: theme.colors.muted,
    paddingVertical: theme.spacing.lg,
    textAlign: "center",
  },
  storeCardUnselected: {
    borderColor: theme.colors.border,
  },
  storeCardSelected: {
    borderColor: theme.colors.primaryAccent,
    backgroundColor: theme.colors.primarySoft,
  },
  storeImage: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.sm,
    marginRight: theme.spacing.md,
  },
  storeLogoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.border,
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing.md,
  },
  storeInfo: {
    flex: 1,
    justifyContent: "center",
  },
  storeNameText: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: theme.colors.muted,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: theme.colors.border,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: theme.spacing.md,
  },
  checkboxSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primaryAccent,
  },
  footer: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
}));
