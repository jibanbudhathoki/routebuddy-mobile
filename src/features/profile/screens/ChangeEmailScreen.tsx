import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { SafeAreaView } from "react-native-safe-area-context";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";

import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import { ChangeEmailHeader } from "../components/ChangeEmailHeader";
import { ChangeEmailVerificationStep } from "../components/ChangeEmailVerificationStep";
import { useProfile } from "../hooks/useProfile";
import { useChangeEmail } from "../hooks/useSecurity";
import { changeEmailSchema } from "../validations/security.schema";

export function ChangeEmailScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const {
    profile,
    isLoading: isProfileLoading,
    error: profileError,
    refetch,
  } = useProfile();
  const {
    step,
    pendingEmail,
    isRequesting,
    isVerifying,
    countdown,
    requestEmailChange,
    resendVerificationCode,
    verifyEmailChange,
    editEmail,
  } = useChangeEmail(() => {
    refetch();
  });

  // Step 1 State
  const [newEmail, setNewEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const currentEmail = profile?.email ?? "";

  // Handle Step 1 Submit
  const handleRequestCode = async () => {
    setEmailTouched(true);

    if (newEmail.trim().toLowerCase() === currentEmail.trim().toLowerCase()) {
      setEmailError("New email must be different from your current email.");
      return;
    }

    const result = changeEmailSchema.safeParse({ email: newEmail.trim() });
    if (!result.success) {
      setEmailError(result.error.issues[0]?.message || "Invalid email address");
      return;
    }

    setEmailError("");
    await requestEmailChange({ email: result.data.email });
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ChangeEmailHeader
          title={step === "request" ? "Change Email" : "Verify New Email"}
          onBack={() => {
            if (step === "verify") {
              editEmail();
            } else {
              router.back();
            }
          }}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {!profile ? (
            isProfileLoading ? (
              <SkeletonLoader variant="form" rows={3} />
            ) : (
              <View style={styles.profileState}>
                <Text style={styles.profileStateText}>
                  {profileError ?? "Profile information is unavailable."}
                </Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => void refetch()}
                >
                  <Text style={styles.profileRetryText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            )
          ) : step === "request" ? (
            /* STEP 1: REQUEST EMAIL CHANGE */
            <>
              {/* Compact Security Badge */}
              <View style={styles.introSection}>
                <View style={styles.introBadge}>
                  <MaterialCommunityIcons
                    name="email-sync-outline"
                    size={18}
                    color={theme.colors.primaryAccent}
                  />
                  <Text style={styles.introBadgeText}>Email Settings</Text>
                </View>
                <Text style={styles.introSubtitle}>
                  Update the email address associated with your RouteBuddy account.
                </Text>
              </View>

              {/* Current Email Display */}
              <View style={styles.currentEmailCard}>
                <View style={styles.currentEmailHeader}>
                  <Text style={styles.fieldLabel}>CURRENT EMAIL</Text>
                  <View style={styles.verifiedBadge}>
                    <MaterialCommunityIcons
                      name="check-decagram"
                      size={14}
                      color={theme.colors.success}
                    />
                    <Text style={styles.verifiedBadgeText}>Verified</Text>
                  </View>
                </View>
                <Text style={styles.currentEmailText}>
                  {currentEmail || "Loading..."}
                </Text>
              </View>

              {/* New Email Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>NEW EMAIL ADDRESS</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    emailTouched && emailError
                      ? styles.inputWrapperError
                      : undefined,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={20}
                    color={theme.colors.muted}
                    style={styles.leftIcon}
                  />
                  <TextInput
                    value={newEmail}
                    onChangeText={(val) => {
                      setNewEmail(val);
                      if (emailTouched) {
                        setEmailError("");
                      }
                    }}
                    onBlur={() => setEmailTouched(true)}
                    placeholder="Enter new email address"
                    placeholderTextColor={theme.colors.muted}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoCorrect={false}
                    style={styles.textInput}
                  />
                  {newEmail.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setNewEmail("")}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityRole="button"
                      accessibilityLabel="Clear email"
                    >
                      <MaterialCommunityIcons
                        name="close-circle"
                        size={18}
                        color={theme.colors.muted}
                      />
                    </TouchableOpacity>
                  )}
                </View>
                {emailTouched && emailError ? (
                  <Text style={styles.errorText}>{emailError}</Text>
                ) : null}
              </View>

              {/* Security Hint */}
              <View style={styles.noticeCard}>
                <MaterialCommunityIcons
                  name="shield-check-outline"
                  size={20}
                  color={theme.colors.primaryAccent}
                  style={styles.noticeIcon}
                />
                <Text style={styles.noticeText}>
                  Your current email address will remain active until you confirm
                  the 6-digit code sent to your new email.
                </Text>
              </View>

              {/* Submit Button Step 1 */}
              <View style={styles.buttonContainer}>
                <PrimaryButton
                  title="Send Verification Code"
                  onPress={handleRequestCode}
                  loading={isRequesting}
                  disabled={newEmail.trim().length === 0 || isRequesting}
                />
              </View>
            </>
          ) : (
            <ChangeEmailVerificationStep
              pendingEmail={pendingEmail}
              countdown={countdown}
              isRequesting={isRequesting}
              isVerifying={isVerifying}
              onEditEmail={editEmail}
              onResend={resendVerificationCode}
              onVerify={(code) => void verifyEmailChange({ code })}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.text,
  },
  headerPlaceholder: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    paddingBottom: 60,
    gap: theme.spacing.md,
  },
  profileState: {
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xl,
  },
  profileStateText: {
    color: theme.colors.muted,
    fontSize: 14,
    textAlign: "center",
  },
  profileRetryText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  introSection: {
    alignItems: "flex-start",
    gap: 6,
    marginBottom: theme.spacing.xs,
  },
  introBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.primarySoft,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: theme.radius.sm,
  },
  introBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.colors.primaryAccent,
  },
  introSubtitle: {
    fontSize: 13,
    color: theme.colors.muted,
    lineHeight: 18,
  },
  currentEmailCard: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    gap: 6,
  },
  currentEmailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: theme.colors.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.colors.success,
  },
  currentEmailText: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.text,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.colors.muted,
    letterSpacing: 0.8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    height: 52,
  },
  inputWrapperError: {
    borderColor: theme.colors.error,
  },
  leftIcon: {
    marginRight: theme.spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.text,
    height: "100%",
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.error,
    fontWeight: "500",
    marginTop: 2,
  },
  noticeCard: {
    flexDirection: "row",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    alignItems: "flex-start",
  },
  noticeIcon: {
    marginTop: 1,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.text,
  },
  pendingEmailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  pendingEmailText: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.text,
  },
  editEmailLink: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.primaryAccent,
    textDecorationLine: "underline",
  },
  codeEntryContainer: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: theme.spacing.sm,
    justifyContent: "center",
    position: "relative",
    marginVertical: theme.spacing.md,
  },
  codeCell: {
    alignItems: "center",
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
    flex: 1,
    height: 54,
    justifyContent: "center",
    maxWidth: 50,
  },
  activeCodeCell: {
    borderColor: theme.colors.primaryAccent,
    borderWidth: 2,
  },
  filledCodeCell: {
    borderColor: theme.colors.primaryAccent,
  },
  codeDigit: {
    color: theme.colors.text,
    fontSize: 22,
    fontWeight: "700",
  },
  hiddenInput: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
  },
  resendSection: {
    alignItems: "center",
    gap: 6,
    marginTop: theme.spacing.sm,
  },
  resendHint: {
    fontSize: 13,
    color: theme.colors.muted,
  },
  countdownText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.muted,
  },
  resendButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.primaryAccent,
  },
  buttonContainer: {
    marginTop: theme.spacing.sm,
    paddingBottom: 20,
  },
}));
