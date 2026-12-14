import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { AlarmModal } from '../components/modules/AlarmModal';
import { useLanguage } from './LanguageContext';
import { prepareAlarm, startAlarm, stopAlarm } from '../services/alarm';

type AlarmInfo = {
  title: string;
  message: string;
  /** Called when the driver closes the alarm with the popup's button (not on `stop()`). */
  onClosed?: () => void;
};

interface AlarmContextType {
  triggerAlarm: (info?: Partial<AlarmInfo>) => Promise<void>;
  stop: () => Promise<void>;
}

const AlarmContext = createContext<AlarmContextType | undefined>(undefined);

export const AlarmProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useLanguage();
  // What the full-screen popup shows; null when it's hidden.
  const [alarm, setAlarm] = useState<AlarmInfo | null>(null);

  const triggerAlarm = useCallback(async (info?: Partial<AlarmInfo>) => {
    const next = { title: t('alarm.title'), message: t('alarm.defaultMessage'), ...info };
    setAlarm(next);
    try {
      await startAlarm(next.title, next.message);
    } catch (e) {
      console.warn('[alarm] could not start', e);
    }
  }, [t]);

  const stop = useCallback(async () => {
    setAlarm(null);
    await stopAlarm();
  }, []);

  const onPopupButton = useCallback(() => {
    alarm?.onClosed?.();
    void stop();
  }, [alarm, stop]);

  useEffect(() => {
    // Set up the alarm channel + permission early so the first alarm isn't delayed by a prompt.
    prepareAlarm().catch(() => {});
    return () => {
      stopAlarm();
    };
  }, []);

  const value = useMemo(() => ({ triggerAlarm, stop }), [triggerAlarm, stop]);

  return (
    <AlarmContext.Provider value={value}>
      {children}
      <AlarmModal
        visible={!!alarm}
        title={alarm?.title ?? ''}
        message={alarm?.message ?? ''}
        onStop={onPopupButton}
      />
    </AlarmContext.Provider>
  );
};

export const useAlarm = (): AlarmContextType => {
  const ctx = useContext(AlarmContext);
  if (!ctx) throw new Error('useAlarm must be used inside <AlarmProvider>');
  return ctx;
};
