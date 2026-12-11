import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useState } from "react";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { HomeFiltersModal } from "./HomeFiltersModal";
import type { HomeFilterOption } from "../types/homeFilters";

export type BrowseMode = "trips" | "requests";

interface HomeBrowseControlsProps {
  mode: BrowseMode;
  search: string;
  originFilter: string;
  destinationFilter: string;
  dateFromFilter: string;
  dateToFilter: string;
  storeFilter: string;
  hasSelectedCommunity: boolean;
  onModeChange: (mode: BrowseMode) => void;
  onSearchChange: (search: string) => void;
  originOptions: HomeFilterOption[];
  destinationOptions: HomeFilterOption[];
  storeOptions: HomeFilterOption[];
  isLoadingFilterOptions: boolean;
  filterOptionsError: string | null;
  onRetryFilterOptions: () => void;
  onOriginFilterChange: (value: string) => void;
  onDestinationFilterChange: (value: string) => void;
  onDateFromFilterChange: (value: string) => void;
  onDateToFilterChange: (value: string) => void;
  onStoreFilterChange: (value: string) => void;
}

export function HomeBrowseControls({
  mode,
  search,
  originFilter,
  destinationFilter,
  dateFromFilter,
  dateToFilter,
  storeFilter,
  hasSelectedCommunity,
  originOptions,
  destinationOptions,
  storeOptions,
  isLoadingFilterOptions,
  filterOptionsError,
  onRetryFilterOptions,
  onModeChange,
  onSearchChange,
  onOriginFilterChange,
  onDestinationFilterChange,
  onDateFromFilterChange,
  onDateToFilterChange,
  onStoreFilterChange,
}: HomeBrowseControlsProps) {
  const { theme } = useUnistyles();
  const [filtersVisible, setFiltersVisible] = useState(false);
  const activeFilterCount = [
    originFilter,
    destinationFilter,
    storeFilter,
  ].filter(Boolean).length + (dateFromFilter || dateToFilter ? 1 : 0) +
    (hasSelectedCommunity ? 1 : 0);

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "trips" }}
          onPress={() => onModeChange("trips")}
          style={[styles.tab, mode === "trips" && styles.selectedTripTab]}
        >
          <Text
            style={[
              styles.tabText,
              mode === "trips" && styles.selectedTabText,
            ]}
          >
            Trips
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "requests" }}
          onPress={() => onModeChange("requests")}
          style={[styles.tab, mode === "requests" && styles.selectedRequestTab]}
        >
          <Text
            style={[
              styles.tabText,
              mode === "requests" && styles.selectedTabText,
            ]}
          >
            Open Requests
          </Text>
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInput}>
          <MaterialCommunityIcons
            name="magnify"
            size={18}
            color={theme.colors.muted}
          />
          <TextInput
            accessibilityLabel={
              mode === "trips"
                ? "Search trips, cities, or stores"
                : "Search requests, delivery cities, stores, or items"
            }
            placeholder={
              mode === "trips"
                ? "Search trips, locations or store"
                : "Search requests, locations, stores or items"
            }
            placeholderTextColor={theme.colors.muted}
            value={search}
            onChangeText={onSearchChange}
            style={styles.input}
            returnKeyType="search"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            activeFilterCount
              ? `Open filters, ${activeFilterCount} active`
              : "Open filters"
          }
          onPress={() => setFiltersVisible(true)}
          style={styles.filterButton}
        >
          <MaterialCommunityIcons
            name="tune-variant"
            size={16}
            color={theme.colors.text}
          />
          <Text
            style={[
              styles.filterButtonText,
              mode === "requests" && styles.requestFilterButtonText,
            ]}
          >
            {activeFilterCount ? `Filters (${activeFilterCount})` : "Filters"}
          </Text>
        </Pressable>
      </View>

      <HomeFiltersModal
        visible={filtersVisible}
        originOptions={originOptions}
        destinationOptions={destinationOptions}
        storeOptions={storeOptions}
        isLoadingOptions={isLoadingFilterOptions}
        optionsError={filterOptionsError}
        onRetryOptions={onRetryFilterOptions}
        values={{
          origin: originFilter,
          destination: destinationFilter,
          store: storeFilter,
          dateFrom: dateFromFilter,
          dateTo: dateToFilter,
        }}
        onApply={(values) => {
          onOriginFilterChange(values.origin);
          onDestinationFilterChange(values.destination);
          onStoreFilterChange(values.store);
          onDateFromFilterChange(values.dateFrom);
          onDateToFilterChange(values.dateTo);
        }}
        onClose={() => setFiltersVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    paddingBottom: theme.spacing.sm,
  },
  tabs: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  tab: {
    alignItems: "center",
    borderRadius: 6,
    flex: 1,
    justifyContent: "center",
    minHeight: 32,
  },
  selectedTripTab: {
    backgroundColor: theme.colors.primary,
  },
  selectedRequestTab: {
    backgroundColor: theme.colors.request,
  },
  tabText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    fontWeight: "500",
  },
  selectedTabText: {
    color: theme.colors.onPrimary,
    fontWeight: "700",
  },
  searchRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  searchInput: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.lg,
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    height: 36,
    paddingHorizontal: theme.spacing.sm,
  },
  input: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.bodySmall,
    paddingVertical: 0,
  },
  filterButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xs,
  },
  filterButtonText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  requestFilterButtonText: {
    color: theme.colors.text,
  },
}));
