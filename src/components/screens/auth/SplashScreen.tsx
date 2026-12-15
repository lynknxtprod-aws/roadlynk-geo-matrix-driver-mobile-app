import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated } from 'react-native';

import { COLORS } from '../../../constants/theme';
import { useLanguage } from '../../../context/LanguageContext';
import { rw } from '../../../constants/responsive';
import { styles } from '../../../styles/auth/SplashScreen';
import { GlobalText } from '../../GlobalText';
import { BrandLogo } from '../../modules/BrandLogo';

/** Shown while fonts load and the saved session is restored. */
export const SplashScreen = () => {
  const { t } = useLanguage();
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.88));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, damping: 18, stiffness: 120, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <Animated.View style={[styles.root, { opacity: fadeAnim }]}>
      <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
        <BrandLogo width={rw(170)} />
        <GlobalText style={styles.tagline}>{t('common.driver')}</GlobalText>
      </Animated.View>
      <ActivityIndicator style={styles.loader} color={COLORS.accent} />
    </Animated.View>
  );
};
