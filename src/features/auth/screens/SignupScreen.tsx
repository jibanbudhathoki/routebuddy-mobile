import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { Button } from "../../../shared/components/Button";
import { TextField } from "../../../shared/components/TextField";
import { PageLink } from "../../pages/components/PageLink";
import { pageSlugs } from "../../pages/utils/pageRoutes";
import { AuthFooter } from "../components/AuthFooter";
import { WelcomeHero } from "../components/WelcomeHero";
import { EmailVerificationModal } from "../components/EmailVerificationModal";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { SignupPasswordField } from "../components/SignupPasswordField";
import { useGoogleSignIn } from "../hooks/useGoogleSignIn";
import { authService } from "../services/auth.service";
import { signUpSchema } from "../validations/auth";
import { StyleSheet } from "react-native-unistyles";

type SignupScreenProps = {
  onEmailVerified: () => void;
  onAuthenticated: () => void;
  onLogIn: () => void;
};

export function SignupScreen({
  onEmailVerified,
  onAuthenticated,
  onLogIn,
}: SignupScreenProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string>();
  const [verificationEmail, setVerificationEmail] = useState<string>();
  const [verificationEmailSent, setVerificationEmailSent] = useState(true);
  const [isVerificationVisible, setIsVerificationVisible] = useState(false);
  const googleSignIn = useGoogleSignIn();

  const validation = signUpSchema.safeParse({
    fullName,
    email,
    password,
    confirmPassword,
  });
  const fieldErrors = validation.success
    ? {}
    : validation.error.issues.reduce<Record<string, string>>((errors, issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && !errors[field]) {
          errors[field] = issue.message;
        }
        return errors;
      }, {});

  async function handleCreateAccount() {
    setSubmitted(true);
    setRequestError(undefined);

    if (
      !validation.success ||
      !acceptedTerms ||
      isSubmitting ||
      googleSignIn.isSubmitting
    ) {
      return;
    }

    setIsSubmitting(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response = await authService.signUp({
        email: normalizedEmail,
        fullName: fullName.trim(),
        password,
        confirmPassword,
        termsAccepted: acceptedTerms,
        platform: Platform.OS,
      });
      setVerificationEmailSent(response.data.otpSent ?? true);
      setVerificationEmail(normalizedEmail);
      setIsVerificationVisible(true);
    } catch (error) {
      setRequestError(
        error instanceof Error
          ? error.message
          : "We couldn't create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <EmailVerificationModal
        email={verificationEmail ?? ""}
        emailSent={verificationEmailSent}
        visible={isVerificationVisible}
        onResent={() => setVerificationEmailSent(true)}
        onVerified={() => {
          setIsVerificationVisible(false);
          onEmailVerified();
        }}
      />
      <View style={styles.keyboardView}>
        <KeyboardAwareScrollView
          bottomOffset={16}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <WelcomeHero variant="flat" />

          <View style={styles.bottomSheet}>
            <View style={styles.header}>
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.description}>
                Join your community and start helping your neighbours.
              </Text>
            </View>

            <View style={styles.form}>
              <TextField
                leftElement={
                  <MaterialCommunityIcons
                    name="account-outline"
                    size={24}
                    color={styles.icon.color}
                    style={styles.inputIcon}
                  />
                }
                placeholder="Full Name"
                autoCapitalize="words"
                error={submitted ? fieldErrors.fullName : undefined}
                onChangeText={setFullName}
                value={fullName}
              />
              <TextField
                leftElement={
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={24}
                    color={styles.icon.color}
                    style={styles.inputIcon}
                  />
                }
                placeholder="Email address"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                error={submitted ? fieldErrors.email : undefined}
                onChangeText={setEmail}
                value={email}
              />
              <SignupPasswordField
                placeholder="Password"
                value={password}
                visible={showPassword}
                error={submitted ? fieldErrors.password : undefined}
                onChangeText={setPassword}
                onToggle={() => setShowPassword((current) => !current)}
              />
              <SignupPasswordField
                placeholder="Confirm password"
                value={confirmPassword}
                visible={showConfirmPassword}
                error={submitted ? fieldErrors.confirmPassword : undefined}
                onChangeText={setConfirmPassword}
                onToggle={() => setShowConfirmPassword((current) => !current)}
              />

              <View style={styles.termsRow}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel="I agree to the Terms and Conditions and Privacy Policy"
                  accessibilityState={{ checked: acceptedTerms }}
                  onPress={() => {
                    setAcceptedTerms((current) => !current);
                    setRequestError(undefined);
                  }}
                  style={styles.checkbox}
                >
                  <MaterialCommunityIcons
                    name={acceptedTerms ? "checkbox-marked-outline" : "checkbox-blank-outline"}
                    size={27}
                    color={styles.termsIcon.color}
                  />
                </Pressable>
                <View style={styles.agreement}>
                  <Text style={styles.termsText}>I agree to the</Text>
                  <PageLink slug={pageSlugs.terms}>Terms and Conditions</PageLink>
                  <Text style={styles.termsText}>and</Text>
                  <PageLink slug={pageSlugs.privacy}>Privacy Policy</PageLink>
                </View>
              </View>
              {submitted && !acceptedTerms ? (
                <Text accessibilityRole="alert" style={styles.requestError}>
                  Please accept the Terms and Conditions and Privacy Policy.
                </Text>
              ) : null}

              {requestError ? (
                <Text accessibilityRole="alert" style={styles.requestError}>
                  {requestError}
                </Text>
              ) : null}
              <Button
                title="Create Account"
                loading={isSubmitting}
                disabled={googleSignIn.isSubmitting}
                onPress={handleCreateAccount}
              />

              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              {googleSignIn.error ? (
                <Text accessibilityRole="alert" style={styles.requestError}>
                  {googleSignIn.error}
                </Text>
              ) : null}
              <GoogleSignInButton
                loading={googleSignIn.isSubmitting}
                onPress={async () => {
                  if (await googleSignIn.signIn()) {
                    onAuthenticated();
                  }
                }}
              />
            </View>

            <AuthFooter
              prompt="Already have an account?"
              link="Log in"
              onPress={onLogIn}
            />
          </View>
        </KeyboardAwareScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    backgroundColor: theme.colors.surface,
    flex: 1,
  },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  bottomSheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    marginTop: -32,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl * 2,
  },
  header: { marginBottom: theme.spacing.lg },
  title: { 
    color: theme.colors.text, 
    fontSize: 27, 
    fontWeight: "700" 
  },
  description: {
    color: theme.colors.muted,
    fontSize: 15,
    marginTop: theme.spacing.xs,
  },
  form: { gap: theme.spacing.md },
  icon: { color: theme.colors.text },
  inputIcon: { marginRight: theme.spacing.sm },
  termsRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  checkbox: {
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    width: 44,
    marginLeft: -8,
  },
  termsIcon: { color: theme.colors.text },
  agreement: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: theme.spacing.xs,
  },
  termsText: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 22,
  },
  dividerContainer: {
    alignItems: "center",
    flexDirection: "row",
    marginVertical: theme.spacing.xs,
  },
  dividerLine: { 
    backgroundColor: theme.colors.border, 
    flex: 1, 
    height: 1 
  },
  dividerText: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: theme.spacing.md,
  },
  requestError: {
    color: theme.colors.error,
    fontSize: 14,
    lineHeight: 20,
  },
}));
