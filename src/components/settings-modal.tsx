import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ThemeSelector } from '@/components/theme-selector';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';

const LANGUAGE_OPTIONS = [
  { value: 'en', key: 'settings.english' },
  { value: 'uk', key: 'settings.ukrainian' },
] as const;

export function SettingsModal() {
  const { colors } = useAppTheme();
  const { language, setLanguage, t, loading, error, settingsVisible, closeSettings } = useI18n();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Modal
      visible={settingsVisible}
      transparent
      animationType="fade"
      onRequestClose={closeSettings}
      statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>{t('settings.title')}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('settings.close')}
                onPress={closeSettings}
                style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  tintColor={colors.secondaryText}
                  size={18}
                />
              </Pressable>
            </View>
            <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
            <View style={styles.options}>
              {LANGUAGE_OPTIONS.map(option => {
                const selected = language === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: loading }}
                    disabled={loading}
                    onPress={() => setLanguage(option.value)}
                    style={({ pressed }) => [
                      styles.option,
                      selected && styles.selectedOption,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[styles.optionText, selected && styles.selectedOptionText]}>
                      {t(option.key)}
                    </Text>
                    {selected && (
                      <SymbolView
                        name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                        tintColor={colors.accent}
                        size={17}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
            {loading ? (
              <Text style={styles.note}>{t('settings.loading')}</Text>
            ) : error ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {t(error)}
              </Text>
            ) : (
              <Text style={styles.note}>{t('settings.saved')}</Text>
            )}
            <ThemeSelector />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    backdrop: {
      alignItems: 'center',
      backgroundColor: colors.backdrop,
      flex: 1,
      justifyContent: 'center',
      padding: 20,
    },
    card: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      maxHeight: '90%',
      maxWidth: 420,
      paddingHorizontal: 24,
      paddingTop: 24,
      width: '100%',
    },
    content: { paddingBottom: 24 },
    header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
    title: { color: colors.text, fontSize: 32, fontWeight: '700' },
    closeButton: { alignItems: 'center', borderRadius: 18, height: 36, justifyContent: 'center', width: 36 },
    sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: 12, marginTop: 24 },
    options: { flexDirection: 'row', gap: 8 },
    option: {
      alignItems: 'center',
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 12,
      borderWidth: 1,
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'center',
      minHeight: 48,
      paddingHorizontal: 8,
    },
    selectedOption: { backgroundColor: colors.accentSurface, borderColor: colors.accent },
    optionText: { color: colors.text, fontSize: 15, fontWeight: '500' },
    selectedOptionText: { color: colors.accent, fontWeight: '600' },
    note: { color: colors.secondaryText, fontSize: 13, marginTop: 12 },
    error: { color: colors.danger, fontSize: 13, marginTop: 12 },
    pressed: { opacity: 0.7 },
  });
}
