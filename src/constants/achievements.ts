import type { TranslationKey } from '@/constants/translations';

export type AchievementCounters = {
  homeworkCompletions: number;
  completionDates: string[];
  highestHomeworkStreak: number;
  pomodoroSessions: number;
  focusMinutes: number;
  lessonsAdded: number;
};

type AchievementProgressCounter = Exclude<keyof AchievementCounters, 'completionDates'>;

export const ACHIEVEMENTS = [
  {
    id: 'first-homework',
    titleKey: 'achievements.firstHomework.title',
    descriptionKey: 'achievements.firstHomework.description',
    icon: { ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' },
    counter: 'homeworkCompletions',
    target: 1,
  },
  {
    id: 'homework-streak-3',
    titleKey: 'achievements.streak3.title',
    descriptionKey: 'achievements.streak3.description',
    icon: { ios: 'flame.fill', android: 'local_fire_department', web: 'local_fire_department' },
    counter: 'highestHomeworkStreak',
    target: 3,
  },
  {
    id: 'homework-streak-7',
    titleKey: 'achievements.streak7.title',
    descriptionKey: 'achievements.streak7.description',
    icon: { ios: 'flame.fill', android: 'local_fire_department', web: 'local_fire_department' },
    counter: 'highestHomeworkStreak',
    target: 7,
  },
  {
    id: 'homework-streak-30',
    titleKey: 'achievements.streak30.title',
    descriptionKey: 'achievements.streak30.description',
    icon: { ios: 'flame.fill', android: 'local_fire_department', web: 'local_fire_department' },
    counter: 'highestHomeworkStreak',
    target: 30,
  },
  {
    id: 'homework-10',
    titleKey: 'achievements.homework10.title',
    descriptionKey: 'achievements.homework10.description',
    icon: { ios: 'books.vertical.fill', android: 'auto_stories', web: 'auto_stories' },
    counter: 'homeworkCompletions',
    target: 10,
  },
  {
    id: 'homework-50',
    titleKey: 'achievements.homework50.title',
    descriptionKey: 'achievements.homework50.description',
    icon: { ios: 'graduationcap.fill', android: 'school', web: 'school' },
    counter: 'homeworkCompletions',
    target: 50,
  },
  {
    id: 'first-pomodoro',
    titleKey: 'achievements.firstPomodoro.title',
    descriptionKey: 'achievements.firstPomodoro.description',
    icon: { ios: 'timer', android: 'timer', web: 'timer' },
    counter: 'pomodoroSessions',
    target: 1,
  },
  {
    id: 'pomodoro-10',
    titleKey: 'achievements.pomodoro10.title',
    descriptionKey: 'achievements.pomodoro10.description',
    icon: { ios: 'timer', android: 'timer', web: 'timer' },
    counter: 'pomodoroSessions',
    target: 10,
  },
  {
    id: 'focus-5-hours',
    titleKey: 'achievements.focus5Hours.title',
    descriptionKey: 'achievements.focus5Hours.description',
    icon: { ios: 'hourglass', android: 'hourglass_empty', web: 'hourglass_empty' },
    counter: 'focusMinutes',
    target: 300,
  },
  {
    id: 'first-lesson',
    titleKey: 'achievements.firstLesson.title',
    descriptionKey: 'achievements.firstLesson.description',
    icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
    counter: 'lessonsAdded',
    target: 1,
  },
] as const satisfies readonly {
  id: string;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  icon: { ios: string; android: string; web: string };
  counter: AchievementProgressCounter;
  target: number;
}[];

export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];

export type UnlockedAchievement = {
  id: string;
  date: string;
};

export type AchievementData = {
  counters: AchievementCounters;
  unlocked: UnlockedAchievement[];
};

export const EMPTY_ACHIEVEMENT_DATA: AchievementData = {
  counters: {
    homeworkCompletions: 0,
    completionDates: [],
    highestHomeworkStreak: 0,
    pomodoroSessions: 0,
    focusMinutes: 0,
    lessonsAdded: 0,
  },
  unlocked: [],
};
