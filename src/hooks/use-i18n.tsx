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

import { translate, type Language, type TranslationKey } from '@/constants/translations';

const STORAGE_KEY = 'schoolpilot.language.v1';

type I18nContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  loading: boolean;
  error: I18nErrorKey | null;
  settingsVisible: boolean;
  openSettings: () => void;
  closeSettings: () => void;
};

type I18nErrorKey = 'settings.errorInvalid' | 'settings.errorLoad' | 'settings.errorSave';

const I18nContext = createContext<I18nContextValue | null>(null);

function isLanguage(value: string): value is Language {
  return value === 'en' || value === 'uk';
}

export function I18nProvider({ children }: PropsWithChildren) {
  const [language, setLanguageValue] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<I18nErrorKey | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadLanguage() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          if (!isLanguage(saved)) {
            if (active) setError('settings.errorInvalid');
          } else if (active) {
            setLanguageValue(saved);
          }
        }
      } catch {
        if (active) setError('settings.errorLoad');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadLanguage();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || error) return;
    AsyncStorage.setItem(STORAGE_KEY, language).catch(() => {
      setError('settings.errorSave');
    });
  }, [error, language, loading]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setError(null);
    setLanguageValue(nextLanguage);
  }, []);
  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => translate(language, key, params),
    [language]
  );
  const openSettings = useCallback(() => setSettingsVisible(true), []);
  const closeSettings = useCallback(() => setSettingsVisible(false), []);
  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      loading,
      error,
      settingsVisible,
      openSettings,
      closeSettings,
    }),
    [language, setLanguage, t, loading, error, settingsVisible, openSettings, closeSettings]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider.');
  }
  return context;
}
