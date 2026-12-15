import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';

import { FONTS, MAX_FONT_SCALE, TAMIL_FONT_SCALE, TAMIL_FONTS } from '../constants/theme';
import { styles } from '../styles/GlobalText';

/** React Native's own size for text without a fontSize. */
const DEFAULT_FONT_SIZE = 14;

const HAS_TAMIL = /[஀-௿]/;
/** A run of Tamil words (spaces between Tamil words stay inside the run). */
const TAMIL_RUN = /([஀-௿]+(?:\s+[஀-௿]+)*)/;

/** The Noto Sans Tamil file that matches the weight of the Inter family (or explicit fontWeight) in use. */
const tamilFamilyFor = (style: TextStyle | null | undefined) => {
  const byFamily = style?.fontFamily && TAMIL_FONTS[style.fontFamily as keyof typeof TAMIL_FONTS];
  if (byFamily) return byFamily;
  switch (String(style?.fontWeight ?? '')) {
    case '500':
      return TAMIL_FONTS[FONTS.medium];
    case '600':
      return TAMIL_FONTS[FONTS.semiBold];
    case '700':
    case '800':
    case '900':
    case 'bold':
      return TAMIL_FONTS[FONTS.bold];
    default:
      return TAMIL_FONTS[FONTS.regular];
  }
};

/**
 * Use instead of <Text>. Latin letters and digits use Inter (equal-width digits); Tamil characters use Noto Sans Tamil
 * at the same weight and 0.85 of the size (TAMIL_FONT_SCALE), because its letters look bigger;
 * this way mixed text ("128.6 கி.மீ") looks the same in both languages.
 */
export const GlobalText = ({ style, children, maxFontSizeMultiplier = MAX_FONT_SCALE, ...props }: TextProps) => {
  const flattened: TextStyle = StyleSheet.flatten([styles.default, style]) ?? {};
  const tamilStyle: TextStyle = {
    fontFamily: tamilFamilyFor(flattened),
    fontWeight: 'normal',
    fontSize: (flattened.fontSize ?? DEFAULT_FONT_SIZE) * TAMIL_FONT_SCALE,
  };

  const content = React.Children.map(children, (child) => {
    if (typeof child !== 'string' || !HAS_TAMIL.test(child)) return child;
    return child
      .split(TAMIL_RUN)
      .filter(Boolean)
      .map((part, i) =>
        HAS_TAMIL.test(part) ? (
          <Text key={i} style={tamilStyle}>
            {part}
          </Text>
        ) : (
          part
        ),
      );
  });

  return (
    <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.default, style]} {...props}>
      {content}
    </Text>
  );
};
