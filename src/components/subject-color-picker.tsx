import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SUBJECT_COLORS, type SubjectColor } from '@/constants/subject-colors';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';

export function SubjectColorPicker({
  value,
  onChange,
}: {
  value: SubjectColor;
  onChange: (color: SubjectColor) => void;
}) {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const selectedColor = SUBJECT_COLORS.find(color => color.value === value) ?? SUBJECT_COLORS[0];

  return (
    <View style={styles.container}>
      {SUBJECT_COLORS.map(color => {
        const selected = value === color.value;
        return (
          <Pressable
            key={color.value}
            accessibilityRole="button"
            accessibilityLabel={t('color.accessibility', { color: t(color.translationKey) })}
            accessibilityState={{ selected }}
            onPress={() => onChange(color.value)}
            style={[
              styles.option,
              { backgroundColor: color.value },
              selected && { borderColor: colors.text },
            ]}
          />
        );
      })}
      <Text style={[styles.selectedColor, { color: colors.secondaryText }]}>
        {t(selectedColor.translationKey)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  option: { borderColor: 'transparent', borderRadius: 12, borderWidth: 2, height: 24, width: 24 },
  selectedColor: { fontSize: 13, marginLeft: 4 },
});
