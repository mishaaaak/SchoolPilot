import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import { AppThemes, type ColorScheme, type ThemeColors, type ThemePreference } from '@/constants/theme';

const STORAGE_KEY = 'schoolpilot.theme-preference.v1';

type AppThemeContextValue = {
  preference: ThemePreference;
  scheme: ColorScheme;
  colors: ThemeColors;
  loading: boolean;
  error: ThemeStorageError | null;
  setPreference: (preference: ThemePreference) => void;
};

type ThemeStorageError = 'theme.errorInvalid' | 'theme.errorLoad' | 'theme.errorSave';

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

function isThemePreference(value: string): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceValue] = useState<ThemePreference>('system');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ThemeStorageError | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPreference() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          if (!isThemePreference(saved)) {
            if (active) setError('theme.errorInvalid');
          } else if (active) setPreferenceValue(saved);
        }
      } catch {
        if (active) setError('theme.errorLoad');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPreference();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || error) return;
    AsyncStorage.setItem(STORAGE_KEY, preference).catch(() => {
      setError('theme.errorSave');
    });
  }, [error, loading, preference]);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    setError(null);
    setPreferenceValue(nextPreference);
  }, []);

  const scheme: ColorScheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
  const value = useMemo(
    () => ({ preference, scheme, colors: AppThemes[scheme], loading, error, setPreference }),
    [preference, scheme, loading, error, setPreference]
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(AppThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within AppThemeProvider.');
  }
  return context;
}
