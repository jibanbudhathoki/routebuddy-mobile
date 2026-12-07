import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { SearchBar } from "../../../shared/components/SearchBar";
import type { HomeFilterOption } from "../types/homeFilters";

interface HomeFilterDropdownProps {
  label: string;
  placeholder: string;
  options: HomeFilterOption[];
  value: string;
  expanded: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
}

export function HomeFilterDropdown({
  label,
  placeholder,
  options,
  value,
  expanded,
  onToggle,
  onSelect,
}: HomeFilterDropdownProps) {
  const { theme } = useUnistyles();
  const [searchQuery, setSearchQuery] = useState("");
  const selectedLabel = options.find((option) => option.value === value)?.label;
  const filteredOptions = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return options;
    return options.filter((option) =>
      option.label.toLocaleLowerCase().includes(query),
    );
  }, [options, searchQuery]);

  useEffect(() => {
    if (!expanded) setSearchQuery("");
  }, [expanded]);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selectedLabel ?? placeholder}`}
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={styles.dropdown}
      >
        <Text
          numberOfLines={1}
          style={[styles.dropdownText, !selectedLabel && styles.placeholder]}
        >
          {selectedLabel ?? placeholder}
        </Text>
        <MaterialCommunityIcons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.colors.muted}
        />
      </Pressable>
      {expanded ? (
        <View style={styles.dropdownOptions}>
          <SearchBar
            accessibilityLabel={`Search ${label.toLowerCase()}`}
            containerStyle={styles.dropdownSearch}
            onChangeText={setSearchQuery}
            placeholder={`Search ${label.toLowerCase()}`}
            value={searchQuery}
          />
          <ScrollView
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            style={styles.dropdownList}
          >
            {filteredOptions.length ? (
              filteredOptions.map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: option.value === value }}
                  onPress={() => onSelect(option.value)}
                  style={styles.dropdownOption}
                >
                  <Text style={styles.dropdownOptionText}>{option.label}</Text>
                  {option.value === value ? (
                    <MaterialCommunityIcons
                      name="check"
                      size={18}
                      color={theme.colors.primaryAccent}
                    />
                  ) : null}
                </Pressable>
              ))
            ) : (
              <Text style={styles.noOptions}>
                {searchQuery.trim()
                  ? `No matching ${label.toLowerCase()} found`
                  : "No options available"}
              </Text>
            )}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  fieldGroup: {
    gap: theme.spacing.sm,
  },
  label: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  dropdown: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 48,
    paddingHorizontal: theme.spacing.sm,
  },
  dropdownText: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 14,
  },
  placeholder: {
    color: theme.colors.muted,
  },
  dropdownOptions: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    overflow: "hidden",
  },
  dropdownSearch: {
    margin: theme.spacing.sm,
  },
  dropdownList: {
    maxHeight: 180,
  },
  dropdownOption: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 44,
    paddingHorizontal: theme.spacing.sm,
  },
  dropdownOptionText: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 14,
  },
  noOptions: {
    color: theme.colors.muted,
    fontSize: 13,
    padding: theme.spacing.md,
  },
}));
