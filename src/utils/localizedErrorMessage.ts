import { API_ERRORS, getErrorCode, getErrorMessage } from "../services/api";
import { translate } from "../i18n/translations";
import type { AppLanguage, TranslationKey } from "../i18n/translations";

const API_ERROR_KEYS: Record<string, TranslationKey> = {
  [API_ERRORS.validation]: "error.validation",
  [API_ERRORS.tripNotFound]: "error.tripNotFound",
  [API_ERRORS.bagCountNotAvailable]: "error.bagNotOpen",
  [API_ERRORS.bagCountAlreadySubmitted]: "error.bagAlreadySubmitted",
  [API_ERRORS.dealerNotEntered]: "unload.dealerNotEntered",
  [API_ERRORS.unloadExceedsRemaining]: "unload.exceedsRemaining",
  [API_ERRORS.invalidCredentials]: "login.invalidCredentials",
  [API_ERRORS.accountInactive]: "login.accountInactive",
};

export const localizedErrorMessage = (
  error: unknown,
  language: AppLanguage,
  fallbackKey: TranslationKey,
): string => {
  const code = getErrorCode(error);
  if (code && API_ERROR_KEYS[code]) return translate(language, API_ERROR_KEYS[code]);
  if (language === "en") return getErrorMessage(error, translate(language, fallbackKey));
  return translate(language, fallbackKey);
};
