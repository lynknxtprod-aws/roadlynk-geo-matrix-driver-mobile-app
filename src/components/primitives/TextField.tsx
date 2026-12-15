import React, { Ref, useState } from 'react';
import { Pressable, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, MAX_FONT_SCALE } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { localizeKnownText } from '../../i18n/translations';
import { styles } from '../../styles/primitives/TextField';
import { GlobalText } from '../GlobalText';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  prefix?: string;
  /** Small grey hint at the end of the field, e.g. the highest allowed number. */
  suffix?: string;
  appearance?: 'outlined' | 'filled';
  /** Dark focus border instead of the red one. */
  darkFocus?: boolean;
  /** Renders a Show/Hide toggle and masks the value. */
  isPassword?: boolean;
  ref?: Ref<TextInputInstance>;
};

export const TextField = ({
  label,
  error,
  prefix,
  suffix,
  appearance = 'outlined',
  isPassword = false,
  darkFocus = false,
  style,
  ref,
  ...inputProps
}: TextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(true);
  const { language, t } = useLanguage();
  const displayedError = error ? localizeKnownText(error, language) : error;

  return (
    <View style={styles.container}>
      <GlobalText style={styles.label}>{label}</GlobalText>
      <View style={[styles.ring, isFocused && !error && !darkFocus && styles.ringFocused]}>
      <View
        style={[
          styles.inputRow,
          appearance === 'filled' && styles.inputRowFilled,
          isFocused && (darkFocus ? styles.inputRowFocusedDark : styles.inputRowFocused),
          isFocused && appearance === 'filled' && styles.inputRowFilledFocused,
          !!error && styles.inputRowError,
        ]}>
        {!!prefix && (
          <View style={styles.prefixContainer}>
            <GlobalText style={styles.prefix}>{prefix}</GlobalText>
          </View>
        )}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={isPassword && isHidden}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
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
        {!!suffix && <GlobalText style={styles.suffix}>{suffix}</GlobalText>}
        {isPassword && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isHidden ? t('common.showPassword') : t('common.hidePassword')}
            hitSlop={SPACING.sm}
            onPress={() => setIsHidden((v) => !v)}>
          <Ionicons
            name={isHidden ? 'eye-outline' : 'eye-off-outline'}
            size={20}
            color={COLORS.textMuted}
          />
          </Pressable>
        )}
      </View>
      </View>
      {!!displayedError && <GlobalText style={styles.error}>{displayedError}</GlobalText>}
    </View>
  );
};
