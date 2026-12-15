import { StyleSheet } from 'react-native';

import { COLORS, FONTS, TABULAR_NUMS } from '../constants/theme';

export const styles = StyleSheet.create({
  default: {
    fontFamily: FONTS.regular,
    color: COLORS.text,
    ...TABULAR_NUMS,
  },
});
