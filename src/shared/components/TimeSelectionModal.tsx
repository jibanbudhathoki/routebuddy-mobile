import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

interface TimeSelectionModalProps {
  visible: boolean;
  title: string;
  value: Date;
  onChange: (value: Date) => void;
  onCancel: () => void;
  onConfirm: (value: Date) => void;
}

type TimePart = "hour" | "minute";

export function TimeSelectionModal({
  visible,
  title,
  value,
  onChange,
  onCancel,
  onConfirm,
}: TimeSelectionModalProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const minuteInputRef = useRef<TextInput>(null);
  const wasVisibleRef = useRef(false);
  const [hourText, setHourText] = useState("");
  const [minuteText, setMinuteText] = useState("");
  const [focusedPart, setFocusedPart] = useState<TimePart | null>(null);
  const hour = value.getHours() % 12 || 12;
  const isPm = value.getHours() >= 12;
  const hourValue = hourText === "" ? 12 : Number(hourText);
  const minuteValue = minuteText === "" ? 0 : Number(minuteText);
  const isTimeValid =
    hourValue >= 1 &&
    hourValue <= 12 &&
    minuteValue >= 0 &&
    minuteValue <= 59;

  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      setHourText(String(hour).padStart(2, "0"));
      setMinuteText(String(value.getMinutes()).padStart(2, "0"));
      setFocusedPart(null);
    }
    wasVisibleRef.current = visible;
  }, [visible, hour, value]);

  const handleHourChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 2);
    setHourText(digits);

    const nextHour = Number(digits);
    if (digits !== "" && nextHour >= 1 && nextHour <= 12) {
      const nextValue = new Date(value);
      nextValue.setHours((nextHour % 12) + (isPm ? 12 : 0));
      onChange(nextValue);
    }
  };

  const handleMinuteChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 2);
    setMinuteText(digits);

    const nextMinute = Number(digits);
    if (digits !== "" && nextMinute >= 0 && nextMinute <= 59) {
      const nextValue = new Date(value);
      nextValue.setMinutes(nextMinute);
      onChange(nextValue);
    }
  };

  const handleHourBlur = () => {
    setFocusedPart(null);
    const nextHour = hourText === "" ? 12 : Number(hourText);
    if (nextHour >= 1 && nextHour <= 12) {
      setHourText(String(nextHour).padStart(2, "0"));
      const nextValue = new Date(value);
      nextValue.setHours((nextHour % 12) + (isPm ? 12 : 0));
      onChange(nextValue);
    }
  };

  const handleMinuteBlur = () => {
    setFocusedPart(null);
    const nextMinute = minuteText === "" ? 0 : Number(minuteText);
    if (nextMinute <= 59) {
      setMinuteText(String(nextMinute).padStart(2, "0"));
      const nextValue = new Date(value);
      nextValue.setMinutes(nextMinute);
      onChange(nextValue);
    }
  };

  const selectPeriod = (nextIsPm: boolean) => {
    if (nextIsPm === isPm) {
      return;
    }

    const nextValue = new Date(value);
    nextValue.setHours(nextValue.getHours() + (nextIsPm ? 12 : -12));
    onChange(nextValue);
  };

  const confirm = () => {
    if (!isTimeValid) {
      return;
    }

    const nextValue = new Date(value);
    nextValue.setHours((hourValue % 12) + (isPm ? 12 : 0), minuteValue, 0, 0);
    Keyboard.dismiss();
    onConfirm(nextValue);
  };

  const dismiss = () => {
    Keyboard.dismiss();
    onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={dismiss}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss time selection"
          onPress={dismiss}
          style={styles.backdrop}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
          ]}
        >
          <View style={styles.dragIndicator} />
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={21}
                color={theme.colors.primaryAccent}
              />
            </View>
            <Text style={styles.title}>{title}</Text>
          </View>

          <View style={styles.timeDisplay}>
            <TextInput
              accessibilityLabel="Hour"
              keyboardType="number-pad"
              maxLength={2}
              multiline
              numberOfLines={1}
              onBlur={handleHourBlur}
              onChangeText={handleHourChange}
              onFocus={() => setFocusedPart("hour")}
              onSubmitEditing={() => minuteInputRef.current?.focus()}
              returnKeyType="next"
              scrollEnabled={false}
              selectTextOnFocus
              style={[
                styles.timeInput,
                focusedPart === "hour" && styles.timeInputFocused,
              ]}
              value={hourText}
            />
            <Text style={styles.timeSeparator}>:</Text>
            <TextInput
              ref={minuteInputRef}
              accessibilityLabel="Minute"
              keyboardType="number-pad"
              maxLength={2}
              multiline
              numberOfLines={1}
              onBlur={handleMinuteBlur}
              onChangeText={handleMinuteChange}
              onFocus={() => setFocusedPart("minute")}
              scrollEnabled={false}
              selectTextOnFocus
              style={[
                styles.timeInput,
                focusedPart === "minute" && styles.timeInputFocused,
              ]}
              value={minuteText}
            />
            <View style={styles.periodSelector}>
              {(["AM", "PM"] as const).map((period) => {
                const selected = (period === "PM") === isPm;

                return (
                  <Pressable
                    key={period}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => selectPeriod(period === "PM")}
                    style={[
                      styles.periodButton,
                      selected && styles.periodButtonSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.periodLabel,
                        selected && styles.periodLabelSelected,
                      ]}
                    >
                      {period}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text style={styles.helperText}>
            Enter the time and choose AM or PM.
          </Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={dismiss}
              style={({ pressed }) => [
                styles.actionButton,
                styles.cancelButton,
                pressed && styles.cancelButtonPressed,
              ]}
            >
              <Text style={styles.cancelLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !isTimeValid }}
              disabled={!isTimeValid}
              onPress={confirm}
              style={({ pressed }) => [
                styles.actionButton,
                styles.confirmButton,
                !isTimeValid && styles.actionButtonDisabled,
                pressed && isTimeValid && styles.confirmButtonPressed,
              ]}
            >
              <Text style={styles.confirmLabel}>Done</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  dragIndicator: {
    alignSelf: "center",
    backgroundColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    height: 4,
    marginBottom: theme.spacing.md,
    width: 40,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  headerIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  title: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
  },
  timeDisplay: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.md,
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  timeInput: {
    color: theme.colors.text,
    borderRadius: theme.radius.sm,
    flexShrink: 0,
    fontSize: 36,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    width: 64,
    height: 56,
    overflow: "hidden",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs / 2,
    textAlign: "center",
    textAlignVertical: "center",
  },
  timeInputFocused: {
    backgroundColor: theme.colors.primary,
    color: theme.colors.onPrimary,
  },
  timeSeparator: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: "700",
  },
  periodSelector: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.controlBorder,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    marginLeft: theme.spacing.sm,
    padding: theme.spacing.xs / 2,
  },
  periodButton: {
    alignItems: "center",
    borderRadius: theme.radius.sm - 2,
    minWidth: 42,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  periodButtonSelected: {
    backgroundColor: theme.colors.primary,
  },
  periodLabel: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  periodLabelSelected: {
    color: theme.colors.onPrimary,
  },
  helperText: {
    color: theme.colors.muted,
    fontSize: 12,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  actionButton: {
    alignItems: "center",
    borderRadius: theme.radius.sm,
    flex: 1,
    justifyContent: "center",
    minHeight: 48,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  cancelButton: {
    backgroundColor: theme.colors.primarySoft,
  },
  cancelButtonPressed: {
    opacity: 0.8,
  },
  cancelLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  confirmButton: {
    backgroundColor: theme.colors.primary,
  },
  confirmButtonPressed: {
    backgroundColor: theme.colors.primaryRaised,
  },
  confirmLabel: {
    color: theme.colors.onPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
}));
