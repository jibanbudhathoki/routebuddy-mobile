import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { CardForm } from "@stripe/stripe-react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import type { AddPaymentMethodInput } from "../types/paymentMethod.types";

interface AddPaymentMethodFormProps {
  onSubmit: (data: AddPaymentMethodInput) => Promise<unknown> | void;
  isLoading?: boolean;
}

export function AddPaymentMethodForm({
  onSubmit,
  isLoading = false,
}: AddPaymentMethodFormProps) {
  const { theme } = useUnistyles();

  const [holderName, setHolderName] = useState("");
  const [isCardComplete, setIsCardComplete] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState("NP");

  const resetForm = () => {
    setHolderName("");
    setIsCardComplete(false);
    setHasSubmitted(false);
    setNameError(null);
  };

  const handleSubmit = async () => {
    setHasSubmitted(true);
    setNameError(null);

    const cleanName = holderName.trim();
    if (cleanName.length < 2) {
      setNameError("Please enter the name on your card.");
      return;
    }

    if (!isCardComplete) {
      return;
    }

    try {
      await onSubmit({
        holderName: cleanName,
        countryCode,
      });
      resetForm();
    } catch {
      // Error is caught and surfaced via toast in hook
    }
  };

  const isFormValid = isCardComplete && holderName.trim().length >= 2;

  return (
    <KeyboardAwareScrollView
      style={styles.formScroll}
      bottomOffset={theme.spacing.sm}
      extraKeyboardSpace={theme.spacing.lg}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      {/* Name on Card */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Name on card</Text>
        <View
          style={[
            styles.inputWithIcon,
            hasSubmitted && nameError ? styles.inputError : undefined,
          ]}
        >
          <MaterialCommunityIcons
            name="account-outline"
            size={20}
            color={theme.colors.text}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.inputFlex}
            placeholder="e.g. Jane Doe"
            placeholderTextColor={theme.colors.muted}
            value={holderName}
            onChangeText={(text) => {
              setHolderName(text);
              if (nameError) setNameError(null);
            }}
            autoCapitalize="words"
          />
        </View>
        {hasSubmitted && nameError && (
          <Text style={styles.errorText}>{nameError}</Text>
        )}
      </View>

      {/* Stripe CardForm uses separate rows for the card number and expiry/CVC. */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Card details</Text>
        <View
          style={[
            styles.cardFormContainer,
            hasSubmitted && !isCardComplete ? styles.inputError : undefined,
          ]}
        >
          <CardForm
            autofocus={false}
            defaultValues={{ countryCode }}
            onFormComplete={(cardDetails) => {
              setIsCardComplete(cardDetails.complete);
              if (cardDetails.country) {
                setCountryCode(cardDetails.country.toUpperCase());
              }
            }}
            cardStyle={{
              backgroundColor: theme.colors.surface,
              textColor: theme.colors.text,
              placeholderColor: theme.colors.muted,
              textErrorColor: theme.colors.error,
              cursorColor: theme.colors.primaryAccent,
              borderColor: theme.colors.controlBorder,
              borderRadius: theme.radius.sm,
              borderWidth: 1,
              fontSize: 15,
            }}
            style={styles.cardForm}
          />
        </View>
        {hasSubmitted && !isCardComplete && (
          <Text style={styles.errorText}>
            Please enter complete and valid card details.
          </Text>
        )}
      </View>

      {/* Security hint */}
      <View style={styles.securityHintRow}>
        <MaterialCommunityIcons
          name="shield-lock-outline"
          size={18}
          color={theme.colors.text}
        />
        <Text style={styles.securityHintText}>
          Your card details are end-to-end encrypted by Stripe.
        </Text>
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[
          styles.saveButton,
          isLoading || (hasSubmitted && !isFormValid)
            ? styles.buttonDisabled
            : undefined,
        ]}
        onPress={handleSubmit}
        disabled={isLoading}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Save Card"
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={theme.colors.onPrimary} />
        ) : (
          <Text style={styles.saveButtonText}>Save Card</Text>
        )}
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create((theme) => ({
  formScroll: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    alignItems: "stretch",
    flexGrow: 1,
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
    width: "100%",
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.text,
  },
  inputWithIcon: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.controlBorder,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    height: 52,
  },
  inputIcon: {
    marginRight: theme.spacing.sm,
  },
  inputFlex: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.text,
  },
  cardFormContainer: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.controlBorder,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardForm: {
    width: "100%",
    height: 180,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.error,
    fontWeight: "500",
  },
  securityHintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 2,
  },
  securityHintText: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: theme.spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
}));
