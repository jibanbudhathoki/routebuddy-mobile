import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { DateSelectionCalendar } from "../../../shared/components/DateSelectionCalendar";
import { formatLocalDate } from "../../../shared/utils/dateFormat";
import { HomeFilterDropdown } from "./HomeFilterDropdown";
import type { HomeFilterOption } from "../types/homeFilters";
import { parseFilterDate } from "../utils/homeFilterOptions";

type DateRangeBoundary = "from" | "to";

export interface HomeFilterValues {
  origin: string;
  destination: string;
  store: string;
  dateFrom: string;
  dateTo: string;
}

interface HomeFiltersModalProps {
  visible: boolean;
  originOptions: HomeFilterOption[];
  destinationOptions: HomeFilterOption[];
  storeOptions: HomeFilterOption[];
  isLoadingOptions: boolean;
  optionsError: string | null;
  onRetryOptions: () => void;
  values: HomeFilterValues;
  onApply: (values: HomeFilterValues) => void;
  onClose: () => void;
}

export function HomeFiltersModal({
  visible,
  originOptions,
  destinationOptions,
  storeOptions,
  isLoadingOptions,
  optionsError,
  onRetryOptions,
  values,
  onApply,
  onClose,
}: HomeFiltersModalProps) {
  const { theme } = useUnistyles();
  const [draft, setDraft] = useState(values);
  const [expandedPicker, setExpandedPicker] = useState<
    "origin" | "destination" | "store" | null
  >(null);
  const [dateRangeBoundary, setDateRangeBoundary] =
    useState<DateRangeBoundary | null>(null);
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  useEffect(() => {
    if (visible) {
      setDraft(values);
      setExpandedPicker(null);
      setDateRangeBoundary(null);
    }
  }, [
    values.dateFrom,
    values.dateTo,
    values.destination,
    values.origin,
    values.store,
    visible,
  ]);

  const close = () => {
    setExpandedPicker(null);
    setDateRangeBoundary(null);
    onClose();
  };

  const openDatePicker = (boundary: DateRangeBoundary) => {
    if (dateRangeBoundary === boundary) {
      setDateRangeBoundary(null);
      return;
    }

    const value = boundary === "from" ? draft.dateFrom : draft.dateTo;
    const selectedDate = parseFilterDate(value);
    setCurrentCalendarDate(
      selectedDate
        ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
        : new Date(),
    );
    setExpandedPicker(null);
    setDateRangeBoundary(boundary);
  };

  const selectRangeDate = (date: Date) => {
    if (!dateRangeBoundary) return;
    const value = formatLocalDate(date);
    setDraft((current) =>
      dateRangeBoundary === "from"
        ? { ...current, dateFrom: value }
        : { ...current, dateTo: value },
    );
    setDateRangeBoundary(null);
  };

  const clearAll = () => {
    const cleared = {
      origin: "",
      destination: "",
      store: "",
      dateFrom: "",
      dateTo: "",
    };
    setDraft(cleared);
    onApply(cleared);
    setExpandedPicker(null);
    close();
  };

  const apply = () => {
    onApply(draft);
    close();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoiding}
      >
        <SafeAreaView
          edges={["top", "left", "right", "bottom"]}
          style={styles.screen}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close filters"
              onPress={close}
              hitSlop={8}
              style={styles.closeButton}
            >
              <MaterialCommunityIcons
                name="close"
                size={23}
                color={theme.colors.text}
              />
            </Pressable>
          </View>

          <ScrollView
            style={styles.fields}
            contentContainerStyle={styles.fieldsContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {isLoadingOptions ? (
              <Text style={styles.lookupInfo}>
                Loading city and store options...
              </Text>
            ) : optionsError ? (
              <View style={styles.lookupError}>
                <Text style={styles.lookupErrorText}>{optionsError}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onRetryOptions}
                  style={styles.lookupRetryButton}
                >
                  <Text style={styles.lookupRetryText}>Try again</Text>
                </Pressable>
              </View>
            ) : null}
            <HomeFilterDropdown
              label="Origin city"
              placeholder="All origin cities"
              options={originOptions}
              value={draft.origin}
              expanded={expandedPicker === "origin"}
              onToggle={() => {
                setDateRangeBoundary(null);
                setExpandedPicker((current) =>
                  current === "origin" ? null : "origin",
                );
              }}
              onSelect={(origin) => {
                setDraft((current) => ({ ...current, origin }));
                setExpandedPicker(null);
              }}
            />

            <HomeFilterDropdown
              label="Destination city"
              placeholder="All destination cities"
              options={destinationOptions}
              value={draft.destination}
              expanded={expandedPicker === "destination"}
              onToggle={() => {
                setDateRangeBoundary(null);
                setExpandedPicker((current) =>
                  current === "destination" ? null : "destination",
                );
              }}
              onSelect={(destination) => {
                setDraft((current) => ({ ...current, destination }));
                setExpandedPicker(null);
              }}
            />

            <HomeFilterDropdown
              label="Store"
              placeholder="All stores"
              options={storeOptions}
              value={draft.store}
              expanded={expandedPicker === "store"}
              onToggle={() => {
                setDateRangeBoundary(null);
                setExpandedPicker((current) =>
                  current === "store" ? null : "store",
                );
              }}
              onSelect={(store) => {
                setDraft((current) => ({ ...current, store }));
                setExpandedPicker(null);
              }}
            />

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Date range</Text>
              <View style={styles.dateRangeRow}>
                {(["from", "to"] as const).map((boundary) => {
                  const dateValue =
                    boundary === "from" ? draft.dateFrom : draft.dateTo;
                  const selectedDate = parseFilterDate(dateValue);
                  const label = boundary === "from" ? "From" : "To";

                  return (
                    <View key={boundary} style={styles.dateRangeField}>
                      <Text style={styles.dateRangeLabel}>{label}</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                          selectedDate
                            ? `${label} ${selectedDate.toLocaleDateString()}`
                            : `Choose ${label.toLowerCase()} date`
                        }
                        onPress={() => openDatePicker(boundary)}
                        style={styles.dateButton}
                      >
                        <MaterialCommunityIcons
                          name="calendar-outline"
                          size={18}
                          color={theme.colors.text}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.dateText,
                            !selectedDate && styles.datePlaceholder,
                          ]}
                        >
                          {selectedDate
                            ? selectedDate.toLocaleDateString()
                            : "Choose date"}
                        </Text>
                      </Pressable>
                      {dateValue ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Clear ${label.toLowerCase()} date`}
                          onPress={() =>
                            setDraft((current) => ({
                              ...current,
                              [boundary === "from" ? "dateFrom" : "dateTo"]:
                                "",
                            }))
                          }
                        >
                          <Text style={styles.clearDateText}>Clear</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })}
              </View>
              {dateRangeBoundary ? (
                <DateSelectionCalendar
                  currentDate={currentCalendarDate}
                  selectedDate={parseFilterDate(
                    dateRangeBoundary === "from"
                      ? draft.dateFrom
                      : draft.dateTo,
                  )}
                  minimumDate={
                    dateRangeBoundary === "to"
                      ? parseFilterDate(draft.dateFrom) ?? undefined
                      : undefined
                  }
                  maximumDate={
                    dateRangeBoundary === "from"
                      ? parseFilterDate(draft.dateTo) ?? undefined
                      : undefined
                  }
                  allowPastDates
                  accentColor={theme.colors.primaryAccent}
                  onSelectDate={selectRangeDate}
                  onChangeMonth={(amount) =>
                    setCurrentCalendarDate(
                      (current) =>
                        new Date(
                          current.getFullYear(),
                          current.getMonth() + amount,
                          1,
                        ),
                    )
                  }
                  onChangeYear={(amount) =>
                    setCurrentCalendarDate(
                      (current) =>
                        new Date(
                          current.getFullYear() + amount,
                          current.getMonth(),
                          1,
                        ),
                    )
                  }
                />
              ) : null}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              onPress={clearAll}
              style={[styles.footerButton, styles.clearButton]}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={apply}
              style={[styles.footerButton, styles.applyButton]}
            >
              <Text style={styles.applyButtonText}>Apply</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  keyboardAvoiding: {
    flex: 1,
  },
  screen: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  header: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 58,
    paddingHorizontal: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  closeButton: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  fields: {
    flex: 1,
  },
  fieldsContent: {
    gap: theme.spacing.lg,
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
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
  lookupInfo: {
    color: theme.colors.muted,
    fontSize: 13,
  },
  lookupError: {
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  lookupErrorText: {
    color: theme.colors.error,
    fontSize: 13,
    textAlign: "center",
  },
  lookupRetryButton: {
    padding: theme.spacing.xs,
  },
  lookupRetryText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  dateRangeRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  dateRangeField: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  dateRangeLabel: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  dateButton: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    height: 48,
    paddingHorizontal: theme.spacing.sm,
  },
  dateText: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 14,
  },
  datePlaceholder: {
    color: theme.colors.muted,
  },
  clearDateText: {
    color: theme.colors.muted,
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: theme.spacing.xs,
    textAlign: "right",
  },
  footer: {
    backgroundColor: theme.colors.background,
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  footerButton: {
    alignItems: "center",
    borderRadius: theme.radius.sm,
    flex: 1,
    justifyContent: "center",
    minHeight: 48,
  },
  clearButton: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
  },
  applyButton: {
    backgroundColor: theme.colors.primary,
  },
  clearButtonText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  applyButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
}));
