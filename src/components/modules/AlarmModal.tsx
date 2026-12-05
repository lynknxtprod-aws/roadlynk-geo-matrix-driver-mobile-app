import React, { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Pressable, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ms } from '../../constants/responsive';
import { ACCENT_GRADIENT, COLORS, SPACING } from '../../constants/theme';
import { localizeKnownText } from '../../i18n/translations';
import { useLanguage } from '../../context/LanguageContext';
import { styles } from '../../styles/modules/AlarmModal';
import { GlobalText } from '../GlobalText';

interface AlarmModalProps {
  visible: boolean;
  title: string;
  message: string;
  /** Button text; defaults to "Stop alarm". What the button does is up to onStop. */
  stopLabel?: string;
  onStop: () => void;
}

/**
 * Full-screen ringing alarm: red backdrop edge to edge, content centred, Stop button at the bottom.
 * Only the Stop button dismisses it (Android back is ignored, so it can't be closed by accident).
 */
export const AlarmModal = ({ visible, title, message, stopLabel, onStop }: AlarmModalProps) => {
  const { language, t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 600, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [visible, pulse]);

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.12] });
  const rotate = pulse.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-8deg', '0deg', '8deg', '0deg'] });
  const displayTitle = localizeKnownText(title, language);
  const displayMessage = localizeKnownText(message, language);
  const displayStopLabel = stopLabel ? localizeKnownText(stopLabel, language) : t('alarm.stop');

  return (
    <Modal
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {}}
    >
      <LinearGradient
        colors={ACCENT_GRADIENT.colors}
        start={ACCENT_GRADIENT.start}
        end={ACCENT_GRADIENT.end}
        style={[
          styles.root,
          { paddingTop: insets.top + SPACING.xl, paddingBottom: insets.bottom + SPACING.xl },
        ]}
      >
        <StatusBar style="light" hidden />
        <View style={styles.content}>
          <View style={styles.iconArea}>
            <Animated.View style={[styles.ring, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />
            <View style={styles.iconCircle}>
              <Animated.View style={{ transform: [{ rotate }] }}>
                <Ionicons name="alarm" size={ms(52)} color={COLORS.accent} />
              </Animated.View>
            </View>
          </View>
          <GlobalText style={styles.title}>{displayTitle}</GlobalText>
          <GlobalText style={styles.message}>{displayMessage}</GlobalText>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onStop}
          style={({ pressed }) => [styles.stopButton, pressed && styles.stopButtonPressed]}
        >
          <Ionicons name="stop-circle" size={ms(24)} color={COLORS.accent} />
          <GlobalText style={styles.stopLabel}>{displayStopLabel}</GlobalText>
        </Pressable>
      </LinearGradient>
    </Modal>
  );
};
