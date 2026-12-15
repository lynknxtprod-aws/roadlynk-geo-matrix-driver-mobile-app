import { ImageSourcePropType } from 'react-native';

const IMAGES = {
  /** RoadLynk truck logo without the name, 1043 x 509, on white: use it on white backgrounds only. */
  logo: require('../../assets/images/roadlynk-logo.png'),
} satisfies Record<string, ImageSourcePropType>;

/** Width / height of the logo image, so it can be sized from one dimension. */
export const LOGO_ASPECT = 1043 / 509;

export default IMAGES;
