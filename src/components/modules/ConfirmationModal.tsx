import React from 'react';
import { Modal, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ms } from '../../constants/responsive';
import { COLORS } from '../../constants/theme';
import { styles } from '../../styles/modules/ConfirmationModal';
import { useLanguage } from '../../context/LanguageContext';
import { GlobalText } from '../GlobalText';
import { Button } from '../primitives/Button';
import { BottomSheet } from './BottomSheet';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  loading?: boolean;
  /** Icon beside the title; defaults to a warning for destructive actions, else a question mark. */
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation in a bottom sheet: icon, title and message, with both actions below. Android back = cancel. */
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
  const iconName = icon ?? (destructive ? 'warning-outline' : 'help-circle-outline');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {
        if (!loading) onCancel();
      }}
    >
      <BottomSheet onClose={onCancel} locked={loading}>
        <View style={styles.content}>
          <View style={[styles.iconBox, destructive && styles.iconBoxDestructive]}>
            <Ionicons name={iconName} size={ms(22)} color={destructive ? COLORS.destructive : COLORS.text} />
          </View>
          <View style={styles.text}>
            <GlobalText style={styles.title}>{title}</GlobalText>
            {!!message && <GlobalText style={styles.message}>{message}</GlobalText>}
          </View>
        </View>
        <View style={styles.actions}>
          <Button
            title={cancelText ?? t('common.cancel')}
            variant="secondary"
            disabled={loading}
            onPress={onCancel}
            style={styles.action}
          />
          <Button
            title={confirmText ?? t('common.confirm')}
            variant={destructive ? 'danger' : 'primary'}
            loading={loading}
            onPress={onConfirm}
            style={styles.action}
          />
        </View>
      </BottomSheet>
    </Modal>
  );
};
