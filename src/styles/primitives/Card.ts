import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, shadowCard, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    padding: SPACING.xl,
    ...shadowCard,
  },
});
