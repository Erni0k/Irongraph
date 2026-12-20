# Irongraph

A free strength-training log for Android. Log workouts live, build plans, and track
history, stats and personal records. No accounts, no cloud, no social features: all data
stays on the phone.

Built with Expo (React Native), TypeScript and Expo Router. Data lives in SQLite.

## Requirements

- Node.js 22.13+ or 24.3+ (LTS), with npm
- An Android phone with the Irongraph development build installed
  (the app uses native modules, so Expo Go is not enough)

## Getting started

```sh
npm install
npx expo start --dev-client
```

Open the development build on the phone and connect to the dev server
(the phone and the computer must be on the same Wi-Fi network).

## Scripts

| Script              | What it does                                    |
| ------------------- | ----------------------------------------------- |
| `npm start`         | Starts the dev server for the development build |
| `npm run android`   | Same, and opens the app on a connected device   |
| `npm run typecheck` | Type-checks the project (`tsc --noEmit`)        |
| `npm run lint`      | Lints with the Expo ESLint config and Prettier  |
| `npm test`          | Runs the unit tests (Jest, `jest-expo` preset)  |
| `npm run format`    | Formats all files with Prettier                 |

## Project structure

```
app/            Expo Router routes (thin: they only render feature screens)
src/ui/         Theme tokens and base components
src/features/   Screens, components and hooks per feature
src/lib/        Pure logic (calculations, parsing, formatting) with unit tests
src/i18n/       UI strings
docs/SPEC.md    Product specification
```

Internal units are kilograms, meters, seconds and UTC milliseconds. Units are converted
only for display and input.
