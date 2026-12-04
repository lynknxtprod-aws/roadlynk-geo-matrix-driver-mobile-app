import { StyleSheet } from 'react-native';

import { COLORS, EYEBROW } from '../../constants/theme';
import { LOGO_ASPECT } from '../../constants/images';
import { rh, rw, SCREEN_HEIGHT } from '../../constants/responsive';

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
  logo: {
    width: rw(200),
    height: rw(200) / LOGO_ASPECT,
  },
  tagline: {
    ...EYEBROW,
    fontSize: 13,
    letterSpacing: 4,
    marginTop: rh(14),
  },
  loader: {
    position: 'absolute',
    bottom: rh(80),
  },
});
