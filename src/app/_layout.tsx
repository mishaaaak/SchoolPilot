import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { AchievementBanner, AchievementsModal } from '@/components/achievements';
import { SettingsModal } from '@/components/settings-modal';
import { AchievementsProvider } from '@/hooks/use-achievements';
import { AppThemeProvider, useAppTheme } from '@/hooks/use-app-theme';
import { I18nProvider, useI18n } from '@/hooks/use-i18n';
import { LocalReminderSync } from '@/hooks/use-local-reminders';
import { PlannerProvider } from '@/hooks/use-planner';
import { StudySessionsProvider } from '@/hooks/use-study-sessions';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  return (
    <I18nProvider>
      <AppThemeProvider>
        <AppLayout />
      </AppThemeProvider>
    </I18nProvider>
  );
}

function AppLayout() {
  const { scheme, loading: themeLoading } = useAppTheme();
  const { loading: languageLoading } = useI18n();
  if (themeLoading || languageLoading) return null;

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <PlannerProvider>
        <StudySessionsProvider>
          <AchievementsProvider>
            <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
            <LocalReminderSync />
            <AnimatedSplashOverlay />
            <AppTabs />
            <SettingsModal />
            <AchievementsModal />
            <AchievementBanner />
          </AchievementsProvider>
        </StudySessionsProvider>
      </PlannerProvider>
    </ThemeProvider>
  );
}
