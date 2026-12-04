import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AchievementSummaryCard } from '@/components/achievements';
import { SettingsButton } from '@/components/settings-button';
import { LANGUAGE_LOCALES } from '@/constants/translations';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';
import { usePlanner } from '@/hooks/use-planner';
import type { Homework, Lesson } from '@/types/planner';

const WEEKDAY_KEYS = [
  'weekday.monday',
  'weekday.tuesday',
  'weekday.wednesday',
  'weekday.thursday',
  'weekday.friday',
] as const;

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function findNextLesson(lessons: Lesson[], now: Date) {
  const today = (now.getDay() + 6) % 7 + 1;
  const upcoming = lessons.flatMap(lesson => {
    if (lesson.dayOfWeek < 1 || lesson.dayOfWeek > 5) return [];
    let daysAhead = (lesson.dayOfWeek - today + 7) % 7;
    const [hours, minutes] = lesson.startTime.split(':').map(Number);
    if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return [];

    const date = new Date(now);
    date.setDate(now.getDate() + daysAhead);
    date.setHours(hours, minutes, 0, 0);
    if (daysAhead === 0 && date <= now) {
      daysAhead = 7;
      date.setDate(now.getDate() + daysAhead);
    }
    return [{ lesson, date }];
  });

  upcoming.sort((a, b) => a.date.getTime() - b.date.getTime());
  return upcoming[0] ?? null;
}

function dateLabel(date: Date, now: Date, language: 'en' | 'uk', t: ReturnType<typeof useI18n>['t']) {
  if (localDateKey(date) === localDateKey(now)) return t('date.today');
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (localDateKey(date) === localDateKey(tomorrow)) return t('date.tomorrow');
  return date.toLocaleDateString(LANGUAGE_LOCALES[language], { weekday: 'long', month: 'short', day: 'numeric' });
}

function timeLeftLabel(date: Date, now: Date, t: ReturnType<typeof useI18n>['t']) {
  const minutesLeft = Math.max(1, Math.ceil((date.getTime() - now.getTime()) / 60_000));
  if (minutesLeft < 60) return t('today.timeLeftMinutes', { count: minutesLeft });
  const hours = Math.floor(minutesLeft / 60);
  const minutes = minutesLeft % 60;
  return minutes
    ? t('today.timeLeftHoursMinutes', { hours, minutes })
    : t('today.timeLeftHours', { count: hours });
}

