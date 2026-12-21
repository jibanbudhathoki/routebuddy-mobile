import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { TripOrder } from "../types/trip";
import { RequesterAvatar } from "./TripOrdersSection";

interface DeliveryProofOrderSelectorProps {
  visible: boolean;
  orders: TripOrder[];
  onClose: () => void;
  onSelectOrder: (order: TripOrder) => void;
}

export function DeliveryProofOrderSelector({
  visible,
  orders,
  onClose,
  onSelectOrder,
}: DeliveryProofOrderSelectorProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close order selector"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.titleGroup}>
              <MaterialCommunityIcons
                name="camera-outline"
                size={21}
                color={theme.colors.text}
              />
              <Text style={styles.title}>Select an order</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close order selector"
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
          <Text style={styles.description}>
            Choose the order this delivery proof belongs to.
          </Text>
          <ScrollView
            contentContainerStyle={styles.orderList}
            showsVerticalScrollIndicator={false}
          >
            {orders.map((order) => (
              <Pressable
                key={order.uid}
                accessibilityRole="button"
                accessibilityLabel={`Submit delivery proof for ${order.requester.name}'s order`}
                onPress={() => onSelectOrder(order)}
                style={({ pressed }) => [
                  styles.orderCard,
                  pressed && styles.orderCardPressed,
                ]}
              >
                <RequesterAvatar
                  name={order.requester.name}
                  photoUrl={order.requester.photoUrl}
                />
                <View style={styles.orderInfo}>
                  <Text numberOfLines={1} style={styles.requesterName}>
                    {order.requester.name}
                  </Text>
                  <Text numberOfLines={1} style={styles.route}>
                    {order.origin} → {order.destination}
                  </Text>
                  {order.stores.length > 0 ? (
                    <Text numberOfLines={1} style={styles.stores}>
                      {order.stores.join(", ")}
                    </Text>
                  ) : null}
                </View>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={20}
                  color={theme.colors.muted}
                />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.text,
    opacity: 0.4,
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    maxHeight: "75%",
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    height: 5,
    marginBottom: theme.spacing.md,
    width: 40,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  titleGroup: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  title: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  closeButton: {
    alignItems: "center",
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  description: {
    color: theme.colors.muted,
    fontSize: theme.typography.bodySmall,
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  orderList: {
    gap: theme.spacing.xs,
    paddingBottom: theme.spacing.sm,
  },
  orderCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 68,
    padding: theme.spacing.sm,
  },
  orderCardPressed: {
    backgroundColor: theme.colors.primarySoft,
  },
  orderInfo: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  requesterName: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  route: {
    color: theme.colors.muted,
    fontSize: 12,
  },
  stores: {
    color: theme.colors.muted,
    fontSize: 11,
  },
}));
