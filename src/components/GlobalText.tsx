import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';

import { FONTS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { styles } from '../styles/GlobalText';

/** Use instead of <Text> so every label gets the app font by default. */
export const GlobalText = ({ style, ...props }: TextProps) => {
  const { language } = useLanguage();
  const flattenedStyle = StyleSheet.flatten(style);
  const fontWeight: TextStyle['fontWeight'] =
    flattenedStyle?.fontWeight ??
    (flattenedStyle?.fontFamily === FONTS.bold
      ? '700'
      : flattenedStyle?.fontFamily === FONTS.medium ||
          flattenedStyle?.fontFamily === FONTS.semiBold
        ? '500'
        : '400');

  return (
    <Text
      style={[
        styles.default,
        style,
        language === 'ta' && { fontFamily: FONTS.tamil, fontWeight },
      ]}
      {...props}
    />
  );
};
