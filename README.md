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

Without a shared Wi-Fi network, connect the phone over USB with USB debugging enabled, run
`adb reverse tcp:8081 tcp:8081` and connect the development build to `http://localhost:8081`.

## Building

Builds run in the cloud on EAS Build and produce APK files that install directly on the
phone (no Google Play). The commands below use the EAS CLI: install it with
`npm install -g eas-cli`, or prefix every command with `npx eas-cli@latest` instead of `eas`.
Log in once with `eas login`.

| Profile       | What it is                                                 | Update channel |
| ------------- | ---------------------------------------------------------- | -------------- |
| `development` | Development build: loads JS from the local dev server      | `development`  |
| `preview`     | Standalone APK with the JS bundle inside, for everyday use | `preview`      |

```sh
# Development build (rebuild only after a native change)
eas build --profile development --platform android

# Standalone preview APK
eas build --profile preview --platform android
```

When a build finishes, EAS prints an install link and a QR code. Open it on the phone,
download the APK and allow the browser to install unknown apps when Android asks.

The config plugin `plugins/withLowMemoryAndroidBuild.js` keeps the build within the memory of
the free build workers (16 GB); it explains each limit it sets.

A new build is needed only after a native change: a new package with native code, a native
module, Android settings in `app.json`, or a config plugin in `plugins/`. Changes to
JavaScript alone go through the dev server or an update.

## Shipping JS updates

Installed builds pick up JavaScript changes through EAS Update, without reinstalling the APK.
Publish an update to the channel of the build you want to reach:

```sh
eas update --channel preview --message "Short description of the change"
```

The runtime version is computed from the project's native fingerprint, so an update only
reaches builds with exactly the same native code. After a native change, make a new build
first; updates published afterwards go to that build.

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
plugins/        Expo config plugins (native build settings)
docs/SPEC.md    Product specification
```

Internal units are kilograms, meters, seconds and UTC milliseconds. Units are converted
only for display and input.
