import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { DEFAULT_SUBJECT_COLOR, isSubjectColor, type SubjectColor } from '@/constants/subject-colors';
import { EMPTY_PLANNER, type Homework, type Lesson, type PlannerData } from '@/types/planner';
import { useI18n } from '@/hooks/use-i18n';

const STORAGE_KEY = 'schoolpilot.planner.v1';

type PlannerContextValue = {
  planner: PlannerData;
  setPlanner: Dispatch<SetStateAction<PlannerData>>;
  loading: boolean;
  storageError: PlannerStorageError | null;
  notificationStatus: string | null;
  setNotificationStatus: Dispatch<SetStateAction<string | null>>;
};

type PlannerStorageError = 'errors.plannerInvalid' | 'errors.plannerLoad' | 'errors.plannerSave';

const PlannerContext = createContext<PlannerContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

type StoredLesson = Omit<Lesson, 'color'> & { color?: SubjectColor };
type StoredHomework = Omit<Homework, 'color'> & { color?: SubjectColor };
type StoredPlannerData = { lessons: StoredLesson[]; homework: StoredHomework[] };

function isLesson(value: unknown): value is StoredLesson {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.subject === 'string' &&
    typeof value.dayOfWeek === 'number' &&
    typeof value.startTime === 'string' &&
    typeof value.endTime === 'string' &&
    typeof value.room === 'string' &&
    (value.color === undefined || isSubjectColor(value.color))
  );
}

function isHomework(value: unknown): value is StoredHomework {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.subject === 'string' &&
    typeof value.text === 'string' &&
    typeof value.dueDate === 'string' &&
    typeof value.done === 'boolean' &&
    (typeof value.completedAt === 'string' || value.completedAt === null) &&
    (value.color === undefined || isSubjectColor(value.color))
  );
}

function isPlannerData(value: unknown): value is StoredPlannerData {
  return (
    isRecord(value) &&
    Array.isArray(value.lessons) &&
    value.lessons.every(isLesson) &&
    Array.isArray(value.homework) &&
    value.homework.every(isHomework)
  );
}

function normalizePlannerData(value: StoredPlannerData): PlannerData {
  return {
    lessons: value.lessons.map(lesson => ({ ...lesson, color: lesson.color ?? DEFAULT_SUBJECT_COLOR })),
    homework: value.homework.map(task => ({ ...task, color: task.color ?? DEFAULT_SUBJECT_COLOR })),
  };
}

export function PlannerProvider({ children }: PropsWithChildren) {
  const { t } = useI18n();
  const [planner, setPlanner] = useState<PlannerData>(EMPTY_PLANNER);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState<PlannerStorageError | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPlanner() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!isPlannerData(parsed)) {
            if (active) setStorageError('errors.plannerInvalid');
          } else if (active) {
            setPlanner(normalizePlannerData(parsed));
          }
        }
        if (active) setLoading(false);
      } catch {
        if (active) {
          setStorageError('errors.plannerLoad');
          setLoading(false);
        }
      }
    }

    void loadPlanner();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || storageError) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(planner)).catch(() => {
      setStorageError('errors.plannerSave');
    });
  }, [loading, planner, storageError]);

  return (
    <PlannerContext.Provider
      value={{
        planner,
        setPlanner,
        loading,
        storageError,
        notificationStatus: Platform.OS === 'web' ? t('notifications.webUnavailable') : notificationStatus,
        setNotificationStatus,
      }}>
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within PlannerProvider.');
  }
  return context;
}