function getHomeworkStreak(homework: Homework[], now: Date) {
  const completedDays = new Set(
    homework.flatMap(task => {
      if (!task.completedAt) return [];
      const completedAt = new Date(task.completedAt);
      return Number.isNaN(completedAt.getTime()) ? [] : [localDateKey(completedAt)];
    })
  );
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  if (!completedDays.has(localDateKey(date))) {
    date.setDate(date.getDate() - 1);
    if (!completedDays.has(localDateKey(date))) return 0;
  }

  let streak = 0;
  while (completedDays.has(localDateKey(date))) {
    streak += 1;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export default function TodayScreen() {
  const { planner, setPlanner, loading, storageError, notificationStatus } = usePlanner();
  const { colors } = useAppTheme();
  const { language, t } = useI18n();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const now = new Date();
  const todayKey = localDateKey(now);

  const nextLesson = findNextLesson(planner.lessons, now);
  const streak = getHomeworkStreak(planner.homework, now);
  const streakRemainder = streak % 10;
  const streakLastTwoDigits = streak % 100;
  const streakTranslationKey =
    streak === 1
      ? 'today.streakDay'
      : language === 'uk' &&
          streakRemainder >= 2 &&
          streakRemainder <= 4 &&
          (streakLastTwoDigits < 12 || streakLastTwoDigits > 14)
        ? 'today.streakFew'
        : 'today.streakDays';
  const dueToday = planner.homework
    .filter(task => task.dueDate === todayKey)
    .sort((a, b) => a.text.localeCompare(b.text));
  const reminders = [
    ...(nextLesson && localDateKey(nextLesson.date) === todayKey && nextLesson.date > now
      ? [`${nextLesson.lesson.subject} ${t('today.lessonStartsAt')} ${nextLesson.lesson.startTime}.`]
      : []),
    ...dueToday.filter(task => !task.done).map(task => `${task.subject}: ${task.text} ${t('today.assignmentDueToday')}`),
  ];
  const dateLine = now.toLocaleDateString(LANGUAGE_LOCALES[language], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const toggleHomework = (id: string) => {
    setPlanner(current => ({
      ...current,
      homework: current.homework.map(task =>
        task.id === id
          ? {
              ...task,
              done: !task.done,
              completedAt: task.done ? null : new Date().toISOString(),
            }
          : task
      ),
    }));
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.dateLine}>{dateLine}</Text>
            <Text style={styles.title}>{t('tabs.today')}</Text>
          </View>
          <SettingsButton />
        </View>
        <Text style={styles.muted}>{t('today.loading')}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.dateLine}>{dateLine}</Text>
            <Text style={styles.title}>{t('tabs.today')}</Text>
          </View>
          <SettingsButton />
        </View>
        {storageError && <Text style={styles.error}>{t(storageError)}</Text>}
        {notificationStatus && <Text style={styles.notificationStatus}>{notificationStatus}</Text>}

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>{t('today.nextLesson')}</Text>
          <View style={styles.divider} />
        </View>
        {nextLesson ? (
          <View style={styles.nextLessonCard}>
            <View style={[styles.subjectStripe, { backgroundColor: nextLesson.lesson.color }]} />
            <View style={styles.lessonContent}>
              <Text style={styles.lessonSubject}>{nextLesson.lesson.subject}</Text>
              <View style={styles.lessonTimeRow}>
                <Text style={styles.lessonTime}>
                  {nextLesson.lesson.startTime}–{nextLesson.lesson.endTime}
                </Text>
                <Text style={styles.timeLeft}>{timeLeftLabel(nextLesson.date, now, t)}</Text>
              </View>
              <Text style={styles.cardDetail}>
                {dateLabel(nextLesson.date, now, language, t)} · {t(WEEKDAY_KEYS[nextLesson.lesson.dayOfWeek - 1])}
                {nextLesson.lesson.room ? ` · ${nextLesson.lesson.room}` : ''}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.empty}>{t('today.noLessons')}</Text>
        )}

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>{t('today.homeworkDue')}</Text>
          <View style={styles.divider} />
        </View>
        {dueToday.length ? (
          dueToday.map(task => (
            <Pressable
              key={task.id}
              accessibilityRole="button"
              accessibilityState={{ checked: task.done }}
              style={({ pressed }) => [styles.homeworkRow, pressed && styles.pressed]}
              onPress={() => toggleHomework(task.id)}>
              <View style={[styles.subjectDot, { backgroundColor: task.color }]} />
              <View style={styles.homeworkText}>
                <Text style={[styles.taskText, task.done && styles.done]}>{task.text}</Text>
                <Text style={styles.taskSubject}>{task.subject}</Text>
              </View>
              <SymbolView
                name={
                  task.done
                    ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
                    : { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' }
                }
                tintColor={task.done ? colors.accent : colors.secondaryText}
                size={22}
              />
            </Pressable>
          ))
        ) : (
          <Text style={styles.empty}>{t('today.nothingDue')}</Text>
        )}

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>{t('today.reminders')}</Text>
          <View style={styles.divider} />
        </View>
        {reminders.length ? (
          reminders.map((reminder, index) => (
            <View key={`${index}-${reminder}`} style={styles.reminder}>
              <View style={styles.reminderDot} />
              <Text style={styles.cardDetail}>{reminder}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.empty}>{t('today.noReminders')}</Text>
        )}

        <View style={styles.compactRow}>
          <SymbolView
            name={{ ios: 'flame', android: 'local_fire_department', web: 'local_fire_department' }}
            tintColor={colors.accent}
            size={20}
          />
          <View style={styles.compactCopy}>
            <Text style={styles.compactTitle}>{t('today.streak')}</Text>
            <Text style={styles.compactDetail}>{t('today.streakHint')}</Text>
          </View>
          <Text style={styles.streakCount}>{t(streakTranslationKey, { count: streak })}</Text>
        </View>

        <AchievementSummaryCard />
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, paddingBottom: 112 },
    header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    dateLine: { color: colors.secondaryText, fontSize: 13, marginBottom: 4, textTransform: 'capitalize' },
    muted: { color: colors.secondaryText, fontSize: 15, paddingVertical: 20 },
    title: { color: colors.text, fontSize: 32, fontWeight: '700' },
    sectionHeading: { alignItems: 'center', flexDirection: 'row', gap: 12, marginBottom: 12, marginTop: 24 },
    sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '600' },
    divider: { backgroundColor: colors.border, flex: 1, height: 1 },
    nextLessonCard: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      flexDirection: 'row',
      minHeight: 132,
      overflow: 'hidden',
    },
    subjectStripe: { width: 4 },
    lessonContent: { flex: 1, justifyContent: 'center', padding: 16 },
    lessonSubject: { color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: 12 },
    lessonTimeRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    lessonTime: { color: colors.text, fontSize: 16, fontWeight: '600' },
    timeLeft: { color: colors.accent, fontSize: 13, fontWeight: '600' },
    cardDetail: { color: colors.secondaryText, fontSize: 13, lineHeight: 18 },
    homeworkRow: {
      alignItems: 'center',
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      gap: 12,
      minHeight: 64,
      paddingVertical: 12,
    },
    subjectDot: { borderRadius: 4, height: 8, width: 8 },
    homeworkText: { flex: 1 },
    taskText: { color: colors.text, fontSize: 16, lineHeight: 22 },
    taskSubject: { color: colors.secondaryText, fontSize: 13, marginTop: 3 },
    done: { color: colors.secondaryText, textDecorationLine: 'line-through' },
    empty: { color: colors.secondaryText, fontSize: 15, lineHeight: 22, paddingVertical: 8 },
    reminder: { alignItems: 'flex-start', flexDirection: 'row', gap: 12, paddingVertical: 8 },
    reminderDot: { backgroundColor: colors.accent, borderRadius: 3, height: 6, marginTop: 6, width: 6 },
    compactRow: {
      alignItems: 'center',
      borderTopColor: colors.border,
      borderTopWidth: 1,
      flexDirection: 'row',
      gap: 12,
      marginTop: 24,
      paddingVertical: 16,
    },
    compactCopy: { flex: 1 },
    compactTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
    compactDetail: { color: colors.secondaryText, fontSize: 13, marginTop: 2 },
    streakCount: { color: colors.text, fontSize: 16, fontWeight: '600' },
    notificationStatus: {
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      color: colors.secondaryText,
      fontSize: 13,
      lineHeight: 18,
      paddingBottom: 12,
    },
    error: { color: colors.danger, fontSize: 13, lineHeight: 18, paddingVertical: 8 },
    pressed: { opacity: 0.65 },
  });
}
