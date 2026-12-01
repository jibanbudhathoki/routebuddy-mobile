import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { useState } from 'react';

import { StyleProp, ViewStyle, TextStyle } from 'react-native';

interface FormInputProps extends TextInputProps {
  label?: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

export function FormInput({ label, icon, error, containerStyle, inputContainerStyle, inputStyle, ...props }: FormInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const { theme } = useUnistyles();

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[
        styles.inputContainer,
        props.multiline && styles.inputContainerMultiline,
        isFocused && styles.inputContainerFocused,
        error ? styles.inputContainerError : null,
        props.editable === false && styles.inputContainerDisabled,
        inputContainerStyle
      ]}>
        {icon && (
          <MaterialCommunityIcons 
            name={icon} 
            size={20} 
            color={props.editable === false ? theme.colors.muted : theme.colors.text} 
            style={styles.icon} 
          />
        )}
        <TextInput
          style={[styles.input, props.multiline && styles.inputMultiline, inputStyle]}
          placeholderTextColor={theme.colors.muted}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          {...props}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    minHeight: 56,
    paddingHorizontal: 16,
  },
  inputContainerMultiline: {
    alignItems: 'flex-start',
    paddingVertical: 16,
  },
  inputContainerFocused: {
    borderColor: theme.colors.primary,
  },
  inputContainerError: {
    borderColor: theme.colors.error,
  },
  inputContainerDisabled: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primarySoft,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: theme.typography.sectionTitle,
    color: theme.colors.text,
  },
  inputMultiline: {
    textAlignVertical: 'top',
    minHeight: 80,
    marginTop: -4,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.typography.caption,
    marginTop: 4,
  },
}));
