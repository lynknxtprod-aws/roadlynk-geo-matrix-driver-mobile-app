import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';

import { ms } from '../../constants/responsive';
import { COLORS } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { RING_SIZE, styles } from '../../styles/modules/UnloadingSummary';
import { GlobalText } from '../GlobalText';

/** Bag counts; total and remaining are null when the trip has no bag count. */
interface UnloadingSummaryProps {
  total: number | null;
  unloaded: number;
  remaining: number | null;
  completed: boolean;
}

const STROKE = ms(7);
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Progress ring with the total, unloaded and remaining bags beside it. */
export const UnloadingSummary = ({ total, unloaded, remaining, completed }: UnloadingSummaryProps) => {
  const { language, t } = useLanguage();
  const format = (count: number | null) =>
    count === null ? '—' : count.toLocaleString(language === 'ta' ? 'ta-IN' : 'en-IN');

  // Rounded down, so 100% only shows when every bag is off.
  const percent = total ? Math.min(100, Math.floor((unloaded / total) * 100)) : null;

  return (
    <View style={styles.container}>
      {percent !== null && (
        <View
          style={styles.ring}
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: percent }}>
          <Svg width={RING_SIZE} height={RING_SIZE} style={styles.ringSvg}>
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={COLORS.muted}
              strokeWidth={STROKE}
            />
            {percent > 0 && (
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={completed ? COLORS.success : COLORS.warning}
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={[CIRCUMFERENCE, CIRCUMFERENCE]}
                strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
              />
            )}
          </Svg>
          {completed && <Ionicons name="checkmark" size={ms(24)} color={COLORS.success} />}
          <GlobalText style={[styles.percent, completed && styles.percentDone]}>{percent}%</GlobalText>
        </View>
      )}
      <View style={styles.rows}>
        <View style={styles.row} accessible>
          <GlobalText style={styles.label}>{t('unload.totalQuantity')}</GlobalText>
          <GlobalText style={styles.value}>{format(total)}</GlobalText>
        </View>
        <View style={[styles.row, styles.rowDivided]} accessible>
          <GlobalText style={styles.label}>{t('unload.unloadedQuantity')}</GlobalText>
          <GlobalText style={[styles.value, completed && styles.textDone]}>{format(unloaded)}</GlobalText>
        </View>
        {!!remaining && (
          <View style={[styles.row, styles.rowDivided]} accessible>
            <GlobalText style={styles.label}>{t('unload.remainingLabel')}</GlobalText>
            <GlobalText style={[styles.value, unloaded > 0 && styles.textActive]}>{format(remaining)}</GlobalText>
          </View>
        )}
      </View>
    </View>
  );
};
