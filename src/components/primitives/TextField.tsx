import React, { Ref, useState } from 'react';
import { Pressable, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';

import { COLORS, SPACING } from '../../constants/theme';
import { styles } from '../../styles/primitives/TextField';
import { GlobalText } from '../GlobalText';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  /** Renders a Show/Hide toggle and masks the value. */
  isPassword?: boolean;
  ref?: Ref<TextInputInstance>;
};

export const TextField = ({ label, error, isPassword = false, style, ref, ...inputProps }: TextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(true);

  return (
    <View style={styles.container}>
      <GlobalText style={styles.label}>{label}</GlobalText>
      <View style={[styles.ring, isFocused && !error && styles.ringFocused]}>
      <View style={[styles.inputRow, isFocused && styles.inputRowFocused, !!error && styles.inputRowError]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={isPassword && isHidden}
          style={[styles.input, style]}
          {...inputProps}
          onFocus={(e) => {
            setIsFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            inputProps.onBlur?.(e);
          }}
        />
        {isPassword && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isHidden ? 'Show password' : 'Hide password'}
            hitSlop={SPACING.sm}
            onPress={() => setIsHidden((v) => !v)}>
            <GlobalText style={styles.toggle}>{isHidden ? 'Show' : 'Hide'}</GlobalText>
          </Pressable>
        )}
      </View>
      </View>
      {!!error && <GlobalText style={styles.error}>{error}</GlobalText>}
    </View>
  );
};
