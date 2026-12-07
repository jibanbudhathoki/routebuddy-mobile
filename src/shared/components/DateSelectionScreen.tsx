import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { getTopSafeAreaInset } from "../utils/safeArea";
import { DateSelectionCalendar } from "./DateSelectionCalendar";
import { PrimaryButton } from "./PrimaryButton";
import { TimeSelectionModal } from "./TimeSelectionModal";

export interface DateSelectionScreenProps {
  headerTitle: string;
  title: string;
  subtitle?: string;
  initialDate?: Date;
  minimumDate?: Date;
  maximumDate?: Date;
  includeTime?: boolean;
  timeLabel?: string;
  onContinue: (date: Date | null) => void;
  onClose: () => void;
  accentColor?: string;
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function DateSelectionHeader({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.headerButton} onPress={onClose}>
        <MaterialCommunityIcons
          name="chevron-left"
          size={32}
          color={theme.colors.text}
        />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity style={styles.headerButton} onPress={onClose}>
        <MaterialCommunityIcons
          name="close"
          size={28}
          color={theme.colors.text}
        />
      </TouchableOpacity>
    </View>
  );
}

function useDateSelection(
  initialDate: Date | undefined,
  includeTime: boolean,
  onContinue: DateSelectionScreenProps["onContinue"],
) {
  const [currentDate, setCurrentDate] = useState(initialDate || new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    initialDate || null,
  );
  const [selectedTime, setSelectedTime] = useState<Date | null>(
    includeTime && initialDate ? initialDate : null,
  );
  const [timeDraft, setTimeDraft] = useState<Date>(initialDate || new Date());
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);

  const changeMonth = (amount: number) => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + amount, 1),
    );
  };

  const changeYear = (amount: number) => {
    setCurrentDate(
      new Date(
        currentDate.getFullYear() + amount,
        currentDate.getMonth(),
        1,
      ),
    );
  };

  const continueWithSelectedDate = () => {
    if (!selectedDate) {
      onContinue(null);
      return;
    }

    if (includeTime) {
      if (!selectedTime) {
        return;
      }

      const selectedDateTime = new Date(selectedDate);
      selectedDateTime.setHours(
        selectedTime.getHours(),
        selectedTime.getMinutes(),
        0,
        0,
      );
      onContinue(selectedDateTime);
      return;
    }

    const now = new Date();
    onContinue(
      new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        now.getHours(),
        now.getMinutes(),
        now.getSeconds(),
        now.getMilliseconds(),
      ),
    );
  };

  return {
    currentDate,
    selectedDate,
    selectedTime,
    timeDraft,
    isTimePickerVisible,
    setSelectedDate,
    setSelectedTime,
    setTimeDraft,
    setTimePickerVisible,
    changeMonth,
    changeYear,
    continueWithSelectedDate,
  };
}

export function DateSelectionScreen({
  headerTitle,
  title,
  subtitle,
  initialDate,
  minimumDate,
  maximumDate,
  includeTime = false,
  timeLabel = "Time",
  onContinue,
  onClose,
  accentColor,
}: DateSelectionScreenProps) {
  const insets = useSafeAreaInsets();
  const {
    currentDate,
    selectedDate,
    selectedTime,
    timeDraft,
    isTimePickerVisible,
    setSelectedDate,
    setSelectedTime,
    setTimeDraft,
    setTimePickerVisible,
    changeMonth,
    changeYear,
    continueWithSelectedDate,
  } = useDateSelection(initialDate, includeTime, onContinue);

  const openTimePicker = () => {
    setTimeDraft(selectedTime ?? new Date());
    setTimePickerVisible(true);
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: insets.bottom,
          paddingTop: getTopSafeAreaInset(insets.top),
        },
      ]}
    >
      <DateSelectionHeader title={headerTitle} onClose={onClose} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleSection}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        <DateSelectionCalendar
          currentDate={currentDate}
          selectedDate={selectedDate}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onSelectDate={setSelectedDate}
          onChangeMonth={changeMonth}
          onChangeYear={changeYear}
          accentColor={accentColor}
        />
        {includeTime ? (
          <View style={styles.timeSelection}>
            <Text style={styles.timeLabel}>{timeLabel}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                selectedTime
                  ? `${timeLabel}: ${formatTime(selectedTime)}`
                  : `Select ${timeLabel.toLowerCase()}`
              }
              onPress={openTimePicker}
              style={({ pressed }) => [
                styles.timeButton,
                pressed && styles.timeButtonPressed,
              ]}
            >
              <MaterialCommunityIcons
                name="clock-outline"
                size={20}
                color={styles.timeIcon.color}
              />
              <Text
                style={[
                  styles.timeValue,
                  !selectedTime && styles.timePlaceholder,
                ]}
              >
                {selectedTime
                  ? formatTime(selectedTime)
                  : `Select ${timeLabel.toLowerCase()}`}
              </Text>
              <MaterialCommunityIcons
                name="chevron-down"
                size={20}
                color={styles.timeIcon.color}
              />
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title="Continue"
          onPress={continueWithSelectedDate}
          disabled={!selectedDate || (includeTime && !selectedTime)}
          style={accentColor ? { backgroundColor: accentColor } : undefined}
        />
      </View>
      {includeTime ? (
        <TimeSelectionModal
          visible={isTimePickerVisible}
          title={`Select ${timeLabel.toLowerCase()}`}
          value={timeDraft}
          onChange={setTimeDraft}
          onCancel={() => setTimePickerVisible(false)}
          onConfirm={(time) => {
            setTimeDraft(time);
            setSelectedTime(time);
            setTimePickerVisible(false);
          }}
        />
      ) : null}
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
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  titleSection: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl,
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
  timeSelection: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  timeLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  timeButton: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 54,
    paddingHorizontal: theme.spacing.md,
  },
  timeButtonPressed: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primaryAccent,
  },
  timeIcon: {
    color: theme.colors.text,
  },
  timeValue: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
  timePlaceholder: {
    color: theme.colors.muted,
    fontWeight: "500",
  },
  footer: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
}));
