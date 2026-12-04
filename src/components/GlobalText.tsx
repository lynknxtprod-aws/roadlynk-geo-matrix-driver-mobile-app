import React from 'react';
import { Text, TextProps } from 'react-native';

import { styles } from '../styles/GlobalText';

/** Use instead of <Text> so every label gets the app font by default. */
export const GlobalText = ({ style, ...props }: TextProps) => {
  return <Text style={[styles.default, style]} {...props} />;
};
