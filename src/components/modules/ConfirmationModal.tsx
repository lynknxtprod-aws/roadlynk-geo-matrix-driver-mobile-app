import React from 'react';
import { Modal, Pressable, View } from 'react-native';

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
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationModal = ({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) => {
  const { t } = useLanguage();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel={t('common.close')}>
      {/* Inner Pressable stops taps on the card from closing the modal. */}
      <Pressable style={styles.card} onPress={() => {}}>
        <GlobalText style={styles.title}>{title}</GlobalText>
        {!!message && <GlobalText style={styles.message}>{message}</GlobalText>}
        <View style={styles.actions}>
          <Button title={cancelText ?? t('common.cancel')} variant="secondary" onPress={onCancel} style={styles.action} />
          <Button
            title={confirmText ?? t('common.confirm')}
            variant={destructive ? 'danger' : 'primary'}
            loading={loading}
            onPress={onConfirm}
            style={styles.action}
          />
        </View>
      </Pressable>
    </Pressable>
    </Modal>
  );
};
