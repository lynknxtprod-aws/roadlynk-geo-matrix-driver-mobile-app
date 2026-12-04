import React, { useRef, useState } from 'react';
import { Image, TextInputInstance, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import IMAGES from '../../../constants/images';
import { useAuth } from '../../../context/AuthContext';
import { API_ERRORS, getErrorCode, getErrorMessage } from '../../../services/api';
import { isValidMobileNumber } from '../../../services/auth';
import { styles } from '../../../styles/auth/LoginScreen';
import { GlobalText } from '../../GlobalText';
import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';
import { TextField } from '../../primitives/TextField';

type FieldErrors = { mobileNumber?: string; password?: string };

const validate = (mobileNumber: string, password: string): FieldErrors => {
  const errors: FieldErrors = {};
  if (!mobileNumber.trim()) errors.mobileNumber = 'Mobile number is required.';
  else if (!isValidMobileNumber(mobileNumber)) errors.mobileNumber = 'Enter a valid 10-digit mobile number.';
  if (!password) errors.password = 'Password is required.';
  return errors;
};

const loginErrorMessage = (e: unknown) => {
  const code = getErrorCode(e);
  if (code === API_ERRORS.invalidCredentials) return 'Invalid mobile number or password.';
  if (code === API_ERRORS.accountInactive) return 'Your account is inactive. Contact your fleet manager.';
  return getErrorMessage(e, 'Could not sign in. Please try again.');
};

export const LoginScreen = () => {
  const { login } = useAuth();
  const passwordRef = useRef<TextInputInstance>(null);

  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const errors = validate(mobileNumber, password);
    setFieldErrors(errors);
    setFormError(null);
    if (errors.mobileNumber || errors.password) return;

    setIsSubmitting(true);
    try {
      await login({ mobileNumber, password });
      // On success MainNavigator switches from the Auth stack to the Main tabs.
    } catch (e) {
      setFormError(loginErrorMessage(e));
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}>
        <Image source={IMAGES.logo} style={styles.logo} resizeMode="contain" accessibilityLabel="RoadLynk" />

        <Card style={styles.card}>
        <View style={styles.header}>
          <GlobalText style={styles.eyebrow}>Driver app</GlobalText>
          <GlobalText style={styles.title}>Sign in</GlobalText>
          <GlobalText style={styles.subtitle}>Use your registered mobile number.</GlobalText>
        </View>

        <View style={styles.form}>
          <TextField
            label="Mobile number"
            placeholder="10-digit mobile number"
            value={mobileNumber}
            onChangeText={(text) => {
              setMobileNumber(text);
              if (fieldErrors.mobileNumber) setFieldErrors((e) => ({ ...e, mobileNumber: undefined }));
            }}
            error={fieldErrors.mobileNumber}
            keyboardType="phone-pad"
            maxLength={16}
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
            label="Password"
            placeholder="Enter your password"
            isPassword
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (fieldErrors.password) setFieldErrors((e) => ({ ...e, password: undefined }));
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

          {!!formError && (
            <GlobalText accessibilityRole="alert" style={styles.formError}>
              {formError}
            </GlobalText>
          )}

          <Button title="Sign in" onPress={handleSubmit} loading={isSubmitting} style={styles.submit} />
        </View>
        </Card>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};
