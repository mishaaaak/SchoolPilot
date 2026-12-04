import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ACHIEVEMENTS,
  EMPTY_ACHIEVEMENT_DATA,
  type AchievementData,
  type AchievementId,
  type AchievementCounters,
  type UnlockedAchievement,
} from '@/constants/achievements';
import { usePlanner } from '@/hooks/use-planner';
import { useStudySessions } from '@/hooks/use-study-sessions';

const STORAGE_KEY = 'schoolpilot.achievements.v1';

type AchievementStorageError =
  | 'errors.achievementsInvalid'
  | 'errors.achievementsLoad'
  | 'errors.achievementsSave';

type AchievementsContextValue = {
  counters: AchievementCounters;
  unlocked: UnlockedAchievement[];
  loading: boolean;
  storageError: AchievementStorageError | null;
  visible: boolean;
  open: () => void;
  close: () => void;
  bannerAchievement: string | null;
  dismissBanner: () => void;
};

const AchievementsContext = createContext<AchievementsContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && localDateKey(date) === value;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isAchievementData(value: unknown): value is AchievementData {
  if (!isRecord(value) || !isRecord(value.counters) || !Array.isArray(value.unlocked)) return false;
  const counters = value.counters;
  return (
    isNonNegativeInteger(counters.homeworkCompletions) &&
    Array.isArray(counters.completionDates) &&
    counters.completionDates.every(isDateKey) &&
    isNonNegativeInteger(counters.highestHomeworkStreak) &&
    isNonNegativeInteger(counters.pomodoroSessions) &&
    isNonNegativeInteger(counters.focusMinutes) &&
    isNonNegativeInteger(counters.lessonsAdded) &&
    value.unlocked.every(
      item => isRecord(item) && typeof item.id === 'string' && isDateKey(item.date)
    )
  );
}

function longestStreak(dateKeys: string[]) {
  const sortedDates = [...new Set(dateKeys)].sort();
  let longest = 0;
  let current = 0;
  let previous: Date | null = null;

  for (const key of sortedDates) {
    const date = new Date(`${key}T00:00:00`);
    if (previous) {
      const expected = new Date(previous);
      expected.setDate(expected.getDate() + 1);
      current = localDateKey(expected) === key ? current + 1 : 1;
    } else {
      current = 1;
    }
    longest = Math.max(longest, current);
    previous = date;
  }

  return longest;
}

function getCompletedAtDate(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : localDateKey(date);
}

function hasUnlocked(data: AchievementData, id: AchievementId) {
  return data.unlocked.some(item => item.id === id);
}

export function AchievementsProvider({ children }: PropsWithChildren) {
  const { planner, loading: plannerLoading } = usePlanner();
  const { sessions, loading: sessionsLoading } = useStudySessions();
  const [data, setData] = useState<AchievementData>(EMPTY_ACHIEVEMENT_DATA);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState<AchievementStorageError | null>(null);
  const [visible, setVisible] = useState(false);
  const [bannerQueue, setBannerQueue] = useState<string[]>([]);
  const [trackingReady, setTrackingReady] = useState(false);
  const previousCompletedIds = useRef<Set<string> | null>(null);
  const trackingInitialized = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadAchievements() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!isAchievementData(parsed)) {
            if (active) setStorageError('errors.achievementsInvalid');
          } else if (active) {
            setData(parsed);
          }
        }
      } catch {
        if (active) setStorageError('errors.achievementsLoad');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAchievements();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || !trackingReady || storageError) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {
      setStorageError('errors.achievementsSave');
    });
  }, [data, loading, storageError, trackingReady]);

  useEffect(() => {
    if (loading || plannerLoading || sessionsLoading || storageError) return;

    const completedTasks = planner.homework.filter(task => task.done);
    const completedIds = new Set(completedTasks.map(task => task.id));
    const previousIds = previousCompletedIds.current;
    const newlyCompleted = new Set(
      previousIds ? [...completedIds].filter(id => !previousIds.has(id)) : []
    );
    previousCompletedIds.current = completedIds;

    const completionDates = new Set(data.counters.completionDates);
    for (const task of completedTasks) {
      const date = getCompletedAtDate(task.completedAt);
      if (date) completionDates.add(date);
    }
    if (previousIds) {
      for (const task of completedTasks) {
        if (newlyCompleted.has(task.id) && !task.completedAt) {
          completionDates.add(localDateKey(new Date()));
        }
      }
    }

    const dates = [...completionDates].sort();
    const counters: AchievementCounters = {
      homeworkCompletions:
        previousIds === null
          ? Math.max(data.counters.homeworkCompletions, completedTasks.length)
          : data.counters.homeworkCompletions + newlyCompleted.size,
      completionDates: dates,
      highestHomeworkStreak: Math.max(data.counters.highestHomeworkStreak, longestStreak(dates)),
      pomodoroSessions: Math.max(data.counters.pomodoroSessions, sessions.length),
      focusMinutes: Math.max(
        data.counters.focusMinutes,
        sessions.reduce((total, session) => total + session.minutes, 0)
      ),
      lessonsAdded: Math.max(data.counters.lessonsAdded, planner.lessons.length > 0 ? 1 : 0),
    };

    const unlocked = [...data.unlocked];
    const newlyUnlocked: string[] = [];
    const today = localDateKey(new Date());
    for (const achievement of ACHIEVEMENTS) {
      if (counters[achievement.counter] < achievement.target || hasUnlocked(data, achievement.id)) {
        continue;
      }
      const record = { id: achievement.id, date: today };
      unlocked.push(record);
      newlyUnlocked.push(achievement.id);
    }

    const nextData = { counters, unlocked };
    if (JSON.stringify(nextData) !== JSON.stringify(data)) {
      setData(nextData);
    }

    if (trackingInitialized.current) {
      if (newlyUnlocked.length) {
        setBannerQueue(current => [...current, ...newlyUnlocked]);
      }
    } else {
      trackingInitialized.current = true;
      setTrackingReady(true);
    }
  }, [data, loading, planner, plannerLoading, sessions, sessionsLoading, storageError]);

  const open = useCallback(() => setVisible(true), []);
  const close = useCallback(() => setVisible(false), []);
  const dismissBanner = useCallback(() => setBannerQueue(current => current.slice(1)), []);
  const value = useMemo(
    () => ({
      counters: data.counters,
      unlocked: data.unlocked,
      loading: loading || (!storageError && !trackingReady),
      storageError,
      visible,
      open,
      close,
      bannerAchievement: bannerQueue[0] ?? null,
      dismissBanner,
    }),
    [data, loading, storageError, trackingReady, visible, open, close, bannerQueue, dismissBanner]
  );

  return <AchievementsContext.Provider value={value}>{children}</AchievementsContext.Provider>;
}

export function useAchievements() {
  const context = useContext(AchievementsContext);
  if (!context) {
    throw new Error('useAchievements must be used within AchievementsProvider.');
  }
  return context;
}
