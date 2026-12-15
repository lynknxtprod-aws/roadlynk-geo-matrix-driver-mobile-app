import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { styles } from "../../styles/primitives/LanguageToggle";
import { useLanguage } from "../../context/LanguageContext";
import { GlobalText } from "../GlobalText";

/** தமிழ் | English, with a dark pill that slides to the chosen language. */
export const LanguageToggle = () => {
  const { language, setLanguage, t } = useLanguage();
  const [optionWidth, setOptionWidth] = useState(0);
  const position = useSharedValue(language === "en" ? 1 : 0);

  useEffect(() => {
    position.set(withTiming(language === "en" ? 1 : 0, { duration: 240, easing: Easing.out(Easing.cubic) }));
  }, [language, position]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.get() * optionWidth }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.pill, { width: optionWidth }, pillStyle]} />
      {(["ta", "en"] as const).map((option) => {
        const selected = language === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={t(
              option === "ta" ? "language.switchToTamil" : "language.switchToEnglish",
            )}
            accessibilityState={{ selected }}
            hitSlop={{ top: 8, bottom: 8 }}
            onLayout={option === "ta" ? (e) => setOptionWidth(e.nativeEvent.layout.width) : undefined}
            onPress={() => setLanguage(option)}
            style={styles.option}
          >
            <GlobalText style={[styles.label, selected && styles.selectedLabel]}>
              {t(option === "ta" ? "language.tamil" : "language.english")}
            </GlobalText>
          </Pressable>
        );
      })}
    </View>
  );
};
