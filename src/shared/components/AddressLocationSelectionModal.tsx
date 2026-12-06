import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SkeletonBlock } from "./SkeletonLoader";
import { SearchBar } from "./SearchBar";
import type { LocationOption } from "../location/types/location";
import { getTopSafeAreaInset } from "../utils/safeArea";

interface AddressLocationSelectionModalProps {
  visible: boolean;
  topInset: number;
  title: string;
  options: LocationOption[];
  isLoading: boolean;
  onClose: () => void;
  onSelect: (option: LocationOption) => void;
}

export function AddressLocationSelectionModal({
  visible,
  topInset,
  title,
  options,
  isLoading,
  onClose,
  onSelect,
}: AddressLocationSelectionModalProps) {
  const { theme } = useUnistyles();
  const [searchQuery, setSearchQuery] = useState("");
  const searchableLabel = title.toLowerCase().replace(/^select\s+/, "");
  const filteredOptions = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return options;
    return options.filter((option) =>
      `${option.name} ${option.subtitle ?? ""}`
        .toLocaleLowerCase()
        .includes(query),
    );
  }, [options, searchQuery]);

  useEffect(() => {
    if (visible) setSearchQuery("");
  }, [title, visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View
        style={[
          styles.container,
          { paddingTop: getTopSafeAreaInset(topInset) },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity style={styles.headerButton} onPress={onClose}>
            <MaterialCommunityIcons
              name="close"
              size={28}
              color={theme.colors.text}
            />
          </TouchableOpacity>
        </View>
        <SearchBar
          accessibilityLabel={`Search ${searchableLabel}`}
          containerStyle={styles.searchBar}
          onChangeText={setSearchQuery}
          placeholder={`Search ${searchableLabel}`}
          value={searchQuery}
        />
        {isLoading ? (
          <View style={styles.optionsContent}>
            {Array.from({ length: 6 }, (_, index) => (
              <View key={index} style={styles.optionSkeleton}>
                <SkeletonBlock width="56%" height={16} />
                <SkeletonBlock width="34%" height={12} />
              </View>
            ))}
          </View>
        ) : (
          <FlatList
            data={filteredOptions}
            keyExtractor={(option) => option.uid}
            contentContainerStyle={[
              styles.optionsContent,
              filteredOptions.length === 0 && styles.emptyContent,
            ]}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {searchQuery.trim()
                  ? `No matching ${searchableLabel} found.`
                  : `No ${searchableLabel} options are available.`}
              </Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.optionItem}
                onPress={() => onSelect(item)}
              >
                <Text style={styles.optionNameText}>{item.name}</Text>
                {item.subtitle ? (
                  <Text style={styles.optionSubtitleText}>{item.subtitle}</Text>
                ) : null}
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </Modal>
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
    paddingHorizontal: theme.spacing.md,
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
  searchBar: {
    marginBottom: theme.spacing.sm,
    marginHorizontal: theme.spacing.md,
  },
  optionsContent: {
    padding: theme.spacing.md,
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyText: {
    color: theme.colors.muted,
    fontSize: 16,
    textAlign: "center",
  },
  optionItem: {
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  optionSkeleton: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
  },
  optionNameText: {
    fontSize: 16,
    color: theme.colors.text,
    fontWeight: "bold",
    marginBottom: 4,
  },
  optionSubtitleText: {
    fontSize: 14,
    color: theme.colors.muted,
  },
}));
