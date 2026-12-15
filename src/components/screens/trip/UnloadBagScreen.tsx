import React, { useCallback, useRef, useState } from 'react';
import { BackHandler, Image, Linking, Pressable, ScrollView, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { ms } from '../../../constants/responsive';
import { COLORS } from '../../../constants/theme';
import { useLanguage } from '../../../context/LanguageContext';
import { useToast } from '../../../context/ToastContext';
import type { TranslationKey } from '../../../i18n/translations';
import type { RootStackParamList } from '../../../navigation/MainNavigator';
import { type LocalPhoto, PhotoUrlMissingError, uploadUnloadPhoto } from '../../../services/photoUpload';
import { getLastTruckPosition, submitUnloadRecord } from '../../../services/trips';
import { styles } from '../../../styles/trip/UnloadBagScreen';
import { localizedErrorMessage } from '../../../utils/localizedErrorMessage';
import { GlobalText } from '../../GlobalText';
import { BottomSheet } from '../../modules/BottomSheet';
import { Button } from '../../primitives/Button';
import { TextField } from '../../primitives/TextField';

type Props = NativeStackScreenProps<RootStackParamList, 'UnloadBag'>;

/**
 * Unloading entry sheet, opened from Profile at any time: bag count + a camera photo.
 * The location sent is the truck's last reported position, never the phone's.
 */
export const UnloadBagScreen = ({ navigation, route }: Props) => {
  const { tripId, total, remaining, lastPosition } = route.params;
  const { showToast } = useToast();
  const { language, t } = useLanguage();

  const [count, setCount] = useState('');
  const [countError, setCountError] = useState<string | undefined>();
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  // The photo already uploaded, so trying again after a failed submit doesn't upload it twice.
  const uploaded = useRef<{ uri: string; url: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const [isOpeningCamera, setIsOpeningCamera] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatCount = (value: number) => value.toLocaleString(language === 'ta' ? 'ta-IN' : 'en-IN');

  const changeCount = (value: string) => {
    setCount(value);
    setCountError(undefined);
  };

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
      if (!result.canceled) {
        const { uri, mimeType, fileName } = result.assets[0];
        setPhoto({ uri, mimeType, fileName });
      }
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
    if (remaining !== null && bagsUnloaded > remaining) {
      setCountError(t('unload.exceedsRemaining'));
      return;
    }
    if (!photo) {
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
      if (uploaded.current?.uri !== photo.uri) {
        try {
          uploaded.current = { uri: photo.uri, url: await uploadUnloadPhoto(photo) };
        } catch (e) {
          if (e instanceof PhotoUrlMissingError) fail('unload.photoUploadError');
          else setFormError(localizedErrorMessage(e, language, 'unload.photoUploadError'));
          return;
        }
      }
      const imageUrl = uploaded.current.url;
      await submitUnloadRecord(tripId, { bagsUnloaded, imageUrl, location });
      showToast({ type: 'success', title: t('unload.sentTitle'), message: t('unload.sentMessage') });
      navigation.goBack();
    } catch (e) {
      setFormError(localizedErrorMessage(e, language, 'unload.submitError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BottomSheet onClose={() => navigation.goBack()} locked={isSubmitting}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <GlobalText style={styles.title} accessibilityRole="header">
            {t('unload.open')}
          </GlobalText>
          {total !== null && remaining !== null && (
            <GlobalText style={styles.subtitle}>
              {t('unload.remainingOf', { remaining: formatCount(remaining), total: formatCount(total) })}
            </GlobalText>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          disabled={isSubmitting}
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
          <Ionicons name="close" size={ms(18)} color={COLORS.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <TextField
          label={t('unload.numberLabel')}
          value={count}
          onChangeText={(text) => changeCount(text.replace(/\D/g, ''))}
          error={countError}
          suffix={remaining === null ? undefined : t('unload.max', { count: formatCount(remaining) })}
          placeholder="0"
          darkFocus
          keyboardType="number-pad"
          maxLength={6}
          returnKeyType="done"
          editable={!isSubmitting}
          style={styles.countInput}
        />

        <View style={styles.photoSection}>
          <GlobalText style={styles.photoLabel}>{t('unload.photoLabel')}</GlobalText>
          {!!photo && (
            <Image
              source={{ uri: photo.uri }}
              style={styles.photo}
              resizeMode="cover"
              accessibilityLabel={t('unload.photoLabel')}
            />
          )}
          <Button
            title={t(photo ? 'unload.retake' : 'unload.takePhoto')}
            icon="camera-outline"
            variant="secondary"
            onPress={takePhoto}
            loading={isOpeningCamera}
            disabled={isSubmitting}
            style={styles.button}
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
            style={styles.button}
          />
        )}
      </ScrollView>

      <Button
        title={t('unload.submit')}
        variant="dark"
        onPress={handleSubmit}
        loading={isSubmitting}
        style={styles.confirm}
      />
    </BottomSheet>
  );
};
