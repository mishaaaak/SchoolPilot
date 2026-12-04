import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';

const TAB_SYMBOLS = {
  today: {
    inactive: { ios: 'sun.max', android: 'home', web: 'home' },
    active: { ios: 'sun.max.fill', android: 'home_filled', web: 'home_filled' },
  },
  schedule: {
    inactive: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
    active: { ios: 'calendar.circle.fill', android: 'calendar_month', web: 'calendar_month' },
  },
  homework: {
    inactive: { ios: 'list.bullet.rectangle', android: 'checklist', web: 'checklist' },
    active: { ios: 'list.bullet.rectangle.fill', android: 'assignment_turned_in', web: 'assignment_turned_in' },
  },
  focus: {
    inactive: { ios: 'hourglass', android: 'hourglass_empty', web: 'hourglass_empty' },
    active: { ios: 'hourglass.circle.fill', android: 'hourglass_full', web: 'hourglass_full' },
  },
} as const;

type TabIconName = keyof typeof TAB_SYMBOLS;

export default function AppTabs() {
  const { t } = useI18n();

  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="today" href="/" asChild>
            <TabButton iconName="today">{t('tabs.today')}</TabButton>
          </TabTrigger>
          <TabTrigger name="schedule" href="/schedule" asChild>
            <TabButton iconName="schedule">{t('tabs.schedule')}</TabButton>
          </TabTrigger>
          <TabTrigger name="homework" href="/homework" asChild>
            <TabButton iconName="homework">{t('tabs.homework')}</TabButton>
          </TabTrigger>
          <TabTrigger name="focus" href="/focus" asChild>
            <TabButton iconName="focus">{t('tabs.focus')}</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({
  children,
  iconName,
  isFocused,
  ref: _ref,
  ...props
}: TabTriggerSlotProps & { iconName: TabIconName }) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const icon = TAB_SYMBOLS[iconName][isFocused ? 'active' : 'inactive'];
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}>
      <SymbolView name={icon} tintColor={isFocused ? colors.accent : colors.secondaryText} size={22} />
      <Text style={[styles.tabLabel, isFocused && styles.selectedLabel]}>{children}</Text>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      {...props}
      style={[styles.tabListContainer, props.style]}>
      <View style={styles.innerContainer}>{props.children}</View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    tabListContainer: {
      position: 'absolute',
      bottom: 0,
      width: '100%',
      borderTopColor: colors.border,
      borderTopWidth: 1,
      backgroundColor: colors.tabBar,
      justifyContent: 'center',
      alignItems: 'center',
    },
    innerContainer: {
      backgroundColor: 'transparent',
      paddingVertical: 6,
      paddingHorizontal: 16,
      flexDirection: 'row',
      width: '100%',
      maxWidth: 800,
    },
    tabButton: {
      alignItems: 'center',
      borderRadius: 12,
      flex: 1,
      gap: 4,
      justifyContent: 'center',
      paddingHorizontal: 8,
      paddingVertical: 8,
    },
    tabLabel: { color: colors.secondaryText, fontSize: 13, fontWeight: '600' },
    selectedLabel: { color: colors.accent },
    pressed: { opacity: 0.7 },
  });
}
