import React from 'react';
import { Image, View } from 'react-native';

import IMAGES, { LOGO_ASPECT } from '../../constants/images';
import { styles } from '../../styles/modules/BrandLogo';
import { GlobalText } from '../GlobalText';

/** Truck logo with the "RoadLynk" name under it (Login and loading screen). */
export const BrandLogo = ({ width }: { width: number }) => (
  <View style={styles.container} accessible accessibilityRole="image" accessibilityLabel="RoadLynk">
    <Image source={IMAGES.logo} style={{ width, height: width / LOGO_ASPECT }} resizeMode="contain" />
    <GlobalText style={styles.name}>
      Road<GlobalText style={[styles.name, styles.nameAccent]}>Lynk</GlobalText>
    </GlobalText>
  </View>
);
