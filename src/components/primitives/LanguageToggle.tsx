import React from "react";
import { Pressable, View } from "react-native";

import { styles } from "../../styles/primitives/LanguageToggle";
import { useLanguage } from "../../context/LanguageContext";
import { GlobalText } from "../GlobalText";

export const LanguageToggle = () => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <View style={styles.container}>
      {(["ta", "en"] as const).map((option) => {
        const selected = language === option;
        const label = t(option === "ta" ? "language.tamil" : "language.english");
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={t(
              option === "ta" ? "language.switchToTamil" : "language.switchToEnglish",
            )}
            accessibilityState={{ selected }}
            onPress={() => setLanguage(option)}
            style={[styles.option, selected && styles.selectedOption]}
          >
            <GlobalText
              style={[
                styles.label,
                option === "ta" && styles.tamilLabel,
                selected && styles.selectedLabel,
              ]}
            >
              {label}
            </GlobalText>
          </Pressable>
        );
      })}
    </View>
  );
};
