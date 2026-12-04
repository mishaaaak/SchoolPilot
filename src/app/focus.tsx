import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PlannerPage } from '@/components/planner-page';
import { FocusStatistics } from '@/components/focus-statistics';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';
import { usePomodoro } from '@/hooks/use-pomodoro';
import { useStudySessions } from '@/hooks/use-study-sessions';

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const remaining = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remaining}`;
}

export default function FocusScreen() {
  const { sessions, loading, storageError, recordWorkSession } = useStudySessions();
  const { phase, remainingSeconds, isRunning, start, pause, reset } = usePomodoro(recordWorkSession);
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const durationSeconds = phase === 'work' ? 25 * 60 : 5 * 60;
  const progress = (durationSeconds - remainingSeconds) / durationSeconds;

  return (
    <PlannerPage title={t('tabs.focus')} subtitle={t('focus.subtitle')}>
      <View style={styles.timerSection}>
        <Text style={styles.phase}>{t(phase === 'work' ? 'focus.phaseWork' : 'focus.phaseBreak')}</Text>
        <Text accessibilityLiveRegion="polite" style={styles.time}>
          {formatTime(remainingSeconds)}
        </Text>
        <Text style={styles.duration}>{t(phase === 'work' ? 'focus.workDuration' : 'focus.breakDuration')}</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            onPress={isRunning ? pause : start}>
            <Text style={styles.primaryText}>{t(isRunning ? 'focus.pause' : 'focus.start')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            onPress={reset}>
            <Text style={styles.secondaryText}>{t('focus.reset')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: true }}
            disabled
            style={[styles.secondaryButton, styles.disabledButton]}>
            <Text style={styles.secondaryText}>{t('focus.skip')}</Text>
          </Pressable>
        </View>
        <Text style={styles.sessionCount}>
          {t('focus.sessionsCompleted', { count: sessions.length })}
        </Text>
      </View>
      <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>{t('focus.howItWorks')}</Text>
        <Text style={styles.tipText}>
          {t('focus.instructions')}
        </Text>
      </View>
      <FocusStatistics sessions={sessions} loading={loading} storageError={storageError} />
    </PlannerPage>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    timerSection: { alignItems: 'center', paddingVertical: 32 },
    phase: { color: colors.secondaryText, fontSize: 13, fontWeight: '600', letterSpacing: 1.2 },
    time: {
      color: colors.text,
      fontSize: 64,
      fontVariant: ['tabular-nums'],
      fontWeight: '700',
      marginTop: 8,
    },
    duration: { color: colors.secondaryText, fontSize: 13, marginTop: 4 },
    progressTrack: {
      backgroundColor: colors.border,
      borderRadius: 3,
      height: 4,
      marginTop: 28,
      maxWidth: 320,
      overflow: 'hidden',
      width: '100%',
    },
    progressFill: { backgroundColor: colors.accent, borderRadius: 3, height: 4 },
    actions: { flexDirection: 'row', gap: 8, marginTop: 24, width: '100%' },
    primaryButton: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: 12,
      flex: 1,
      justifyContent: 'center',
      minHeight: 48,
      paddingHorizontal: 8,
    },
    primaryText: { color: colors.accentText, fontSize: 15, fontWeight: '600' },
    secondaryButton: {
      alignItems: 'center',
      borderColor: colors.border,
      borderRadius: 12,
      borderWidth: 1,
      flex: 1,
      justifyContent: 'center',
      minHeight: 48,
      paddingHorizontal: 8,
    },
    secondaryText: { color: colors.text, fontSize: 15, fontWeight: '600' },
    disabledButton: { opacity: 0.55 },
    sessionCount: { color: colors.secondaryText, fontSize: 13, marginTop: 20 },
    tipCard: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      padding: 16,
    },
    tipTitle: { color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: 8 },
    tipText: { color: colors.secondaryText, fontSize: 15, lineHeight: 22 },
    pressed: { opacity: 0.7 },
  });
}
