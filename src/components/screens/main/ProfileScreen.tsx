import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useAuth } from '../../../context/AuthContext';
import { styles } from '../../../styles/main/ProfileScreen';
import { GlobalText } from '../../GlobalText';
import { ConfirmationModal } from '../../modules/ConfirmationModal';
import { ScreenHeader } from '../../modules/ScreenHeader';
import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const ProfileScreen = () => {
  const { session, logout } = useAuth();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const driverName = session?.driver.driverName ?? '';
  const mobileNumber = session?.driver.mobileNumber ?? '';

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    // MainNavigator switches back to the Auth stack; this screen unmounts.
  };

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Account" title="Profile" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.userCard}>
          <View style={styles.avatar}>
            <GlobalText style={styles.avatarText}>{initials(driverName)}</GlobalText>
          </View>
          <View style={styles.userText}>
            <GlobalText style={styles.name} numberOfLines={1}>
              {driverName}
            </GlobalText>
            <GlobalText style={styles.role}>{mobileNumber ? `Driver · ${mobileNumber}` : 'Driver'}</GlobalText>
          </View>
        </Card>

        <Button title="Sign out" variant="secondary" onPress={() => setConfirmVisible(true)} />
      </ScrollView>

      <ConfirmationModal
        visible={confirmVisible}
        title="Sign out?"
        message="You will need to sign in again to see your trips."
        confirmText="Sign out"
        destructive
        loading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmVisible(false)}
      />
    </View>
  );
};
