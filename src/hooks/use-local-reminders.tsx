import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { TranslationKey } from '@/constants/translations';
import { useI18n } from '@/hooks/use-i18n';
import { usePlanner } from '@/hooks/use-planner';
import type { Homework, Lesson, PlannerData } from '@/types/planner';

const ANDROID_CHANNEL = 'planner-reminders';
let permissionRequestedThisLaunch = false;
let reconciliationQueue: Promise<void> = Promise.resolve();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function lessonReminderTime(lesson: Lesson) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(lesson.startTime);
  if (!match) return null;

  const start = Number(match[1]) * 60 + Number(match[2]) - 10;
  const adjustedDay = lesson.dayOfWeek + Math.floor(start / 1440);
  const weekday = ((adjustedDay - 1 + 7) % 7) + 1;
  const reminderMinute = (start % 1440 + 1440) % 1440;
  return {
    weekday: weekday % 7 + 1,
    hour: Math.floor(reminderMinute / 60),
    minute: reminderMinute % 60,
  };
}

function homeworkReminderDate(homework: Homework, now: Date) {
  if (homework.done || !/^\d{4}-\d{2}-\d{2}$/.test(homework.dueDate)) return null;
  const [year, month, day] = homework.dueDate.split('-').map(Number);
  const date = new Date(year, month - 1, day, 9, 0, 0, 0);
  if (localDateKey(date) !== homework.dueDate || date <= now) return null;
  return date;
}

function isPermissionGranted(
  permissions: Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>
) {
  return (
    permissions.granted ||
    (Platform.OS === 'ios' && permissions.ios?.status === IosAuthorizationStatus.PROVISIONAL)
  );
}

async function cancelPlannerReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notification of scheduled) {
    if (notification.content.data?.schoolPilotReminder === true) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
  }
}

async function reconcileReminders(
  planner: PlannerData,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
  isActive: () => boolean
) {
  await cancelPlannerReminders();
  if (!isActive()) return;

  const lessons = planner.lessons.flatMap(lesson => {
    const time = lessonReminderTime(lesson);
    return time ? [{ lesson, time }] : [];
  });
  const now = new Date();
  const homework = planner.homework.flatMap(task => {
    const date = homeworkReminderDate(task, now);
    return date ? [{ task, date }] : [];
  });

  if (lessons.length === 0 && homework.length === 0) {
    return { status: null };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
      name: t('notifications.channelName'),
      importance: AndroidImportance.DEFAULT,
    });
  }

  let permissions = await Notifications.getPermissionsAsync();
  if (!isPermissionGranted(permissions) && permissions.canAskAgain && !permissionRequestedThisLaunch) {
    permissionRequestedThisLaunch = true;
    permissions = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: false, allowSound: true },
    });
  }
  if (!isPermissionGranted(permissions)) {
    return { status: t('notifications.permissionOff') };
  }
  if (!isActive()) return;

  for (const { lesson, time } of lessons) {
    const trigger: Notifications.SchedulableNotificationTriggerInput =
      Platform.OS === 'ios'
        ? {
            type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
            weekday: time.weekday,
            hour: time.hour,
            minute: time.minute,
            repeats: true,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: time.weekday,
            hour: time.hour,
            minute: time.minute,
            channelId: ANDROID_CHANNEL,
          };
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t('notifications.lessonTitle', { subject: lesson.subject }),
        body: t('notifications.lessonBody', {
          room: lesson.room ? t('notifications.room', { room: lesson.room }) : '',
        }),
        data: { schoolPilotReminder: true },
      },
      trigger,
    });
    if (!isActive()) return;
  }

  for (const { task, date } of homework) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t('notifications.homeworkTitle'),
        body: `${task.subject}: ${task.text}`,
        data: { schoolPilotReminder: true },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL } : {}),
      },
    });
    if (!isActive()) return;
  }

  return {
    status: t('notifications.status'),
  };
}

export function LocalReminderSync() {
  const { planner, loading, setNotificationStatus } = usePlanner();
  const { language, t } = useI18n();

  useEffect(() => {
    if (loading) return;
    let active = true;
    const nextSync = reconciliationQueue.then(async () => {
      if (!active) return;
      const result = await reconcileReminders(planner, t, () => active);
      if (active) setNotificationStatus(result?.status ?? null);
    });
    reconciliationQueue = nextSync.catch((error: unknown) => {
      if (active) {
        setNotificationStatus(
          error instanceof Error
            ? t('notifications.scheduleError', { error: error.message })
            : t('notifications.scheduleErrorGeneric')
        );
      }
    });

    return () => {
      active = false;
    };
  }, [language, loading, planner, setNotificationStatus, t]);

  return null;
}
