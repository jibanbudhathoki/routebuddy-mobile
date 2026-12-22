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
};

export function ConversationDrawer({ name, isDeleting, onClose, onDelete }: Props) {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  const [confirming, setConfirming] = useState(false);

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
          {confirming ? (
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
            <Pressable style={styles.option} onPress={() => setConfirming(true)} accessibilityRole="button">
              <MaterialCommunityIcons name="delete-outline" size={22} color={theme.colors.errorText} />
              <Text style={styles.deleteText}>Delete conversation</Text>
            </Pressable>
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
  confirmation: { gap: theme.spacing.md, paddingTop: theme.spacing.lg },
  deleteButton: { backgroundColor: theme.colors.error, borderRadius: theme.radius.sm,
    padding: theme.spacing.md, alignItems: "center" },
  deleteButtonText: { color: theme.colors.onPrimary, fontWeight: "700" },
  cancel: { padding: theme.spacing.md, alignItems: "center" },
  cancelText: { color: theme.colors.text, fontWeight: "600" },
}));
