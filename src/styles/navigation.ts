import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '../constants/theme';

export const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.card,
    borderTopColor: COLORS.border,
  },
  tabLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
});
