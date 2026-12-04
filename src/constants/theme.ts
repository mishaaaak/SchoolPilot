/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  card: string;
  text: string;
  secondaryText: string;
  accent: string;
  accentText: string;
  tabBar: string;
  accentSurface: string;
  danger: string;
  dangerSurface: string;
  border: string;
  backdrop: string;
};

export const AppThemes: Record<ColorScheme, ThemeColors> = {
  light: {
    background: '#f7f7f8',
    card: '#ffffff',
    text: '#202024',
    secondaryText: '#71717a',
    accent: '#6c5ce7',
    accentText: '#ffffff',
    tabBar: '#ffffff',
    accentSurface: '#f0efff',
    danger: '#c93d3d',
    dangerSurface: '#ffeded',
    border: '#e5e5e8',
    backdrop: '#0008',
  },
  dark: {
    background: '#111114',
    card: '#1a1a1f',
    text: '#f4f4f5',
    secondaryText: '#a1a1aa',
    accent: '#6c5ce7',
    accentText: '#ffffff',
    tabBar: '#1a1a1f',
    accentSurface: '#242137',
    danger: '#ff7675',
    dangerSurface: '#2d2023',
    border: '#303036',
    backdrop: '#000a',
  },
};

export const Colors = {
  light: {
    ...AppThemes.light,
    backgroundElement: AppThemes.light.card,
    backgroundSelected: AppThemes.light.accentSurface,
    textSecondary: AppThemes.light.secondaryText,
  },
  dark: {
    ...AppThemes.dark,
    backgroundElement: AppThemes.dark.card,
    backgroundSelected: AppThemes.dark.accentSurface,
    textSecondary: AppThemes.dark.secondaryText,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
