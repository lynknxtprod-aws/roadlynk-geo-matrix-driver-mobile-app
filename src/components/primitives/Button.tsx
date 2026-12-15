import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { ms } from '../../constants/responsive';
import { ACCENT_GRADIENT, COLORS } from '../../constants/theme';
import { styles } from '../../styles/primitives/Button';
import { GlobalText } from '../GlobalText';

/**
 * Same variants as the RoadLynk web apps:
 * primary = red gradient (main action), dark = near-black, secondary = white outline,
 * ghost = text only, danger = destructive confirm.
 */
type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** Optional icon before the title. */
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const LIGHT_TEXT: ButtonVariant[] = ['primary', 'dark', 'danger'];

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
}: ButtonProps) => {
  const isDisabled = disabled || loading;
  const lightText = LIGHT_TEXT.includes(variant);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles.pressed,
        pressed && variant === 'secondary' && styles.secondaryPressed,
        isDisabled && styles.disabled,
        style,
      ]}>
      {variant === 'primary' && (
        <LinearGradient
          colors={ACCENT_GRADIENT.colors}
          start={ACCENT_GRADIENT.start}
          end={ACCENT_GRADIENT.end}
          style={styles.gradient}
        />
      )}
      {loading ? (
        <ActivityIndicator color={lightText ? COLORS.textOnAccent : COLORS.text} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={ms(18)} color={lightText ? COLORS.textOnAccent : COLORS.text} />}
          <GlobalText
            style={[
              styles.title,
              !lightText && styles.titleDark,
              variant === 'ghost' && styles.titleGhost,
            ]}>
            {title}
          </GlobalText>
        </>
      )}
    </Pressable>
  );
};
