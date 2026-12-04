import React, { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlobalText } from '../components/GlobalText';
import { COLORS } from '../constants/theme';
import { localizeKnownText } from '../i18n/translations';
import { useLanguage } from './LanguageContext';
import { styles } from '../styles/modules/Toast';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  title?: string;
  message: string;
  type?: ToastType;
  duration?: number;
}

interface ToastContextType {
  showToast: (options: ToastOptions) => void;
  hideToast: () => void;
}

const TOAST_STYLE: Record<ToastType, { color: string; icon: keyof typeof Ionicons.glyphMap }> = {
  success: { color: COLORS.success, icon: 'checkmark-circle' },
  error: { color: COLORS.destructive, icon: 'alert-circle' },
  warning: { color: COLORS.warning, icon: 'warning' },
  info: { color: COLORS.info, icon: 'information-circle' },
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [toast, setToast] = useState<Required<Omit<ToastOptions, 'title' | 'duration'>> & { title?: string }>({
    message: '',
    type: 'info',
  });
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(-100));
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const { language, t } = useLanguage();

  const hideToast = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -100, duration: 300, useNativeDriver: true }),
    ]).start(() => setVisible(false));
  }, [opacity, translateY]);

  const showToast = useCallback(
    ({ title, message, type = 'info', duration = 4000 }: ToastOptions) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      setToast({ title, message, type });
      setVisible(true);

      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(translateY, {
          toValue: insets.top + 10,
          damping: 15,
          stiffness: 120,
          useNativeDriver: true,
        }),
      ]).start();

      timeoutRef.current = setTimeout(hideToast, duration);
    },
    [hideToast, insets.top, opacity, translateY],
  );

  const value = useMemo(() => ({ showToast, hideToast }), [showToast, hideToast]);
  const { color, icon } = TOAST_STYLE[toast.type];
  const title = toast.title ? localizeKnownText(toast.title, language) : undefined;
  const message = localizeKnownText(toast.message, language);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {visible && (
        <Animated.View
          accessibilityRole="alert"
          style={[styles.container, { borderLeftColor: color, opacity, transform: [{ translateY }] }]}>
          <Ionicons name={icon} size={22} color={color} />
          <View style={styles.textWrap}>
            {!!title && <GlobalText style={styles.title}>{title}</GlobalText>}
            <GlobalText style={styles.message}>{message}</GlobalText>
          </View>
          <TouchableOpacity accessibilityLabel={t('common.dismiss')} hitSlop={8} onPress={hideToast}>
            <Ionicons name="close" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
};
