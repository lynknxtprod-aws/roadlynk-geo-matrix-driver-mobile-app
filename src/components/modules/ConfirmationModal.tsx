import React from 'react';
import { Modal, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ms } from '../../constants/responsive';
import { COLORS, SPACING } from '../../constants/theme';
import { styles } from '../../styles/modules/ConfirmationModal';
import { useLanguage } from '../../context/LanguageContext';
import { GlobalText } from '../GlobalText';
import { Button } from '../primitives/Button';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  loading?: boolean;
  /** Icon above the title; defaults to a warning for destructive actions, else a question mark. */
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  onConfirm: () => void;
  onCancel: () => void;
}

/** Full-screen confirmation: icon, title and message centred, actions at the bottom. Android back = cancel. */
export const ConfirmationModal = ({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  destructive = false,
  loading = false,
  icon,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) => {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const iconName = icon ?? (destructive ? 'warning-outline' : 'help-circle-outline');

  return (
    <Modal
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={[styles.root, { paddingTop: insets.top + SPACING.xl, paddingBottom: insets.bottom + SPACING.xl }]}>
        <View style={styles.content}>
          <View style={[styles.iconCircle, destructive && styles.iconCircleDestructive]}>
            <Ionicons name={iconName} size={ms(44)} color={destructive ? COLORS.destructive : COLORS.text} />
          </View>
          <GlobalText style={styles.title}>{title}</GlobalText>
          {!!message && <GlobalText style={styles.message}>{message}</GlobalText>}
        </View>
        <View style={styles.actions}>
          <Button
            title={confirmText ?? t('common.confirm')}
            variant={destructive ? 'danger' : 'primary'}
            loading={loading}
            onPress={onConfirm}
            style={styles.action}
          />
          <Button
            title={cancelText ?? t('common.cancel')}
            variant="secondary"
            disabled={loading}
            onPress={onCancel}
            style={styles.action}
          />
        </View>
      </View>
    </Modal>
  );
};
