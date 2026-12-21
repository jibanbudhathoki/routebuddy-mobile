import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { DateSelectionScreen } from "../../../shared/components/DateSelectionScreen";

interface OfferDeliveryDateTimePickerProps {
  value: Date;
  minimumDate: Date;
  maximumDate?: Date;
  onChange: (value: Date) => void;
}

export function OfferDeliveryDateTimePicker({
  value,
  minimumDate,
  maximumDate,
  onChange,
}: OfferDeliveryDateTimePickerProps) {
  const { theme } = useUnistyles();
  const [isPickerVisible, setPickerVisible] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Proposed latest delivery</Text>
      <View style={styles.dateTimeRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setPickerVisible(true)}
          style={styles.dateTimeButton}
        >
          <MaterialCommunityIcons
            name="calendar-outline"
            size={18}
            color={theme.colors.text}
          />
          <Text style={styles.dateTimeText}>{value.toLocaleDateString()}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setPickerVisible(true)}
          style={styles.dateTimeButton}
        >
          <MaterialCommunityIcons
            name="clock-outline"
            size={18}
            color={theme.colors.text}
          />
          <Text style={styles.dateTimeText}>
            {value.toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
            })}
          </Text>
        </Pressable>
      </View>
      {isPickerVisible ? (
        <Modal
          animationType="slide"
          visible
          onRequestClose={() => setPickerVisible(false)}
        >
          <DateSelectionScreen
            headerTitle="Proposed Delivery"
            title="Proposed latest delivery"
            subtitle="Choose when you can deliver this request."
            initialDate={value}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            includeTime
            timeLabel="Delivery time"
            onContinue={(date) => {
              if (date) onChange(date);
              setPickerVisible(false);
            }}
            onClose={() => setPickerVisible(false)}
          />
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    gap: theme.spacing.xs,
  },
  label: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  dateTimeRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  dateTimeButton: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: 48,
    paddingHorizontal: theme.spacing.sm,
  },
  dateTimeText: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "600",
  },
}));
