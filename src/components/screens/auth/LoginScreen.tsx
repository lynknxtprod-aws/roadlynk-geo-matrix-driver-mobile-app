import React, { useRef, useState } from "react";
import { Image, TextInputInstance, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";

import IMAGES from "../../../constants/images";
import { useAuth } from "../../../context/AuthContext";
import { useLanguage } from "../../../context/LanguageContext";
import {
  isValidMobileNumber,
  normalizeMobileNumber,
} from "../../../services/auth";
import { localizeKnownText } from "../../../i18n/translations";
import { localizedErrorMessage } from "../../../utils/localizedErrorMessage";
import type { TranslationKey } from "../../../i18n/translations";
import { styles } from "../../../styles/auth/LoginScreen";
import { GlobalText } from "../../GlobalText";
import { Button } from "../../primitives/Button";
import { TextField } from "../../primitives/TextField";

type FieldErrors = { mobileNumber?: string; password?: string };

const validate = (
  mobileNumber: string,
  password: string,
  t: (key: TranslationKey) => string,
): FieldErrors => {
  const errors: FieldErrors = {};
  if (!mobileNumber.trim()) errors.mobileNumber = t("login.mobileRequired");
  else if (!isValidMobileNumber(mobileNumber))
    errors.mobileNumber = t("login.mobileInvalid");
  if (!password) errors.password = t("login.passwordRequired");
  return errors;
};

export const LoginScreen = () => {
  const { login } = useAuth();
  const { language, t } = useLanguage();
  const passwordRef = useRef<TextInputInstance>(null);

  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const errors = validate(mobileNumber, password, t);
    setFieldErrors(errors);
    setFormError(null);
    if (errors.mobileNumber || errors.password) return;

    setIsSubmitting(true);
    try {
      await login({ mobileNumber, password });
      // On success MainNavigator switches from the Auth stack to the Main tabs.
    } catch (e) {
      setFormError(localizedErrorMessage(e, language, "login.failed"));
      setIsSubmitting(false);
    }
  };
  const displayedFormError = formError
    ? localizeKnownText(formError, language)
    : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        <View style={styles.main}>
          <View style={styles.hero}>
            <Image
              source={IMAGES.logo}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="RoadLynk"
            />
            <View style={styles.brandAccent} />
          </View>

          <View style={styles.form}>
            <TextField
              label={t("login.mobile")}
              prefix="+91"
              appearance="filled"
              value={mobileNumber}
              onChangeText={(text) => {
                setMobileNumber(normalizeMobileNumber(text).slice(0, 10));
                if (fieldErrors.mobileNumber)
                  setFieldErrors((e) => ({ ...e, mobileNumber: undefined }));
              }}
              error={fieldErrors.mobileNumber}
              keyboardType="phone-pad"
              maxLength={10}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="tel"
              textContentType="telephoneNumber"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
              editable={!isSubmitting}
            />

            <TextField
              ref={passwordRef}
              label={t("login.password")}
              appearance="filled"
              isPassword
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (fieldErrors.password)
                  setFieldErrors((e) => ({ ...e, password: undefined }));
              }}
              error={fieldErrors.password}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
              editable={!isSubmitting}
            />

            {!!displayedFormError && (
              <GlobalText accessibilityRole="alert" style={styles.formError}>
                {displayedFormError}
              </GlobalText>
            )}

            <Button
              title={t("login.title")}
              variant="primary"
              onPress={handleSubmit}
              loading={isSubmitting}
              style={styles.submit}
            />
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};
