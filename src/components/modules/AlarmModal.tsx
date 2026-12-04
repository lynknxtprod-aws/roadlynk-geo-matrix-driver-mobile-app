import React, { useEffect, useState } from 'react';
import { Animated, Easing, Modal, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../../constants/theme';
import { localizeKnownText } from '../../i18n/translations';
import { useLanguage } from '../../context/LanguageContext';
import { styles } from '../../styles/modules/AlarmModal';
import { GlobalText } from '../GlobalText';
import { Button } from '../primitives/Button';

interface AlarmModalProps {
  visible: boolean;
  title: string;
  message: string;
  /** Button text; defaults to "Stop alarm". What the button does is up to onStop. */
  stopLabel?: string;
  onStop: () => void;
}

/** Full-screen ringing alarm. Only the Stop button dismisses it (Android back is ignored, so it can't be closed by accident). */
export const AlarmModal = ({ visible, title, message, stopLabel, onStop }: AlarmModalProps) => {
  const { language, t } = useLanguage();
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

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  const rotate = pulse.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-6deg', '0deg', '6deg', '0deg'] });
  const displayTitle = localizeKnownText(title, language);
  const displayMessage = localizeKnownText(message, language);
  const displayStopLabel = stopLabel ? localizeKnownText(stopLabel, language) : t('alarm.stop');

  return (
    <Modal visible={visible} animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      <View style={styles.root}>
        <StatusBar style="dark" hidden />
        <View style={styles.card}>
          <Animated.View style={[styles.iconRing, { transform: [{ scale }] }]}>
            <Animated.View style={{ transform: [{ rotate }] }}>
              <Ionicons name="alarm" size={36} color={COLORS.accent} />
            </Animated.View>
          </Animated.View>
          <GlobalText style={styles.title}>{displayTitle}</GlobalText>
          <GlobalText style={styles.message}>{displayMessage}</GlobalText>
          <Button
            title={displayStopLabel}
            variant="dark"
            onPress={onStop}
            style={styles.button}
          />
        </View>
      </View>
    </Modal>
  );
};
