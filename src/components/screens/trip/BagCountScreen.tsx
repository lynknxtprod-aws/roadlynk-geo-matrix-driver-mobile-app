import React, { useCallback, useEffect, useState } from "react";
import { BackHandler, Pressable, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { ms } from "../../../constants/responsive";
import { COLORS } from "../../../constants/theme";
import { useAlarm } from "../../../context/AlarmContext";
import { useLanguage } from "../../../context/LanguageContext";
import { useToast } from "../../../context/ToastContext";
import { localizeKnownText } from "../../../i18n/translations";
import { localizedErrorMessage } from "../../../utils/localizedErrorMessage";
import type { RootStackParamList } from "../../../navigation/MainNavigator";
import { API_ERRORS, getErrorCode } from "../../../services/api";
import { submitBagCount } from "../../../services/trips";
import { styles } from "../../../styles/trip/BagCountScreen";
import { GlobalText } from "../../GlobalText";
import { ScreenHeader } from "../../modules/ScreenHeader";
import { Button } from "../../primitives/Button";
import { TextField } from "../../primitives/TextField";

type Props = NativeStackScreenProps<RootStackParamList, "BagCount">;
type Answer = "yes" | "no";

const OPTIONS: { value: Answer; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "yes", icon: "cube" },
  { value: "no", icon: "close-circle" },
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
  const { language, t } = useLanguage();
  const { isRinging, stop: stopAlarm } = useAlarm();

  const [answer, setAnswer] = useState<Answer | null>(null);
  const [count, setCount] = useState("");
  const [countError, setCountError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const close = () => {
    stopAlarm(); // the alarm rings until the form is done
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.reset({ index: 0, routes: [{ name: "Main" }] });
  };

  // Never leave the alarm ringing once the form is gone (closed, logout, trip ended).
  useEffect(() => () => void stopAlarm(), [stopAlarm]);

  // Block the Android back button while the form is on screen.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
      return () => sub.remove();
    }, []),
  );

  const handleSubmit = async () => {
    setFormError(null);
    if (!answer) {
      setFormError(t("bag.chooseAnswer"));
      return;
    }
    if (answer === "yes" && !/^\d+$/.test(count.trim())) {
      setCountError(t("bag.invalidCount"));
      return;
    }

    setIsSubmitting(true);
    try {
      await submitBagCount(
        tripId,
        answer === "yes"
          ? { answer: "yes", bagCount: parseInt(count.trim(), 10) }
          : { answer: "no" },
      );
      showToast({
        type: "success",
        title: t("bag.sentTitle"),
        message: t("bag.sentMessage"),
      });
      close();
    } catch (e) {
      setIsSubmitting(false);
      const code = getErrorCode(e);
      if (code === API_ERRORS.bagCountAlreadySubmitted) {
        showToast({ type: "info", message: t("bag.alreadySubmitted") });
        close();
        return;
      }
      if (code === API_ERRORS.tripNotFound) {
        showToast({ type: "warning", message: t("bag.tripInactive") });
        close();
        return;
      }
      if (code === API_ERRORS.bagCountNotAvailable) {
        // Not due yet: close rather than trap the driver on a form they can't submit.
        showToast({ type: "info", message: t("bag.notOpen") });
        close();
        return;
      }
      setFormError(localizedErrorMessage(e, language, "bag.submitError"));
    }
  };
  const displayedFormError = formError
    ? localizeKnownText(formError, language)
    : null;

  return (
    <View style={styles.root}>
      <ScreenHeader title={t("bag.title")} />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        <View style={styles.form}>
          <View style={styles.intro}>
            <View style={styles.iconChip}>
              <Ionicons
                name="cube-outline"
                size={ms(36)}
                color={COLORS.accent}
              />
            </View>
            <View style={styles.introText}>
              <GlobalText style={styles.title}>{t("bag.question")}</GlobalText>
              {!!truckNumber && (
                <GlobalText style={styles.subtitle}>
                  {t("bag.truck", { number: truckNumber })}
                </GlobalText>
              )}
              {isRinging && (
                <GlobalText style={styles.ringingNote}>
                  {t("bag.alarmNote")}
                </GlobalText>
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
                  style={({ pressed }) => [
                    styles.option,
                    selected && styles.optionSelected,
                    pressed && styles.optionPressed,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{
                    checked: selected,
                    disabled: isSubmitting,
                  }}
                >
                  <Ionicons
                    name={o.icon}
                    size={20}
                    color={selected ? COLORS.textOnPrimary : COLORS.textMuted}
                  />
                  <GlobalText
                    style={[
                      styles.optionLabel,
                      selected && styles.optionLabelSelected,
                    ]}
                  >
                    {t(o.value === "yes" ? "bag.yes" : "bag.no")}
                  </GlobalText>
                </Pressable>
              );
            })}
          </View>

          {answer === "yes" && (
            <TextField
              label={t("bag.numberLabel")}
              // placeholder={t('bag.numberPlaceholder')}
              value={count}
              onChangeText={(text) => {
                setCount(text.replace(/\D/g, ""));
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

          {!!displayedFormError && (
            <GlobalText accessibilityRole="alert" style={styles.formError}>
              {displayedFormError}
            </GlobalText>
          )}

          <Button
            title={t("bag.submit")}
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={!answer}
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
};
