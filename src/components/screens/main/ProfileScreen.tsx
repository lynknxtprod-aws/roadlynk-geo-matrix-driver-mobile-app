import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, useNavigation } from '@react-navigation/native';

import { ms } from '../../../constants/responsive';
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
import { UnloadingSummary } from '../../modules/UnloadingSummary';
import { Button } from '../../primitives/Button';
import { LanguageToggle } from '../../primitives/LanguageToggle';

/** "+917639564979" → "+91 76395 64979"; other formats stay as they are. */
const formatMobile = (value: string) => value.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3');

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
  const { trip, error, isLoading, isRefreshing, refresh } = useCurrentTrip(session?.driver.companyId);
  const [confirmLogoutVisible, setConfirmLogoutVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const driverName = session?.driver.driverName ?? '';
  const initials = getInitials(driverName);
  const mobileNumber = session?.driver.mobileNumber ?? '';
  const displayedTripError = error ? localizeKnownText(error, language) : null;

  const unloading = trip && {
    ...unloadingTotals(trip.trip.bagCount, trip.trip.unloadings),
    remaining: trip.trip.bagCount,
    // The server sets this by itself once no bags are left on the truck.
    completed: trip.trip.unloadingCompleted === true,
  };

  // "Check for trip" keeps the message in place while it looks; only the first load shows the spinner.
  const isFirstLoad = isLoading && !isRefreshing;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    // MainNavigator switches back to the Auth stack; this screen unmounts.
  };

  const openUnloadBag = () => {
    if (!trip || !unloading) return;
    const { position } = trip;
    navigation.navigate('UnloadBag', {
      tripId: trip.trip.id,
      total: unloading.total,
      remaining: unloading.remaining,
      lastPosition: position ? { lat: position.lat, lng: position.lng } : null,
    });
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('profile.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, styles.identity]}>
          <View style={styles.avatar} accessible={false}>
            {initials ? (
              <GlobalText style={styles.avatarText}>{initials}</GlobalText>
            ) : (
              <Ionicons name="person" size={26} color={COLORS.accent} />
            )}
          </View>
          <View style={styles.identityDetails}>
            <GlobalText style={styles.name} numberOfLines={2}>
              {driverName || t('common.driver')}
            </GlobalText>
            {!!mobileNumber && (
              <View style={styles.phone}>
                <Ionicons name="call-outline" size={ms(14)} color={COLORS.textMuted} />
                <GlobalText style={styles.phoneNumber}>{formatMobile(mobileNumber)}</GlobalText>
              </View>
            )}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.statusBody}>
            {!trip && (
              <View style={styles.statusHeader}>
                <Ionicons name="cube-outline" size={ms(17)} color={COLORS.textMuted} />
                <GlobalText style={styles.statusTitle}>{t('unload.status')}</GlobalText>
                {!isFirstLoad && !displayedTripError && (
                  <View style={styles.pill}>
                    <View style={styles.pillDot} />
                    <GlobalText style={styles.pillText}>{t('profile.standby')}</GlobalText>
                  </View>
                )}
              </View>
            )}

            {trip && displayedTripError && (
              <View style={styles.tripError}>
                <Ionicons name="cloud-offline-outline" size={16} color={COLORS.destructive} />
                <GlobalText style={styles.tripErrorText}>{displayedTripError}</GlobalText>
              </View>
            )}

            {unloading && <UnloadingSummary {...unloading} />}

            {unloading ? (
              !unloading.completed && (
                <Button
                  title={t('unload.open')}
                  icon="add"
                  variant="dark"
                  onPress={openUnloadBag}
                  style={styles.unloadButton}
                />
              )
            ) : isFirstLoad ? (
              <View style={styles.tripLoading}>
                <ActivityIndicator color={COLORS.accent} />
              </View>
            ) : (
              <View style={styles.emptyBox}>
                {displayedTripError ? (
                  // The trip failed to load: say so instead of claiming there is none.
                  <GlobalText style={styles.tripErrorText}>{displayedTripError}</GlobalText>
                ) : (
                  <>
                    <GlobalText style={styles.boxTitle}>{t('home.noActiveTrip')}</GlobalText>
                    <GlobalText style={styles.boxMessage}>{t('unload.noTrip')}</GlobalText>
                  </>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isRefreshing, busy: isRefreshing }}
                  disabled={isRefreshing}
                  onPress={() => void refresh()}
                  hitSlop={8}
                  style={({ pressed }) => [styles.checkTrip, pressed && styles.pressed]}>
                  <View style={styles.checkTripIcon}>
                    {isRefreshing ? (
                      <ActivityIndicator size="small" color={COLORS.accent} />
                    ) : (
                      <Ionicons name="sync-outline" size={20} color={COLORS.accent} />
                    )}
                  </View>
                  <GlobalText style={styles.checkTripText}>{t('profile.checkTrip')}</GlobalText>
                </Pressable>
              </View>
            )}
          </View>

          {unloading?.completed && (
            <View style={styles.doneFooter} accessible accessibilityLiveRegion="polite">
              <Ionicons name="checkmark-circle" size={20} color={COLORS.successStrong} />
              <GlobalText style={styles.doneFooterText}>{t('profile.unloadingDone')}</GlobalText>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.iconBox}>
              <Ionicons name="globe-outline" size={ms(20)} color={COLORS.textMuted} />
            </View>
            <GlobalText style={styles.settingTitle}>{t('profile.language')}</GlobalText>
            <LanguageToggle />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoggingOut, busy: isLoggingOut }}
            disabled={isLoggingOut}
            onPress={() => setConfirmLogoutVisible(true)}
            style={({ pressed }) => [styles.settingRow, styles.divided, pressed && styles.pressed]}>
            <View style={[styles.iconBox, styles.iconBoxSignOut]}>
              <Ionicons name="log-out-outline" size={ms(20)} color={COLORS.destructive} />
            </View>
            <GlobalText style={[styles.settingTitle, styles.signOutTitle]}>{t('profile.signOut')}</GlobalText>
            <Ionicons name="chevron-forward" size={ms(17)} color={COLORS.textMuted} />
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
        icon="log-out-outline"
        loading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogoutVisible(false)}
      />
    </View>
  );
};
