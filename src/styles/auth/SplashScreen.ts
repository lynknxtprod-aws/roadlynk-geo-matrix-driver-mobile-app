import { StyleSheet } from 'react-native';

import { COLORS, EYEBROW } from '../../constants/theme';
import { SCREEN_HEIGHT, rf, rh } from '../../constants/responsive';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.white, // matches the native splash background
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    marginTop: -(SCREEN_HEIGHT * 0.04),
  },
  tagline: {
    ...EYEBROW,
    fontSize: rf(13),
    marginTop: rh(6),
  },
  loader: {
    position: 'absolute',
    bottom: rh(80),
  },
});
