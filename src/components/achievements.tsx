import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ACHIEVEMENTS } from '@/constants/achievements';
import { LANGUAGE_LOCALES } from '@/constants/translations';
import { useAchievements } from '@/hooks/use-achievements';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';

export function AchievementSummaryCard() {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const { unlocked, loading, open } = useAchievements();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const unlockedCount = ACHIEVEMENTS.filter(achievement =>
    unlocked.some(item => item.id === achievement.id)
  ).length;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={open}
      style={({ pressed }) => [styles.summaryCard, pressed && styles.pressed]}>
      <View style={styles.summaryIcon}>
        <SymbolView
          name={{ ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' }}
          tintColor={colors.accent}
          size={22}
        />
      </View>
      <View style={styles.summaryCopy}>
        <Text style={styles.summaryTitle}>{t('achievements.title')}</Text>
        <Text style={styles.summarySubtitle}>
          {loading
            ? t('achievements.loading')
            : t('achievements.summary', { unlocked: unlockedCount, total: ACHIEVEMENTS.length })}
        </Text>
      </View>
      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
        tintColor={colors.secondaryText}
        size={16}
      />
    </Pressable>
  );
}

export function AchievementsModal() {
  const { colors } = useAppTheme();
  const { language, t } = useI18n();
  const { counters, unlocked, loading, storageError, visible, close } = useAchievements();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const unlockedById = new Map(unlocked.map(item => [item.id, item.date]));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <Text style={styles.modalTitle}>{t('achievements.title')}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('achievements.close')}
              onPress={close}
              style={styles.closeButton}>
              <SymbolView
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                tintColor={colors.secondaryText}
                size={18}
              />
            </Pressable>
          </View>
          <Text style={styles.modalSubtitle}>{t('achievements.subtitle')}</Text>
          {loading ? (
            <Text style={styles.note}>{t('achievements.loading')}</Text>
          ) : (
            <>
              {storageError && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {t(storageError)}
                </Text>
              )}
              <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
                {ACHIEVEMENTS.map(achievement => {
                  const date = unlockedById.get(achievement.id);
                  const current = counters[achievement.counter];
                  const progress = Math.min(1, current / achievement.target);
                  const isUnlocked = date !== undefined;
                  return (
                    <View
                      key={achievement.id}
                      style={[
                        styles.achievementCard,
                        !isUnlocked && styles.lockedCard,
                        isUnlocked && styles.unlockedCard,
                      ]}>
                      <View style={styles.achievementIcon}>
                        <SymbolView
                          name={achievement.icon}
                          tintColor={isUnlocked ? colors.accent : colors.secondaryText}
                          size={20}
                        />
                      </View>
                      <View style={styles.achievementContent}>
                        <Text style={[styles.achievementTitle, !isUnlocked && styles.lockedText]}>
                          {t(achievement.titleKey)}
                        </Text>
                        <Text style={styles.achievementDescription}>
                          {t(achievement.descriptionKey)}
                        </Text>
                        {isUnlocked ? (
                          <Text style={styles.unlockedDate}>
                            {t('achievements.unlockedOn', {
                              date: new Date(`${date}T00:00:00`).toLocaleDateString(
                                LANGUAGE_LOCALES[language],
                                { year: 'numeric', month: 'long', day: 'numeric' }
                              ),
                            })}
                          </Text>
                        ) : (
                          <View style={styles.progressRow}>
                            <View
                              accessibilityRole="progressbar"
                              accessibilityValue={{
                                min: 0,
                                max: achievement.target,
                                now: Math.min(current, achievement.target),
                              }}
                              style={styles.progressTrack}>
                              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
                            </View>
                            <Text style={styles.progressText}>
                              {t('achievements.progress', {
                                current: Math.min(current, achievement.target),
                                target: achievement.target,
                              })}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

export function AchievementBanner() {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const { bannerAchievement, dismissBanner } = useAchievements();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const achievement = ACHIEVEMENTS.find(item => item.id === bannerAchievement);

  useEffect(() => {
    if (!bannerAchievement) return;
    const timer = setTimeout(dismissBanner, 3500);
    return () => clearTimeout(timer);
  }, [bannerAchievement, dismissBanner]);

  if (!achievement) return null;

  return (
    <View pointerEvents="none" style={styles.banner}>
      <SymbolView
        name={{ ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' }}
        tintColor={colors.accent}
        size={22}
      />
      <Text accessibilityLiveRegion="polite" style={styles.bannerText}>
        {t('achievements.banner', { title: t(achievement.titleKey) })}
      </Text>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    summaryCard: {
      alignItems: 'center',
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      gap: 12,
      paddingVertical: 16,
    },
    summaryIcon: {
      alignItems: 'center',
      height: 28,
      justifyContent: 'center',
      width: 28,
    },
    summaryCopy: { flex: 1 },
    summaryTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
    summarySubtitle: { color: colors.secondaryText, fontSize: 13, marginTop: 3 },
    backdrop: {
      alignItems: 'center',
      backgroundColor: colors.backdrop,
      flex: 1,
      justifyContent: 'center',
      padding: 16,
    },
    modalCard: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      maxHeight: '90%',
      maxWidth: 500,
      padding: 24,
      width: '100%',
    },
    header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
    modalTitle: { color: colors.text, fontSize: 32, fontWeight: '700' },
    closeButton: { alignItems: 'center', borderRadius: 18, height: 36, justifyContent: 'center', width: 36 },
    modalSubtitle: { color: colors.secondaryText, fontSize: 13, lineHeight: 18, marginBottom: 16, marginTop: 4 },
    list: { gap: 8, paddingBottom: 2 },
    achievementCard: {
      alignItems: 'flex-start',
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      flexDirection: 'row',
      gap: 16,
      padding: 16,
    },
    lockedCard: { opacity: 0.58 },
    unlockedCard: { backgroundColor: colors.accentSurface },
    achievementIcon: {
      alignItems: 'center',
      height: 32,
      justifyContent: 'center',
      width: 32,
    },
    achievementContent: { flex: 1 },
    achievementTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
    lockedText: { color: colors.secondaryText },
    achievementDescription: { color: colors.secondaryText, fontSize: 15, lineHeight: 21, marginTop: 4 },
    unlockedDate: { color: colors.secondaryText, fontSize: 13, marginTop: 8 },
    progressRow: { alignItems: 'center', flexDirection: 'row', gap: 12, marginTop: 12 },
    progressTrack: { backgroundColor: colors.border, borderRadius: 3, flex: 1, height: 4, overflow: 'hidden' },
    progressFill: { backgroundColor: colors.accent, borderRadius: 3, height: 4 },
    progressText: { color: colors.secondaryText, fontSize: 13, minWidth: 42, textAlign: 'right' },
    note: { color: colors.secondaryText, fontSize: 15, paddingVertical: 16 },
    error: { color: colors.danger, fontSize: 13, marginBottom: 12 },
    banner: {
      alignItems: 'center',
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      flexDirection: 'row',
      gap: 12,
      left: 16,
      paddingHorizontal: 16,
      paddingVertical: 14,
      position: 'absolute',
      right: 16,
      top: 60,
      zIndex: 1000,
    },
    bannerText: { color: colors.text, flex: 1, fontSize: 15, fontWeight: '600' },
    pressed: { opacity: 0.7 },
  });
}
