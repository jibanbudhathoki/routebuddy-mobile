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
import { useUnistyles } from "react-native-unistyles";
import { styles } from "./changeEmailScreen.styles";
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
