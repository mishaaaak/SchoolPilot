# SchoolPilot

SchoolPilot is an app for students that helps them keep track of their schedule, homework, and progress.

## Features

- Weekly class schedule
- Homework tracking with completion status
- Calendar with quick day navigation
- Focus timer for studying
- Achievements for progress
- Dark and light themes

## Tech Stack

- Expo / React Native
- TypeScript
- React Navigation / Expo Router
- AsyncStorage for local data

## How to Run

1. Install Node.js 18 or newer.
2. Clone the repository:

```bash
git clone [https://github.com/mishaaaak/SchoolPilot.git](https://github.com/mishaaaak/SchoolPilot.git)
cd SchoolPilot
```

3. Install dependencies:

```bash
npm install
```

4. Start the project:

```bash
npx expo start
```

5. Scan the QR code with the Expo Go app on your phone.

## Building the IPA

This repository includes a GitHub Actions workflow that builds an unsigned IPA file.

1. Go to the **Actions** tab.
2. Open the **Build unsigned IPA** run.
3. Scroll down to the **Artifacts** section and download `SchoolPilot-unsigned-ipa`.
4. Unzip the archive — inside you will find `SchoolPilot.ipa`.
5. Sign and install the IPA using ESign, AltStore, or another sideloading tool.

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
