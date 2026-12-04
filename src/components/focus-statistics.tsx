import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SectionTitle } from '@/components/planner-page';
import type { TranslationKey } from '@/constants/translations';
import type { StudySession } from '@/hooks/use-study-sessions';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';

const WEEKDAY_SHORT_KEYS = [
  'weekday.short.monday',
  'weekday.short.tuesday',
  'weekday.short.wednesday',
  'weekday.short.thursday',
  'weekday.short.friday',
  'weekday.short.saturday',
  'weekday.short.sunday',
] as const;

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getWeekStartKey(date: Date) {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return localDateKey(monday);
}

export function FocusStatistics({
  sessions,
  loading,
  storageError,
}: {
  sessions: StudySession[];
  loading: boolean;
  storageError: Extract<TranslationKey, `errors.${string}`> | null;
}) {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const todayKey = localDateKey(new Date());
  const weekStartKey = getWeekStartKey(new Date());
  const todayMinutes = sessions
    .filter(session => session.date === todayKey)
    .reduce((total, session) => total + session.minutes, 0);
  const weekMinutes = sessions
    .filter(session => session.date >= weekStartKey && session.date <= todayKey)
    .reduce((total, session) => total + session.minutes, 0);
  const chartDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = localDateKey(date);
    return {
      key,
      label: t(WEEKDAY_SHORT_KEYS[(date.getDay() + 6) % 7]),
      minutes: sessions
        .filter(session => session.date === key)
        .reduce((total, session) => total + session.minutes, 0),
    };
  });
  const maxChartMinutes = Math.max(0, ...chartDays.map(day => day.minutes));

  return (
    <View>
      <SectionTitle>{t('stats.title')}</SectionTitle>
      {loading ? (
        <Text style={styles.empty}>{t('stats.loading')}</Text>
      ) : storageError && sessions.length === 0 ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {t(storageError)}
        </Text>
      ) : sessions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{t('stats.emptyTitle')}</Text>
          <Text style={styles.empty}>
            {t('stats.emptyText')}
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          {storageError && (
            <Text accessibilityRole="alert" style={styles.error}>
              {t(storageError)}
            </Text>
          )}
          <View style={styles.metrics}>
            <Metric label={t('stats.today')} value={t('stats.minutes', { count: todayMinutes })} styles={styles} />
            <Metric
              label={t('stats.thisWeek')}
              value={t('stats.minutes', { count: weekMinutes })}
              styles={styles}
            />
            <Metric label={t('stats.totalSessions')} value={`${sessions.length}`} styles={styles} />
          </View>
          <Text style={styles.chartTitle}>{t('stats.lastSevenDays')}</Text>
          <View accessibilityLabel={t('stats.chartAccessibility')} style={styles.chart}>
            {chartDays.map(day => {
              const height = day.minutes === 0 ? 3 : Math.max(8, (day.minutes / maxChartMinutes) * 96);
              return (
                <View key={day.key} style={styles.chartDay}>
                  <Text style={styles.barValue}>{day.minutes ? day.minutes : ''}</Text>
                  <View style={styles.barArea}>
                    <View style={[styles.bar, { backgroundColor: colors.accent, height }]} />
                  </View>
                  <Text style={styles.dayLabel}>{day.label}</Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.chartHint}>{t('stats.chartHint')}</Text>
        </View>
      )}
    </View>
  );
}

function Metric({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      marginBottom: 16,
      padding: 16,
    },
    emptyCard: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      marginBottom: 16,
      padding: 16,
    },
    metrics: { flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
    metric: {
      flexGrow: 1,
      minWidth: 0,
    },
    metricValue: { color: colors.text, fontSize: 16, fontWeight: '600' },
    metricLabel: { color: colors.secondaryText, fontSize: 13, lineHeight: 18, marginTop: 4 },
    chartTitle: { color: colors.text, fontSize: 18, fontWeight: '600', marginTop: 24 },
    chart: { flexDirection: 'row', height: 132, justifyContent: 'space-between', marginTop: 12 },
    chartDay: { alignItems: 'center', flex: 1 },
    barValue: { color: colors.secondaryText, fontSize: 13, height: 18 },
    barArea: { alignItems: 'center', flex: 1, justifyContent: 'flex-end', width: '100%' },
    bar: { borderTopLeftRadius: 3, borderTopRightRadius: 3, maxWidth: 22, minWidth: 10, width: '65%' },
    dayLabel: { color: colors.secondaryText, fontSize: 13, marginTop: 6 },
    chartHint: { color: colors.secondaryText, fontSize: 13, marginTop: 8, textAlign: 'center' },
    emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '600' },
    empty: { color: colors.secondaryText, fontSize: 15, lineHeight: 22, marginTop: 6 },
    error: { color: colors.danger, fontSize: 13, lineHeight: 18, marginBottom: 12 },
  });
}
