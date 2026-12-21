import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { RequestAction } from "../types/requestOffer";
import type { RequestDeliveryStatus } from "../types/request";

const statusOptions: Array<{
  status: RequestDeliveryStatus;
  label: string;
}> = [
  { status: "shopping", label: "Shopping" },
  { status: "delivering", label: "Delivering" },
  { status: "delivered", label: "Delivered" },
];

interface RequestStatusOptionsSheetProps {
  visible: boolean;
  currentStatus: string;
  isUpdating: boolean;
  respondingAction?: RequestAction;
  pendingStatus?: RequestDeliveryStatus;
  onClose: () => void;
  onSelectStatus: (status: RequestDeliveryStatus) => void;
  onRespondToOrder: (action: RequestAction) => void;
}

export function RequestStatusOptionsSheet({
  visible,
  currentStatus,
  isUpdating,
  respondingAction,
  pendingStatus,
  onClose,
  onSelectStatus,
  onRespondToOrder,
}: RequestStatusOptionsSheetProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const [isStatusExpanded, setIsStatusExpanded] = useState(false);
  const canRespond = currentStatus.toLowerCase() === "open";
  const isResponding = Boolean(respondingAction);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent={Platform.OS === "android"}
      navigationBarTranslucent={Platform.OS === "android"}
      onRequestClose={onClose}
      onShow={() => setIsStatusExpanded(false)}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close order options"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, theme.spacing.xl) },
          ]}
        >
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={styles.title}>Order Options</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close order options"
              onPress={onClose}
              style={styles.closeButton}
            >
              <MaterialCommunityIcons
                name="close"
                size={21}
                color={theme.colors.text}
              />
            </Pressable>
          </View>
          {canRespond ? (
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Accept order"
                accessibilityState={{ disabled: isResponding }}
                disabled={isResponding}
                onPress={() => onRespondToOrder("accept")}
                style={[
                  styles.acceptButton,
                  isResponding && styles.disabledButton,
                ]}
              >
                {respondingAction === "accept" ? (
                  <ActivityIndicator
                    size="small"
                    color={theme.colors.onPrimary}
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="check"
                    size={16}
                    color={theme.colors.onPrimary}
                  />
                )}
                <Text style={styles.acceptText}>
                  {respondingAction === "accept" ? "Accepting..." : "Accept"}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reject order"
                accessibilityState={{ disabled: isResponding }}
                disabled={isResponding}
                onPress={() => onRespondToOrder("reject")}
                style={[
                  styles.rejectButton,
                  isResponding && styles.disabledButton,
                ]}
              >
                {respondingAction === "reject" ? (
                  <ActivityIndicator size="small" color={theme.colors.error} />
                ) : (
                  <MaterialCommunityIcons
                    name="close"
                    size={16}
                    color={theme.colors.error}
                  />
                )}
                <Text style={styles.rejectText}>
                  {respondingAction === "reject" ? "Rejecting..." : "Reject"}
                </Text>
              </Pressable>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              expanded: isStatusExpanded,
              disabled: isUpdating,
            }}
            disabled={isUpdating}
            onPress={() => setIsStatusExpanded((expanded) => !expanded)}
            style={styles.dropdown}
          >
            <View style={styles.statusIcon}>
              <MaterialCommunityIcons
                name="truck-check-outline"
                size={19}
                color={theme.colors.text}
              />
            </View>
            <View style={styles.dropdownCopy}>
              <Text style={styles.dropdownTitle}>Update Request Status</Text>
              <Text style={styles.dropdownValue}>
                {formatStatus(currentStatus)}
              </Text>
            </View>
            <MaterialCommunityIcons
              name={isStatusExpanded ? "chevron-up" : "chevron-down"}
              size={21}
              color={theme.colors.muted}
            />
          </Pressable>
          {isStatusExpanded
            ? statusOptions.map(({ status, label }) => {
                const selected = currentStatus.toLowerCase() === status;
                const isPending = isUpdating && pendingStatus === status;
                return (
                  <Pressable
                    key={status}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected,
                      disabled: isUpdating || selected,
                      busy: isPending,
                    }}
                    disabled={isUpdating || selected}
                    onPress={() => onSelectStatus(status)}
                    style={[
                      styles.statusOption,
                      selected && styles.selectedOption,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusOptionLabel,
                        selected && styles.selectedLabel,
                      ]}
                    >
                      {label}
                    </Text>
                    {isPending ? (
                      <MaterialCommunityIcons
                        name="loading"
                        size={18}
                        color={theme.colors.text}
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name={selected ? "check-circle" : "chevron-right"}
                        size={18}
                        color={
                          selected
                            ? theme.colors.primaryAccent
                            : theme.colors.muted
                        }
                      />
                    )}
                  </Pressable>
                );
              })
            : null}
        </View>
      </View>
    </Modal>
  );
}

function formatStatus(status: string) {
  return status.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );
}

const styles = StyleSheet.create((theme) => ({
  overlay: {
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    paddingBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  grabber: {
    alignSelf: "center",
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    height: 4,
    marginBottom: theme.spacing.sm,
    width: 40,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 40,
  },
  title: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  closeButton: {
    alignItems: "center",
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  actions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  acceptButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    height: 44,
    justifyContent: "center",
  },
  acceptText: {
    color: theme.colors.onPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  rejectButton: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    height: 44,
    justifyContent: "center",
  },
  rejectText: {
    color: theme.colors.error,
    fontSize: 12,
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.65,
  },
  dropdown: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
    minHeight: 64,
    padding: theme.spacing.sm,
  },
  statusIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  dropdownCopy: {
    flex: 1,
    gap: 3,
  },
  dropdownTitle: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "700",
  },
  dropdownValue: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  statusOption: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 48,
    paddingHorizontal: theme.spacing.sm,
  },
  selectedOption: {
    backgroundColor: theme.colors.primarySoft,
  },
  statusOptionLabel: {
    color: theme.colors.text,
    fontSize: 12,
  },
  selectedLabel: {
    color: theme.colors.text,
    fontWeight: "700",
  },
}));
