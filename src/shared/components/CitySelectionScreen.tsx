import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import type { City } from "../city/types/city";
import { useCities } from "../city/hooks/useCities";
import { PrimaryButton } from "./PrimaryButton";
import { SearchBar } from "./SearchBar";
import { SkeletonLoader } from "./SkeletonLoader";
import { useToast } from "./ToastProvider";
import { getTopSafeAreaInset } from "../utils/safeArea";

interface CitySelectionScreenProps {
  headerTitle: string;
  promptTitle: string;
  promptSubtitle: string;
  initialCityUid?: string;
  initialCityName?: string;
  accentColor?: string;
  accentSoftColor?: string;
  onClose: () => void;
  onSave: (cityUid: string, cityName: string) => void;
}

export function CitySelectionScreen({
  headerTitle,
  promptTitle,
  promptSubtitle,
  initialCityUid,
  initialCityName,
  accentColor,
  accentSoftColor,
  onClose,
  onSave,
}: CitySelectionScreenProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCityUid, setSelectedCityUid] = useState(initialCityUid || "");
  const [selectedCityName, setSelectedCityName] = useState(
    initialCityName || "",
  );
  const { cities, isLoading, isFetching, error, refetch } = useCities({
    limit: 100,
    search: debouncedSearch || undefined,
  });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleContinue = () => {
    if (error) {
      showToast(error);
      return;
    }
    if (isLoading || isFetching) {
      showToast("Please wait for cities to load.");
      return;
    }
    if (!selectedCityUid) {
      showToast("Select a city to continue.");
      return;
    }
    if (!selectedCityName) {
      showToast("Select a city from the list to continue.");
      return;
    }
    onSave(selectedCityUid, selectedCityName);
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
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onClose}
          style={styles.headerButton}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={32}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{headerTitle}</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Close city selection"
          onPress={onClose}
          style={styles.headerButton}
        >
          <MaterialCommunityIcons
            name="close"
            size={28}
            color={theme.colors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleSection}>
          <Text style={styles.title}>{promptTitle}</Text>
          <Text style={styles.subtitle}>{promptSubtitle}</Text>
        </View>

        <SearchBar
          accessibilityLabel="Search cities"
          containerStyle={styles.searchContainer}
          onChangeText={setSearchQuery}
          placeholder="Search city"
          value={searchQuery}
        />

        <Text style={styles.listLabel}>Cities</Text>
        {isLoading || isFetching ? (
          <SkeletonLoader variant="list" rows={4} />
        ) : (
          <View>
            {cities.map((city) => (
              <CityRow
                key={city.uid}
                city={city}
                selected={selectedCityUid === city.uid}
                accentColor={accentColor}
                accentSoftColor={accentSoftColor}
                onSelect={() => {
                  setSelectedCityUid(city.uid);
                  setSelectedCityName(formatCityName(city));
                }}
              />
            ))}
            {error ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>{error}</Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => void refetch()}
                >
                  <Text style={styles.retryText}>Try again</Text>
                </TouchableOpacity>
              </View>
            ) : cities.length === 0 ? (
              <Text style={styles.emptyText}>No cities found.</Text>
            ) : null}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Continue"
          onPress={handleContinue}
          style={accentColor ? { backgroundColor: accentColor } : undefined}
        />
      </View>
    </View>
  );
}

function CityRow({
  city,
  selected,
  accentColor,
  accentSoftColor,
  onSelect,
}: {
  city: City;
  selected: boolean;
  accentColor?: string;
  accentSoftColor?: string;
  onSelect: () => void;
}) {
  const { theme } = useUnistyles();
  const provinceName =
    typeof city.province === "string" ? city.province : city.province?.name;
  const cityName = provinceName ? `${city.name}, ${provinceName}` : city.name;
  const selectedStyle = selected
    ? accentColor
      ? {
          borderColor: accentColor,
          backgroundColor: accentSoftColor ?? theme.colors.primarySoft,
        }
      : styles.cityRowSelected
    : undefined;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onSelect}
      style={[styles.cityRow, selectedStyle]}
    >
      <Text style={styles.cityName}>{cityName}</Text>
      <MaterialCommunityIcons
        name={selected ? "check-circle" : "chevron-right"}
        size={22}
        color={
          selected
            ? accentColor ?? theme.colors.primaryAccent
            : theme.colors.muted
        }
      />
    </TouchableOpacity>
  );
}

function formatCityName(city: City) {
  const provinceName =
    typeof city.province === "string" ? city.province : city.province?.name;
  return provinceName ? `${city.name}, ${provinceName}` : city.name;
}

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.surface,
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  headerButton: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.sm,
  },
  titleSection: {
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.heading,
    fontWeight: "700",
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.body,
  },
  searchContainer: {
    marginBottom: theme.spacing.lg,
  },
  listLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    marginBottom: theme.spacing.sm,
  },
  cityRow: {
    alignItems: "center",
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  cityRowSelected: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primaryAccent,
  },
  cityName: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  emptyText: {
    color: theme.colors.muted,
    marginTop: theme.spacing.lg,
    textAlign: "center",
  },
  retryText: {
    color: theme.colors.primaryAccent,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  footer: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
}));
