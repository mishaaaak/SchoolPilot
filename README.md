# SchoolPilot

A school planner built with Expo, React Native, TypeScript, and Expo Router. Choose Light, Dark, or System appearance and switch between English and Ukrainian in Settings.

## Run the app

```bash
npm install
npx expo start
```

## Planner features

- Today overview with the next lesson, homework due today, and reminders
- Monday-Friday timetable with editable lessons
- Color-coded lessons and homework with an eight-color subject palette
- Homework tracking, due-date sorting, and an active completion streak
- 25/5 Pomodoro focus timer with locally saved completed-work statistics and a 7-day chart
- Persisted English and Ukrainian interface language with localized reminders

Planner data and the appearance preference are stored locally with AsyncStorage. To install it in an Expo project, run:

```bash
npx expo install @react-native-async-storage/async-storage
```

Local notifications are scheduled 10 minutes before lessons and at 9:00 AM on homework due dates. Notification permission is requested when there are reminders to schedule. Local notifications are available in Expo Go on iOS and Android, but not in web browsers. This app does not use remote notifications.
