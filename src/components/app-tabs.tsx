import { NativeTabs } from 'expo-router/native-tabs';

import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';

export default function AppTabs() {
  const { colors } = useAppTheme();
  const { t } = useI18n();

  return (
    <NativeTabs
      backgroundColor={colors.tabBar}
      indicatorColor={colors.accent}
      iconColor={{ default: colors.secondaryText, selected: colors.accent }}
      labelStyle={{
        default: { color: colors.secondaryText },
        selected: { color: colors.accent },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t('tabs.today')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'sun.max', selected: 'sun.max.fill' }}
          md={{ default: 'home', selected: 'home_filled' }}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="schedule">
        <NativeTabs.Trigger.Label>{t('tabs.schedule')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'calendar', selected: 'calendar.circle.fill' }}
          md={{ default: 'calendar_today', selected: 'calendar_month' }}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="homework">
        <NativeTabs.Trigger.Label>{t('tabs.homework')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'list.bullet.rectangle', selected: 'list.bullet.rectangle.fill' }}
          md={{ default: 'checklist', selected: 'assignment_turned_in' }}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="focus">
        <NativeTabs.Trigger.Label>{t('tabs.focus')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'hourglass', selected: 'hourglass.circle.fill' }}
          md={{ default: 'hourglass_empty', selected: 'hourglass_full' }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
