import { useMemo, type PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettingsButton } from '@/components/settings-button';
import { BottomTabInset } from '@/constants/theme';
import { useAppTheme } from '@/hooks/use-app-theme';

type PlannerPageProps = PropsWithChildren<{
  title: string;
  subtitle: string;
}>;

export function PlannerPage({ title, subtitle, children }: PlannerPageProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          <SettingsButton />
        </View>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function SectionTitle({ children }: PropsWithChildren) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function PrimaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.buttonText}>
        {label}
      </Text>
    </Pressable>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, paddingBottom: BottomTabInset + 24 },
    titleRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
    title: { color: colors.text, fontSize: 32, fontWeight: '700' },
    subtitle: { color: colors.secondaryText, fontSize: 13, lineHeight: 18, marginTop: 4, marginBottom: 24 },
    sectionTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 12,
      marginTop: 24,
    },
    button: {
      alignSelf: 'flex-start',
      backgroundColor: colors.accent,
      borderRadius: 12,
      overflow: 'hidden',
      paddingHorizontal: 20,
      paddingVertical: 13,
      marginBottom: 16,
    },
    buttonText: { color: colors.accentText, fontSize: 15, fontWeight: '600' },
    pressed: { opacity: 0.8 },
  });
}
