import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, useNavigation } from '@react-navigation/native';

import { COLORS } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext';
import { useCurrentTrip } from '../../../hooks/useCurrentTrip';
import { localizeKnownText } from '../../../i18n/translations';
import type { RootStackParamList } from '../../../navigation/MainNavigator';
import { unloadingTotals } from '../../../services/unloading';
import { styles } from '../../../styles/main/ProfileScreen';
import { GlobalText } from '../../GlobalText';
import { ConfirmationModal } from '../../modules/ConfirmationModal';
import { ScreenHeader } from '../../modules/ScreenHeader';
import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';
import { LanguageToggle } from '../../primitives/LanguageToggle';

/** "Sundaram Kumaraswamy" → "SK": first letters of the first two words. */
const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase();

export const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { session, logout } = useAuth();
  const { language, t } = useLanguage();
  const { trip, error, isLoading } = useCurrentTrip(session?.driver.companyId);
  const [confirmLogoutVisible, setConfirmLogoutVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const driverName = session?.driver.driverName ?? '';
  const initials = getInitials(driverName);
  const mobileNumber = session?.driver.mobileNumber ?? '';
  const displayedTripError = error ? localizeKnownText(error, language) : null;

  const quantities = trip ? unloadingTotals(trip.trip.bagCount, trip.trip.unloadings) : null;
  const formatCount = (count: number | null) =>
    count === null ? '—' : count.toLocaleString(language === 'ta' ? 'ta-IN' : 'en-IN');

  // The server sets this by itself once no bags are left on the truck.
  const isUnloadingCompleted = trip?.trip.unloadingCompleted === true;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    // MainNavigator switches back to the Auth stack; this screen unmounts.
  };

  const openUnloadBag = () => {
    if (!trip) return;
    navigation.navigate('UnloadBag', {
      tripId: trip.trip.id,
      truckNumber: trip.trip.truckNumber,
      lastPosition: trip.position ? { lat: trip.position.lat, lng: trip.position.lng } : null,
    });
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('profile.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <View style={styles.avatar} accessible={false}>
            {initials ? (
              <GlobalText style={styles.avatarText}>{initials}</GlobalText>
            ) : (
              <Ionicons name="person" size={28} color={COLORS.accent} />
            )}
          </View>
          <View style={styles.identityDetails}>
            <GlobalText style={styles.name} numberOfLines={2}>
              {driverName || t('common.driver')}
            </GlobalText>
            {!!mobileNumber && <GlobalText style={styles.phoneNumber}>{mobileNumber}</GlobalText>}
          </View>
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

        {quantities && (
          <Card style={styles.quantities}>
            <View style={styles.quantityRow}>
              <GlobalText style={styles.quantityLabel}>{t('unload.totalQuantity')}</GlobalText>
              <GlobalText style={styles.quantityValue}>{formatCount(quantities.total)}</GlobalText>
            </View>
            <View style={[styles.quantityRow, styles.quantityRowDivider]}>
              <GlobalText style={styles.quantityLabel}>{t('unload.unloadedQuantity')}</GlobalText>
              <GlobalText style={styles.quantityValue}>{formatCount(quantities.unloaded)}</GlobalText>
            </View>
          </Card>
        )}

        {isUnloadingCompleted ? (
          <View style={styles.unloadingDone} accessible accessibilityLiveRegion="polite">
            <Ionicons name="checkmark-circle" size={22} color={COLORS.successStrong} />
            <GlobalText style={styles.unloadingDoneText}>{t('profile.unloadingDone')}</GlobalText>
          </View>
        ) : trip ? (
          <Button title={t('unload.open')} variant="dark" onPress={openUnloadBag} style={styles.unloadButton} />
        ) : isLoading ? (
          <View style={styles.tripLoading}>
            <ActivityIndicator color={COLORS.accent} />
          </View>
        ) : (
          // If the trip failed to load, the error above says so; don't claim there is no trip.
          !displayedTripError && (
            <View style={styles.noTrip} accessible>
              <Ionicons name="cube-outline" size={24} color={COLORS.textMuted} />
              <View style={styles.noTripText}>
                <GlobalText style={styles.noTripTitle}>{t('home.noActiveTrip')}</GlobalText>
                <GlobalText style={styles.noTripMessage}>{t('unload.noTrip')}</GlobalText>
              </View>
            </View>
          )
        )}

        <View style={styles.settings}>
          <View style={styles.settingRow}>
            <Ionicons name="globe-outline" size={24} color={COLORS.textMuted} />
            <GlobalText style={styles.settingTitle}>{t('profile.language')}</GlobalText>
            <LanguageToggle />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoggingOut, busy: isLoggingOut }}
            disabled={isLoggingOut}
            onPress={() => setConfirmLogoutVisible(true)}
            style={({ pressed }) => [styles.settingRow, pressed && styles.settingRowPressed]}>
            <Ionicons name="log-out-outline" size={24} color={COLORS.destructive} />
            <GlobalText style={[styles.settingTitle, styles.signOutTitle]}>{t('profile.signOut')}</GlobalText>
          </Pressable>
        </View>
      </ScrollView>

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
