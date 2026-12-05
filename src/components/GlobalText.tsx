import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';

import { FONTS, MAX_FONT_SCALE, TAMIL_FONTS } from '../constants/theme';
import { styles } from '../styles/GlobalText';

const HAS_TAMIL = /[஀-௿]/;
/** A run of Tamil words (spaces between Tamil words stay inside the run). */
const TAMIL_RUN = /([஀-௿]+(?:\s+[஀-௿]+)*)/;

/** The Noto Sans Tamil file that matches the weight of the Roboto family (or explicit fontWeight) in use. */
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
 * Use instead of <Text>. Latin letters and digits use Roboto; Tamil characters use Noto Sans Tamil
 * at the same size and weight, so mixed text ("128.6 கி.மீ") looks the same in both languages.
 */
export const GlobalText = ({ style, children, maxFontSizeMultiplier = MAX_FONT_SCALE, ...props }: TextProps) => {
  const flattened = StyleSheet.flatten([styles.default, style]);
  const tamilStyle: TextStyle = { fontFamily: tamilFamilyFor(flattened), fontWeight: 'normal' };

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
