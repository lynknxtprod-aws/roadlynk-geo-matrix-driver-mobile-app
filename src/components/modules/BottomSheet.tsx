import React, { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SPACING } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { styles } from '../../styles/modules/BottomSheet';

interface BottomSheetProps {
  children: ReactNode;
  /** Called when the dimmed area above the sheet is touched. */
  onClose: () => void;
  /** Keeps the sheet open while something is being sent. */
  locked?: boolean;
}

/** White sheet that slides up over a dimmed page. The parent (Modal or transparent screen) shows and hides it. */
export const BottomSheet = ({ children, onClose, locked = false }: BottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}
        disabled={locked}
        onPress={onClose}
        style={styles.backdrop}
      />
      <Animated.View
        entering={SlideInDown.duration(260).easing(Easing.out(Easing.cubic))}
        style={[styles.sheet, { marginTop: insets.top + SPACING.lg, paddingBottom: insets.bottom + SPACING.xl }]}>
        <View style={styles.grabber} />
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
};
