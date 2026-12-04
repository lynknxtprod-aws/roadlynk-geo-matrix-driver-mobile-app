import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { AlarmModal } from '../components/modules/AlarmModal';
import { useLanguage } from './LanguageContext';
import { prepareAlarm, startAlarm, stopAlarm } from '../services/alarm';

type AlarmInfo = {
  title: string;
  message: string;
  /** Text of the popup's button (default "Stop alarm"). */
  stopLabel?: string;
  /**
   * When true the popup's button only hides the popup: the sound and vibration keep
   * going until someone calls `stop()` (e.g. the bag-count form after a submit).
   */
  keepRinging?: boolean;
};

interface AlarmContextType {
  /** Sound + vibration are on (the popup may already be hidden). */
  isRinging: boolean;
  triggerAlarm: (info?: Partial<AlarmInfo>) => Promise<void>;
  stop: () => Promise<void>;
}

const AlarmContext = createContext<AlarmContextType | undefined>(undefined);

export const AlarmProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useLanguage();
  // What the full-screen popup shows; null when it's hidden.
  const [alarm, setAlarm] = useState<AlarmInfo | null>(null);
  const [isRinging, setIsRinging] = useState(false);
  const ringingRef = useRef(false);

  const triggerAlarm = useCallback(async (info?: Partial<AlarmInfo>) => {
    const next = { title: t('alarm.title'), message: t('alarm.defaultMessage'), ...info };
    // A keepRinging alarm that's already going (popup hidden while the driver fills the
    // form) isn't popped up again; startAlarm just makes sure the sound is on.
    if (!(ringingRef.current && next.keepRinging)) setAlarm(next);
    ringingRef.current = true;
    setIsRinging(true);
    try {
      await startAlarm(next.title, next.message);
    } catch (e) {
      console.warn('[alarm] could not start', e);
    }
  }, [t]);

  const stop = useCallback(async () => {
    setAlarm(null);
    ringingRef.current = false;
    setIsRinging(false);
    await stopAlarm();
  }, []);

  const onPopupButton = useCallback(() => {
    if (alarm?.keepRinging) setAlarm(null); // hide the popup, keep ringing
    else stop();
  }, [alarm, stop]);

  useEffect(() => {
    // Set up the alarm channel + permission early so the first alarm isn't delayed by a prompt.
    prepareAlarm().catch(() => {});
    return () => {
      stopAlarm();
    };
  }, []);

  const value = useMemo(() => ({ isRinging, triggerAlarm, stop }), [isRinging, triggerAlarm, stop]);

  return (
    <AlarmContext.Provider value={value}>
      {children}
      <AlarmModal
        visible={!!alarm}
        title={alarm?.title ?? ''}
        message={alarm?.message ?? ''}
        stopLabel={alarm?.stopLabel}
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
