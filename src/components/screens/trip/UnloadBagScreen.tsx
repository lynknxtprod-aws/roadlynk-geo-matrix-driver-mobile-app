import React, { useCallback, useState } from 'react';
import { BackHandler, Image, Linking, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import { ms } from '../../../constants/responsive';
import { COLORS } from '../../../constants/theme';
import { useLanguage } from '../../../context/LanguageContext';
import { useToast } from '../../../context/ToastContext';
import type { TranslationKey } from '../../../i18n/translations';
import type { RootStackParamList } from '../../../navigation/MainNavigator';
import { PhotoUploadNotConfiguredError, uploadUnloadPhoto } from '../../../services/photoUpload';
import { getLastTruckPosition, submitUnloadRecord } from '../../../services/trips';
import { styles } from '../../../styles/trip/UnloadBagScreen';
import { localizedErrorMessage } from '../../../utils/localizedErrorMessage';
import { GlobalText } from '../../GlobalText';
import { ScreenHeader } from '../../modules/ScreenHeader';
import { Button } from '../../primitives/Button';
import { TextField } from '../../primitives/TextField';

type Props = NativeStackScreenProps<RootStackParamList, 'UnloadBag'>;

/**
 * Unloading entry, opened from Profile at any time: bag count + a camera photo.
 * The location sent is the truck's last reported position, never the phone's.
 */
export const UnloadBagScreen = ({ navigation, route }: Props) => {
  const { tripId, truckNumber, lastPosition } = route.params;
  const { showToast } = useToast();
  const { language, t } = useLanguage();

  const [count, setCount] = useState('');
  const [countError, setCountError] = useState<string | undefined>();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const [isOpeningCamera, setIsOpeningCamera] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Back closes the form, except while an entry is being sent.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => isSubmitting);
      return () => sub.remove();
    }, [isSubmitting]),
  );

  const takePhoto = async () => {
    if (isOpeningCamera) return;
    setFormError(null);
    setCameraBlocked(false);
    setIsOpeningCamera(true);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setCameraBlocked(!permission.canAskAgain);
        setFormError(t(permission.canAskAgain ? 'unload.cameraDenied' : 'unload.cameraBlocked'));
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 });
      // Cancelling a retake keeps the photo already taken.
      if (!result.canceled) setPhotoUri(result.assets[0].uri);
    } catch {
      setFormError(t('unload.cameraError'));
    } finally {
      setIsOpeningCamera(false);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setFormError(null);
    const bagsUnloaded = /^\d+$/.test(count) ? parseInt(count, 10) : 0;
    if (bagsUnloaded < 1) {
      setCountError(t('unload.invalidCount'));
      return;
    }
    if (!photoUri) {
      setFormError(t('unload.photoRequired'));
      return;
    }

    const fail = (key: TranslationKey) => setFormError(t(key));
    setIsSubmitting(true);
    try {
      // Ask for the newest truck position; fall back to the one known when the form opened.
      const location = (await getLastTruckPosition(tripId).catch(() => null)) ?? lastPosition;
      if (!location) {
        fail('unload.locationMissing');
        return;
      }
      const imageUrl = await uploadUnloadPhoto(photoUri);
      await submitUnloadRecord(tripId, { bagsUnloaded, imageUrl, location });
      showToast({ type: 'success', title: t('unload.sentTitle'), message: t('unload.sentMessage') });
      navigation.goBack();
    } catch (e) {
      if (e instanceof PhotoUploadNotConfiguredError) fail('unload.uploadUnavailable');
      else setFormError(localizedErrorMessage(e, language, 'unload.submitError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('unload.title')} />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}>
        <View style={styles.form}>
          <View style={styles.intro}>
            <View style={styles.iconChip}>
              <Ionicons name="cube-outline" size={ms(36)} color={COLORS.accent} />
            </View>
            <View style={styles.introText}>
              <GlobalText style={styles.title}>{t('unload.question')}</GlobalText>
              {!!truckNumber && (
                <GlobalText style={styles.subtitle}>{t('bag.truck', { number: truckNumber })}</GlobalText>
              )}
            </View>
          </View>

          <TextField
            label={t('unload.numberLabel')}
            value={count}
            onChangeText={(text) => {
              setCount(text.replace(/\D/g, ''));
              if (countError) setCountError(undefined);
            }}
            error={countError}
            keyboardType="number-pad"
            maxLength={6}
            returnKeyType="done"
            editable={!isSubmitting}
          />

          <View style={styles.photoSection}>
            <GlobalText style={styles.photoLabel}>{t('unload.photoLabel')}</GlobalText>
            {!!photoUri && (
              <Image
                source={{ uri: photoUri }}
                style={styles.photo}
                resizeMode="cover"
                accessibilityLabel={t('unload.photoLabel')}
              />
            )}
            <Button
              title={t(photoUri ? 'unload.retake' : 'unload.takePhoto')}
              variant="secondary"
              onPress={takePhoto}
              loading={isOpeningCamera}
              disabled={isSubmitting}
            />
          </View>

          {!!formError && (
            <GlobalText accessibilityRole="alert" style={styles.formError}>
              {formError}
            </GlobalText>
          )}
          {cameraBlocked && (
            <Button
              title={t('unload.openSettings')}
              variant="secondary"
              onPress={() => void Linking.openSettings()}
            />
          )}

          <View style={styles.actions}>
            <Button title={t('unload.submit')} onPress={handleSubmit} loading={isSubmitting} />
            <Button
              title={t('common.cancel')}
              variant="ghost"
              onPress={() => navigation.goBack()}
              disabled={isSubmitting}
            />
          </View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
};
