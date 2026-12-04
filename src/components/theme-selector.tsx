import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ThemePreference } from '@/constants/theme';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';

const OPTIONS: { value: ThemePreference; translationKey: 'theme.light' | 'theme.dark' | 'theme.system' }[] = [
  { value: 'light', translationKey: 'theme.light' },
  { value: 'dark', translationKey: 'theme.dark' },
  { value: 'system', translationKey: 'theme.system' },
];

export function ThemeSelector() {
  const { colors, preference, setPreference, loading, error } = useAppTheme();
  const { t } = useI18n();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: { marginTop: 24 },
        title: { color: colors.text, fontSize: 18, fontWeight: '600' },
        description: { color: colors.secondaryText, fontSize: 13, lineHeight: 18, marginTop: 4, marginBottom: 12 },
        options: {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: 12,
          borderWidth: 1,
          flexDirection: 'row',
          gap: 4,
          padding: 4,
        },
        option: { alignItems: 'center', borderRadius: 9, flex: 1, justifyContent: 'center', minHeight: 40 },
        selected: { backgroundColor: colors.accentSurface },
        optionText: { color: colors.secondaryText, fontSize: 13, fontWeight: '500' },
        selectedText: { color: colors.accent, fontWeight: '600' },
        message: { color: colors.secondaryText, fontSize: 13, marginTop: 10 },
        error: { color: colors.danger, fontSize: 13, marginTop: 10 },
        disabled: { opacity: 0.6 },
      }),
    [colors]
  );

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{t('theme.title')}</Text>
      <Text style={styles.description}>{t('theme.choose')}</Text>
      <View style={[styles.options, loading && styles.disabled]}>
        {OPTIONS.map(option => {
          const selected = preference === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: loading }}
              disabled={loading}
              onPress={() => setPreference(option.value)}
              style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.disabled]}>
              <Text style={[styles.optionText, selected && styles.selectedText]}>{t(option.translationKey)}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {t(error)}
        </Text>
      ) : (
        <Text style={styles.message}>{loading ? t('theme.loading') : t('theme.saved')}</Text>
      )}
    </View>
  );
}
