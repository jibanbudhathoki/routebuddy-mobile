import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type {
  RequestDetailsResponse,
  SharedRequestDetails,
} from "../types/request";
import {
  formatRequestDate,
  formatRequestMonthDay,
  formatRequestTime,
} from "../utils/requestFormatters";

export type RequestStatusTimestamps = Partial<
  Record<"accepted" | "shopping" | "delivering" | "delivered", string>
>;

const statusSteps = [
  { status: "open", label: "Open", icon: "text-box-outline" },
  { status: "accepted", label: "Accepted", icon: "handshake-outline" },
  { status: "shopping", label: "Shopping", icon: "cart-outline" },
  { status: "delivering", label: "Delivering", icon: "car-outline" },
  { status: "delivered", label: "Delivered", icon: "flag-checkered" },
] as const;

export function RequestStatusTimeline({
  request,
  statusTimestamps,
}: {
  request: RequestDetailsResponse | SharedRequestDetails;
  statusTimestamps?: RequestStatusTimestamps;
}) {
  const { theme } = useUnistyles();
  const currentStep = getCurrentStep(request.status);
  const normalizedStatus = request.status.toLowerCase();
  const updatedAt =
    "updatedAt" in request ? request.updatedAt : undefined;

  return (
    <View>
      <Text style={styles.heading}>Status</Text>
      <View style={styles.card}>
        <View style={styles.steps}>
          {statusSteps.map((step, index) => {
            const isComplete = index < currentStep;
            const isCurrent = index === currentStep;
            const isActive = isComplete || isCurrent;
            const timestamp =
              step.status === "open"
                ? request.createdAt
                : step.status === "delivered" && normalizedStatus === "completed"
                  ? updatedAt ?? statusTimestamps?.delivered
                  : statusTimestamps?.[step.status] ??
                    (isCurrent ? updatedAt : undefined);
            const timeLabel = timestamp
              ? `${step.status === "open" || step.status === "delivered" ? formatRequestMonthDay(timestamp) : formatRequestDate(timestamp)}\n${formatRequestTime(timestamp)}`
              : isCurrent &&
                  index > 0 &&
                  normalizedStatus !== "delivered" &&
                  normalizedStatus !== "completed"
                ? "In progress"
                : "--";
            const isCompletedIntermediateStep =
              isComplete &&
              step.status !== "open" &&
              step.status !== "delivered";

            return (
              <View key={step.label} style={styles.step}>
                <View style={styles.markerRow}>
                  <View
                    style={[
                      styles.marker,
                      isActive && styles.markerActive,
                      isCurrent && styles.markerCurrent,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={step.icon}
                      size={14}
                      color={isActive ? theme.colors.onPrimary : theme.colors.muted}
                    />
                  </View>
                  {index < statusSteps.length - 1 ? (
                    <View
                      style={[
                        styles.connector,
                        isComplete && styles.connectorActive,
                      ]}
                    />
                  ) : null}
                </View>
                <Text style={[styles.stepLabel, isCurrent && styles.currentLabel]}>
                  {step.label}
                </Text>
                {isCompletedIntermediateStep ? (
                  <View style={styles.stepDone}>
                    <MaterialCommunityIcons
                      name="check"
                      size={13}
                      color={theme.colors.request}
                    />
                    <Text style={styles.stepDoneText}>Done</Text>
                  </View>
                ) : (
                  <Text style={styles.stepTime} numberOfLines={2}>
                    {timeLabel}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function getCurrentStep(status: string) {
  switch (status.toLowerCase()) {
    case "accepted":
      return 1;
    case "shopping":
      return 2;
    case "delivering":
      return 3;
    case "delivered":
    case "completed":
      return 4;
    default:
      return 0;
  }
}

const styles = StyleSheet.create((theme) => ({
  heading: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
    marginBottom: theme.spacing.xs,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
  },
  steps: {
    flexDirection: "row",
  },
  step: {
    alignItems: "center",
    flex: 1,
  },
  markerRow: {
    alignItems: "center",
    alignSelf: "stretch",
    flexDirection: "row",
  },
  marker: {
    alignItems: "center",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: 18,
    height: 28,
    justifyContent: "center",
    width: 28,
    zIndex: 1,
  },
  markerActive: {
    backgroundColor: theme.colors.request,
  },
  markerCurrent: {
    borderColor: theme.colors.requestSoft,
    borderWidth: 3,
    height: 32,
    marginLeft: -2,
    marginTop: -2,
    width: 32,
  },
  connector: {
    backgroundColor: theme.colors.border,
    flex: 1,
    height: 2,
    marginLeft: -1,
  },
  connectorActive: {
    backgroundColor: theme.colors.request,
  },
  stepLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    marginTop: theme.spacing.xs,
  },
  currentLabel: {
    color: theme.colors.text,
    fontWeight: "700",
  },
  stepTime: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    lineHeight: 16,
    marginBottom: theme.spacing.sm,
    marginTop: 2,
    textAlign: "center",
  },
  stepDone: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
    justifyContent: "center",
    marginBottom: theme.spacing.sm,
    marginTop: 2,
  },
  stepDoneText: {
    color: theme.colors.request,
    fontSize: theme.typography.caption,
  },
}));
