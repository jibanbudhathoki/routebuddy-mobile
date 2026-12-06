import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { PrimaryButton } from "../../../shared/components/PrimaryButton";
import { styles } from "../screens/changeEmailScreen.styles";

const CODE_LENGTH = 6;

type ChangeEmailVerificationStepProps = {
  pendingEmail: string;
  countdown: number;
  isRequesting: boolean;
  isVerifying: boolean;
  onEditEmail: () => void;
  onResend: () => void;
  onVerify: (code: string) => void;
};

export function ChangeEmailVerificationStep({
  pendingEmail,
  countdown,
  isRequesting,
  isVerifying,
  onEditEmail,
  onResend,
  onVerify,
}: ChangeEmailVerificationStepProps) {
  const { theme } = useUnistyles();
  const [otpCode, setOtpCode] = useState("");
  const otpInputRef = useRef<TextInput>(null);

  useEffect(() => {
    const timer = setTimeout(() => otpInputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <View style={styles.introSection}>
        <View style={styles.introBadge}>
          <MaterialCommunityIcons
            name="email-check-outline"
            size={18}
            color={theme.colors.primaryAccent}
          />
          <Text style={styles.introBadgeText}>Verification Required</Text>
        </View>
        <Text style={styles.introSubtitle}>Enter the 6-digit code sent to:</Text>
        <View style={styles.pendingEmailRow}>
          <Text style={styles.pendingEmailText}>{pendingEmail}</Text>
          <TouchableOpacity
            onPress={onEditEmail}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessibilityRole="button"
            accessibilityLabel="Edit email address"
          >
            <Text style={styles.editEmailLink}>Change</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Pressable
        accessibilityLabel={`Verification code, ${otpCode.length} of ${CODE_LENGTH} digits entered`}
        onPress={() => otpInputRef.current?.focus()}
        style={styles.codeEntryContainer}
      >
        {Array.from({ length: CODE_LENGTH }, (_, index) => {
          const digit = otpCode[index] ?? "";
          const isActive = otpCode.length === index;
          return (
            <View
              key={index}
              style={[
                styles.codeCell,
                isActive && styles.activeCodeCell,
                digit ? styles.filledCodeCell : undefined,
              ]}
            >
              <Text style={styles.codeDigit}>{digit}</Text>
            </View>
          );
        })}
        <TextInput
          ref={otpInputRef}
          accessibilityLabel="Enter the 6-digit verification code"
          autoComplete="one-time-code"
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          onChangeText={(value) =>
            setOtpCode(value.replace(/\D/g, "").slice(0, CODE_LENGTH))
          }
          style={styles.hiddenInput}
          textContentType="oneTimeCode"
          value={otpCode}
        />
      </Pressable>

      <View style={styles.resendSection}>
        <Text style={styles.resendHint}>Didn't receive the email?</Text>
        {countdown > 0 ? (
          <Text style={styles.countdownText}>Resend code in {countdown}s</Text>
        ) : (
          <TouchableOpacity
            onPress={onResend}
            disabled={isRequesting}
            accessibilityRole="button"
            accessibilityLabel="Resend code"
          >
            <Text style={styles.resendButtonText}>
              {isRequesting ? "Sending..." : "Resend Code"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <PrimaryButton
          title="Verify & Update Email"
          onPress={() => onVerify(otpCode)}
          loading={isVerifying}
          disabled={otpCode.length !== CODE_LENGTH || isVerifying}
        />
      </View>
    </>
  );
}
