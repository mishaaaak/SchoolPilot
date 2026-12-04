# SchoolPilot

SchoolPilot — это приложение для школьников, которое помогает следить за расписанием, домашними заданиями и успеваемостью.

## Возможности

- Расписание уроков на неделю
- Домашние задания с отметками о выполнении
- Календарь с быстрым переходом по дням
- Таймер фокуса для подготовки к урокам
- Достижения за прогресс
- Тёмная и светлая темы

## Технологии

- Expo / React Native
- TypeScript
- React Navigation / Expo Router
- AsyncStorage для локальных данных

## Как запустить

1. Установи Node.js 18 или новее.
2. Склонируй репозиторий:

```bash
git clone [https://github.com/mishaaaak/SchoolPilot.git](https://github.com/mishaaaak/SchoolPilot.git)
cd SchoolPilot
```

3. Установи зависимости:

```bash
npm install
```

4. Запусти проект:

```bash
npx expo start
```

5. Отсканируй QR-код камерой телефона через приложение Expo Go.

## Сборка IPA

В репозитории есть GitHub Actions workflow, который собирает неподписанный IPA-файл.

1. Перейди во вкладку **Actions**.
2. Открой запуск **Build unsigned IPA**.
3. Внизу страницы в разделе **Artifacts** скачай `SchoolPilot-unsigned-ipa`.
4. Распакуй архив — внутри будет `SchoolPilot.ipa`.
5. Подпиши и установи IPA через ESign или другой инструмент.

## Лицензия

Проект распространяется по лицензии MIT. Подробности — в файле `LICENSE`.
