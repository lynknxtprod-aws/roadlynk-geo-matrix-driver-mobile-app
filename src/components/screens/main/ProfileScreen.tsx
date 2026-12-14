import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, useNavigation } from '@react-navigation/native';

import { COLORS } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext';
import { useToast } from '../../../context/ToastContext';
import { useCurrentTrip } from '../../../hooks/useCurrentTrip';
import { localizeKnownText } from '../../../i18n/translations';
import type { RootStackParamList } from '../../../navigation/MainNavigator';
import { submitUnloadingCompleted } from '../../../services/trips';
import { styles } from '../../../styles/main/ProfileScreen';
import { localizedErrorMessage } from '../../../utils/localizedErrorMessage';
import { GlobalText } from '../../GlobalText';
import { ConfirmationModal } from '../../modules/ConfirmationModal';
import { ScreenHeader } from '../../modules/ScreenHeader';
import { Button } from '../../primitives/Button';
import { LanguageToggle } from '../../primitives/LanguageToggle';

export const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { session, logout } = useAuth();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const { trip, error, isLoading } = useCurrentTrip(session?.driver.companyId);
  const [confirmLogoutVisible, setConfirmLogoutVisible] = useState(false);
  const [confirmUnloadingVisible, setConfirmUnloadingVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSubmittingUnloading, setIsSubmittingUnloading] = useState(false);
  const [unloadingCompletedTripId, setUnloadingCompletedTripId] = useState<
    string | null
  >(null);
  const driverName = session?.driver.driverName ?? '';
  const mobileNumber = session?.driver.mobileNumber ?? '';
  const displayedTripError = error ? localizeKnownText(error, language) : null;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    // MainNavigator switches back to the Auth stack; this screen unmounts.
  };

  const openUnloadBag = () => {
    if (!trip) {
      showToast({ type: 'info', message: displayedTripError ?? t('unload.noTrip') });
      return;
    }
    navigation.navigate('UnloadBag', {
      tripId: trip.trip.id,
      truckNumber: trip.trip.truckNumber,
      lastPosition: trip.position ? { lat: trip.position.lat, lng: trip.position.lng } : null,
    });
  };

  const completeUnloading = async () => {
    if (!trip || isSubmittingUnloading) return;

    setIsSubmittingUnloading(true);
    try {
      await submitUnloadingCompleted(trip.trip.id);
      setUnloadingCompletedTripId(trip.trip.id);
      setConfirmUnloadingVisible(false);
      showToast({
        type: 'success',
        title: t('profile.unloadingSuccessTitle'),
        message: t('profile.unloadingSuccessMessage'),
      });
    } catch (e) {
      showToast({
        type: 'error',
        message: localizedErrorMessage(e, language, 'profile.unloadingError'),
      });
    } finally {
      setIsSubmittingUnloading(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('profile.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <View style={styles.identityDetails}>
            <GlobalText style={styles.name} numberOfLines={2}>
              {driverName || t('common.driver')}
            </GlobalText>
            {!!mobileNumber && (
              <View style={styles.phoneRow}>
                <Ionicons name="call-outline" size={16} color={COLORS.textMuted} />
                <GlobalText style={styles.phoneNumber}>{mobileNumber}</GlobalText>
              </View>
            )}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('profile.signOut')}
            accessibilityState={{ disabled: isLoggingOut, busy: isLoggingOut }}
            disabled={isLoggingOut}
            onPress={() => setConfirmLogoutVisible(true)}
            style={styles.signOutAction}>
            <View style={styles.signOutIcon}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.white} />
            </View>
          </Pressable>
        </View>

        {displayedTripError && (
          <View style={styles.tripError}>
            <Ionicons
              name="cloud-offline-outline"
              size={16}
              color={COLORS.destructive}
            />
            <GlobalText style={styles.tripErrorText}>
              {displayedTripError}
            </GlobalText>
          </View>
        )}

        <Button
          title={t('unload.open')}
          variant="dark"
          onPress={openUnloadBag}
          loading={isLoading}
        />

        {trip?.trip.unloadingCompleted === false &&
          unloadingCompletedTripId !== trip.trip.id && (
            <Button
              title={t('profile.unloadingCompleted')}
              onPress={() => setConfirmUnloadingVisible(true)}
              loading={isSubmittingUnloading}
            />
          )}

        <View style={styles.languageRow}>
          <View style={styles.languageLabel}>
            <Ionicons name="language-outline" size={18} color={COLORS.textMuted} />
            <GlobalText style={styles.languageTitle}>{t('profile.language')}</GlobalText>
          </View>
          <LanguageToggle />
        </View>

      </ScrollView>

      <ConfirmationModal
        visible={confirmUnloadingVisible}
        title={t('profile.unloadingConfirmTitle')}
        message={t('profile.unloadingConfirmMessage')}
        confirmText={t('common.yes')}
        cancelText={t('common.no')}
        loading={isSubmittingUnloading}
        onConfirm={completeUnloading}
        onCancel={() => setConfirmUnloadingVisible(false)}
      />
      <ConfirmationModal
        visible={confirmLogoutVisible}
        title={t('profile.signOutTitle')}
        message={t('profile.signOutMessage')}
        confirmText={t('profile.signOut')}
        cancelText={t('common.cancel')}
        destructive
        loading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogoutVisible(false)}
      />
    </View>
  );
};
