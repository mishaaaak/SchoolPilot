import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  createElement,
  useEffect,
  useMemo,
  useState,
} from 'react';

const STORAGE_KEY = 'schoolpilot.study-sessions.v1';
export const POMODORO_WORK_MINUTES = 25;

export type StudySession = {
  date: string;
  minutes: number;
};

type StudyStorageError = 'errors.studyInvalid' | 'errors.studyLoad' | 'errors.studySave';

type StudySessionsContextValue = {
  sessions: StudySession[];
  loading: boolean;
  storageError: StudyStorageError | null;
  recordWorkSession: () => void;
};

const StudySessionsContext = createContext<StudySessionsContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && localDateKey(date) === value;
}

function isStudySession(value: unknown): value is StudySession {
  return (
    isRecord(value) &&
    isDateKey(value.date) &&
    Number.isInteger(value.minutes) &&
    typeof value.minutes === 'number' &&
    value.minutes > 0
  );
}

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function StudySessionsProvider({ children }: PropsWithChildren) {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState<StudyStorageError | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSessions() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed) || !parsed.every(isStudySession)) {
            if (active) setStorageError('errors.studyInvalid');
          } else if (active) setSessions(parsed);
        }
      } catch {
        if (active) setStorageError('errors.studyLoad');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSessions();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || storageError) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)).catch(() => {
      setStorageError('errors.studySave');
    });
  }, [loading, sessions, storageError]);

  const recordWorkSession = useCallback(() => {
    setSessions(current => [...current, { date: localDateKey(new Date()), minutes: POMODORO_WORK_MINUTES }]);
  }, []);

  const value = useMemo(
    () => ({ sessions, loading, storageError, recordWorkSession }),
    [sessions, loading, storageError, recordWorkSession]
  );

  return createElement(StudySessionsContext.Provider, { value }, children);
}

export function useStudySessions() {
  const context = useContext(StudySessionsContext);
  if (!context) {
    throw new Error('useStudySessions must be used within StudySessionsProvider.');
  }
  return context;
}
