import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { styles } from './verifyResetCodeScreen.styles';

import { AppScreen } from '../../../shared/components/AppScreen';
import { Button } from '../../../shared/components/Button';
import { TextField } from '../../../shared/components/TextField';
import { useResetPassword } from '../hooks/useResetPassword';

type VerifyResetCodeScreenProps = {
  email: string;
  onBack: () => void;
  onResetSuccess: () => void;
};

const codeLength = 6;

export function VerifyResetCodeScreen({
  email,
  onBack,
  onResetSuccess,
}: VerifyResetCodeScreenProps) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const codeInputRef = useRef<TextInput>(null);
  const { clearFieldError, errors, isSubmitting, resetPassword } =
    useResetPassword(email);

  async function handleResetPassword() {
    if (await resetPassword(code, password, confirmPassword)) {
      onResetSuccess();
    }
  }

  return (
    <AppScreen>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={onBack}
          style={styles.backButton}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={26}
            color={styles.icon.color}
          />
        </Pressable>

        <View style={styles.card}>
          <View style={styles.emailIconCircle}>
            <MaterialCommunityIcons
              name="email-outline"
              size={38}
              color={styles.icon.color}
            />
          </View>


            <Text style={styles.title}>Verify your email</Text>
            <Text style={styles.description}>
              We’ve sent a 6-digit code to
            </Text>
            <Text style={styles.email}>{email}</Text>

            <Pressable
              accessibilityLabel={`Verification code, ${code.length} of ${codeLength} digits entered`}
              onPress={() => codeInputRef.current?.focus()}
              style={styles.codeEntry}
            >
              {Array.from({ length: codeLength }, (_, index) => (
                <View
                  key={index}
                  style={[
                    styles.codeCell,
                    code.length === index && styles.activeCodeCell,
                    errors.code && styles.errorCodeCell,
                  ]}
                >
                  <Text style={styles.codeDigit}>{code[index] ?? ''}</Text>
                </View>
              ))}
              <TextInput
                ref={codeInputRef}
                accessibilityLabel="Enter the 6-digit verification code"
                autoComplete="one-time-code"
                keyboardType="number-pad"
                maxLength={codeLength}
                onChangeText={(value) => {
                  setCode(value.replace(/\D/g, '').slice(0, codeLength));
                  clearFieldError('code');
                }}
                style={styles.hiddenInput}
                textContentType="oneTimeCode"
                value={code}
              />
            </Pressable>
            {errors.code ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>
                {errors.code}
              </Text>
            ) : null}

            <View style={styles.passwordFields}>
              <TextField
                label="New password"
                autoCapitalize="none"
                autoComplete="new-password"
                placeholder="Enter new password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  clearFieldError('password');
                }}
                error={errors.password}
                rightElement={
                  <Pressable
                    accessibilityLabel={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    accessibilityRole="button"
                    onPress={() => setShowPassword((visible) => !visible)}
                    style={styles.passwordToggle}
                  >
                    <MaterialCommunityIcons
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={22}
                      color={styles.icon.color}
                    />
                  </Pressable>
                }
              />

              <TextField
                label="Confirm new password"
                autoCapitalize="none"
                autoComplete="new-password"
                placeholder="Confirm new password"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  clearFieldError('confirmPassword');
                }}
                error={errors.confirmPassword}
                rightElement={
                  <Pressable
                    accessibilityLabel={
                      showConfirmPassword ? 'Hide password' : 'Show password'
                    }
                    accessibilityRole="button"
                    onPress={() =>
                      setShowConfirmPassword((visible) => !visible)
                    }
                    style={styles.passwordToggle}
                  >
                    <MaterialCommunityIcons
                      name={
                        showConfirmPassword
                          ? 'eye-outline'
                          : 'eye-off-outline'
                      }
                      size={22}
                      color={styles.icon.color}
                    />
                  </Pressable>
                }
              />
            </View>

            <Button
              title="Reset password"
              accessibilityLabel="Verify code and reset password"
              loading={isSubmitting}
              disabled={
                code.length !== codeLength || !password || !confirmPassword
              }
              onPress={handleResetPassword}
              style={styles.verifyButton}
            />
          </View>
      </ScrollView>
    </AppScreen>
  );
}
