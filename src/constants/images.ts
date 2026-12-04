import { ImageSourcePropType } from 'react-native';

const IMAGES = {
  /** Full RoadLynk logo (truck + wordmark), 1024 x 876, transparent background. */
  logo: require('../../assets/images/roadlynk-logo.png'),
} satisfies Record<string, ImageSourcePropType>;

/** Width / height of the logo image, so it can be sized from one dimension. */
export const LOGO_ASPECT = 1024 / 876;

export default IMAGES;
