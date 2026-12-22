import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

type Props = {
  name: string;
  isDeleting: boolean;
  onClose: () => void;
  onDelete: () => void;
  tripStatus?: string;
  availableSeats?: number;
  requestStatus?: string;
  isUpdatingStatus: boolean;
  onUpdateStatus: (status: "shopping" | "delivering") => Promise<void>;
};

export function ConversationDrawer({ name, isDeleting, onClose, onDelete, tripStatus,
  availableSeats, requestStatus, isUpdatingStatus, onUpdateStatus }: Props) {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  const [confirming, setConfirming] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState(false);
  const [confirmShopping, setConfirmShopping] = useState(false);
  async function update(action: () => Promise<void>) {
    setPending(true);
    try { await action(); } finally { setPending(false); }
  }
  const busy = pending || isUpdatingStatus;

  return (
    <Modal transparent visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose}
          accessibilityRole="button" accessibilityLabel="Close conversation options" />
        <View style={[styles.drawer, { paddingBottom: Math.max(insets.bottom, 16) }]}
          accessibilityViewIsModal>
          <View style={styles.heading}>
            <View style={styles.headingText}>
              <Text style={styles.title}>Conversation options</Text>
              <Text style={styles.subtitle} numberOfLines={1}>{name}</Text>
            </View>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close"
              hitSlop={10} style={styles.close}>
              <MaterialCommunityIcons name="close" size={24} color={theme.colors.text} />
            </Pressable>
          </View>
          <ScrollView>
          {confirmShopping ? (
            <View style={styles.confirmation}>
              <Text style={styles.title}>Change trip status?</Text>
              <Text style={styles.subtitle}>You cannot accept new orders while the trip is in Shopping status. Continue?</Text>
              <Pressable style={styles.confirmButton} disabled={busy} accessibilityRole="button"
                accessibilityState={{ disabled: busy, busy }}
                onPress={() => void update(async () => {
                  try { await onUpdateStatus("shopping"); } finally { setConfirmShopping(false); }
                })}>
                {busy ? <ActivityIndicator color={theme.colors.onPrimary} /> :
                  <Text style={styles.deleteButtonText}>Change status</Text>}
              </Pressable>
              <Pressable style={styles.cancel} disabled={busy} accessibilityRole="button"
                onPress={() => setConfirmShopping(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </View>
          ) : confirming ? (
            <View style={styles.confirmation}>
              <Text style={styles.title}>Delete conversation?</Text>
              <Text style={styles.subtitle}>This will hide the conversation from your inbox.</Text>
              <Pressable style={styles.deleteButton} onPress={onDelete} disabled={isDeleting}
                accessibilityRole="button" accessibilityState={{ disabled: isDeleting }}>
                {isDeleting ? <ActivityIndicator color={theme.colors.onPrimary} /> :
                  <Text style={styles.deleteButtonText}>Delete</Text>}
              </Pressable>
              <Pressable style={styles.cancel} onPress={() => setConfirming(false)}
                disabled={isDeleting} accessibilityRole="button">
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </View>
          ) : (
            <>
            {(tripStatus || requestStatus) && (
              <Pressable style={styles.option} accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setExpanded(value => !value)}>
                <MaterialCommunityIcons name="sync" size={22} color={theme.colors.primaryAccent} />
                <Text style={styles.optionText}>Update status</Text>
                <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={theme.colors.muted} />
              </Pressable>
            )}
            {expanded && (
            <View>
                {(["shopping", "delivering"] as const).map(status => (
                  <Pressable key={status} style={styles.statusOption} accessibilityRole="button"
                    accessibilityState={{ selected: (!tripStatus || tripStatus.toLowerCase() === status) && (!requestStatus || requestStatus.toLowerCase() === status), disabled: busy }}
                    disabled={busy}
                    onPress={() => {
                      if (status === "shopping" && tripStatus &&
                        tripStatus.trim().toLowerCase() !== "shopping" && (availableSeats ?? 0) > 0) {
                        setConfirmShopping(true);
                      } else {
                        void update(() => onUpdateStatus(status));
                      }
                    }}>
                    <Text style={styles.optionText}>{status[0].toUpperCase() + status.slice(1)}</Text>
                    {(!tripStatus || tripStatus.toLowerCase() === status) && (!requestStatus || requestStatus.toLowerCase() === status) && <MaterialCommunityIcons name="check" size={20} color={theme.colors.requestAccent} />}
                  </Pressable>
                ))}
            </View>
            )}
            <Pressable style={styles.option} onPress={() => setConfirming(true)} accessibilityRole="button">
              <MaterialCommunityIcons name="delete-outline" size={22} color={theme.colors.errorText} />
              <Text style={styles.deleteText}>Delete conversation</Text>
            </Pressable>
            </>
          )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: theme.colors.overlay },
  drawer: { width: "100%", maxHeight: "85%", backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.md },
  heading: { flexDirection: "row", alignItems: "center", paddingVertical: theme.spacing.md,
    borderBottomWidth: 1, borderColor: theme.colors.border },
  headingText: { flex: 1, gap: theme.spacing.xs },
  title: { color: theme.colors.text, fontSize: theme.typography.sectionTitle, fontWeight: "700" },
  subtitle: { color: theme.colors.muted, fontSize: theme.typography.body },
  close: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  option: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md,
    paddingVertical: theme.spacing.lg },
  deleteText: { color: theme.colors.errorText, fontSize: theme.typography.body, fontWeight: "600" },
  optionText: { color: theme.colors.text, fontSize: theme.typography.body, fontWeight: "600" },
  statusOption: { padding: theme.spacing.md, flexDirection: "row", justifyContent: "space-between",
    borderBottomWidth: 1, borderColor: theme.colors.border },
  confirmation: { gap: theme.spacing.md, paddingTop: theme.spacing.lg },
  deleteButton: { backgroundColor: theme.colors.error, borderRadius: theme.radius.sm,
    padding: theme.spacing.md, alignItems: "center" },
  confirmButton: { backgroundColor: theme.colors.primary, borderRadius: theme.radius.sm,
    padding: theme.spacing.md, alignItems: "center" },
  deleteButtonText: { color: theme.colors.onPrimary, fontWeight: "700" },
  cancel: { padding: theme.spacing.md, alignItems: "center" },
  cancelText: { color: theme.colors.text, fontWeight: "600" },
}));
