import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Pressable, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { COLORS } from '../../../constants/theme';
import { useAlarm } from '../../../context/AlarmContext';
import { useToast } from '../../../context/ToastContext';
import type { RootStackParamList } from '../../../navigation/MainNavigator';
import { API_ERRORS, getErrorCode, getErrorMessage } from '../../../services/api';
import { submitBagCount } from '../../../services/trips';
import { styles } from '../../../styles/trip/BagCountScreen';
import { GlobalText } from '../../GlobalText';
import { ScreenHeader } from '../../modules/ScreenHeader';
import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';
import { TextField } from '../../primitives/TextField';

type Props = NativeStackScreenProps<RootStackParamList, 'BagCount'>;
type Answer = 'yes' | 'no';

const OPTIONS: { value: Answer; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'yes', label: 'Yes, there are bags', icon: 'cube' },
  { value: 'no', label: 'No bags', icon: 'close-circle' },
];

/**
 * Bag-count form, opened from the "Bag count required" push, the Home prompt,
 * or automatically while the current trip has `bagCountPending: true`.
 *
 * Mandatory: there is no Later/close button, and Android back and the iOS swipe
 * (gestureEnabled: false in MainNavigator) can't dismiss it. It closes only after
 * the bag count is submitted, was already submitted, or the trip is no longer active.
 * The bag-count alarm keeps ringing while this form is open and stops when it closes.
 */
export const BagCountScreen = ({ navigation, route }: Props) => {
  const { tripId, truckNumber } = route.params;
  const { showToast } = useToast();
  const { isRinging, stop: stopAlarm } = useAlarm();

  const [answer, setAnswer] = useState<Answer | null>(null);
  const [count, setCount] = useState('');
  const [countError, setCountError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const close = () => {
    stopAlarm(); // the alarm rings until the form is done
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  // Never leave the alarm ringing once the form is gone (closed, logout, trip ended).
  useEffect(() => () => void stopAlarm(), [stopAlarm]);

  // Block the Android back button while the form is on screen.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => sub.remove();
    }, []),
  );

  const handleSubmit = async () => {
    setFormError(null);
    if (!answer) {
      setFormError('Choose whether there are bags in the truck.');
      return;
    }
    if (answer === 'yes' && !/^\d+$/.test(count.trim())) {
      setCountError('Enter the number of bags (whole number).');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitBagCount(
        tripId,
        answer === 'yes' ? { answer: 'yes', bagCount: parseInt(count.trim(), 10) } : { answer: 'no' },
      );
      showToast({ type: 'success', title: 'Bag count sent', message: 'Thank you. Your bag count was submitted.' });
      close();
    } catch (e) {
      setIsSubmitting(false);
      const code = getErrorCode(e);
      if (code === API_ERRORS.bagCountAlreadySubmitted) {
        showToast({ type: 'info', message: 'The bag count for this trip was already submitted.' });
        close();
        return;
      }
      if (code === API_ERRORS.tripNotFound) {
        showToast({ type: 'warning', message: 'This trip is no longer active.' });
        close();
        return;
      }
      if (code === API_ERRORS.bagCountNotAvailable) {
        // Not due yet: close rather than trap the driver on a form they can't submit.
        showToast({ type: 'info', message: 'The bag count is not open for this trip yet.' });
        close();
        return;
      }
      setFormError(getErrorMessage(e, 'Could not send the bag count. Please try again.'));
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Trip alert" title="Bag count" />
      <KeyboardAwareScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" bottomOffset={24}>
        <Card style={styles.card}>
          <View style={styles.intro}>
            <View style={styles.iconChip}>
              <Ionicons name="cube-outline" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.introText}>
              <GlobalText style={styles.title}>Are there bags in the truck?</GlobalText>
              {!!truckNumber && <GlobalText style={styles.subtitle}>Truck {truckNumber}</GlobalText>}
              {isRinging && (
                <GlobalText style={styles.ringingNote}>The alarm stops when you submit the bag count.</GlobalText>
              )}
            </View>
          </View>

          <View style={styles.options} accessibilityRole="radiogroup">
            {OPTIONS.map((o) => {
              const selected = answer === o.value;
              return (
                <Pressable
                  key={o.value}
                  onPress={() => {
                    setAnswer(o.value);
                    setFormError(null);
                    setCountError(undefined);
                  }}
                  disabled={isSubmitting}
                  style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.optionPressed]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: isSubmitting }}
                >
                  <Ionicons name={o.icon} size={22} color={selected ? COLORS.accent : COLORS.textMuted} />
                  <GlobalText style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{o.label}</GlobalText>
                </Pressable>
              );
            })}
          </View>

          {answer === 'yes' && (
            <TextField
              label="Number of bags"
              placeholder="e.g. 12"
              value={count}
              onChangeText={(text) => {
                setCount(text.replace(/\D/g, ''));
                if (countError) setCountError(undefined);
              }}
              error={countError}
              keyboardType="number-pad"
              maxLength={6}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              editable={!isSubmitting}
              autoFocus
            />
          )}

          {!!formError && (
            <GlobalText accessibilityRole="alert" style={styles.formError}>
              {formError}
            </GlobalText>
          )}

          <Button title="Submit bag count" onPress={handleSubmit} loading={isSubmitting} disabled={!answer} />
        </Card>
      </KeyboardAwareScrollView>
    </View>
  );
};
