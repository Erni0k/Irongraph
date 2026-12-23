# Irongraph

A free strength-training log for Android. Log workouts live, build plans, and track
history, stats and personal records. No accounts, no cloud, no social features: all data
stays on the phone.

Built with Expo (React Native), TypeScript and Expo Router. Data lives in SQLite.

## Using the app

### Install it on the phone

1. Open the install link of the latest `preview` build (see [Building](#building)) on the phone, or
   scan its QR code, and download the APK.
2. Open the downloaded file. When Android asks, allow the browser to install unknown apps.
3. If Play Protect does not know the app, choose to install it anyway.

A newer APK installs over the older one and keeps all data. Uninstalling the app deletes its
data, so make a backup first.

### Get updates

Most changes arrive on their own: the app looks for an update when it starts and downloads it in
the background. The next start runs it, so close the app fully and open it again. Only changes to
the native code need a new APK.

### Back up and restore

Open Settings with the sliders button on the Dashboard.

- **Choose a folder** under Backup once. From then on every finished workout writes a backup with
  all your data there, and the folder keeps the last 10. Backup files stay on the phone when the
  app is uninstalled. A lost phone takes them with it, so copy one elsewhere now and then.
- **Back up now** writes one right away.
- **Restore from backup** reads a backup file and shows what is in it. Confirming replaces
  everything in the app with it.

To move to a new phone, copy the latest backup file there, install the app and restore it.

### Import workouts from Hevy

1. In Hevy, open Profile, then Settings, tap Export & Import Data, then Export Data and
   Export Workouts. Save the CSV file on the phone.
2. In Irongraph, open Settings, then Import from Hevy, and choose the file.
3. Pick an exercise for every name the app could not match, or create a new one. The choices are
   remembered for the next import.
4. Start the import.

Importing a newer export later is safe: workouts that are already in the history are skipped.
Hevy does not export plans, but any imported workout can be saved as one.

### Add exercise animations

The app comes with written instructions. Animations of 553 exercises can be added from a file:

1. On the computer, in this project, run `node scripts/build-exercise-media.ts`. It downloads the
   animations and packs them into `exercise-media/irongraph-animations.bin` (50 MB).
2. Copy that file to the phone.
3. In Irongraph, open Settings, then Add from a file under Exercise animations, and choose it.
   Adding a newer file later replaces the animations.

The animations belong to [Gym visual](https://gymvisual.com/). Do not pass the file on.

## Requirements

- Node.js 22.18+ or 24.3+ (LTS), with npm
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

When a build finishes, EAS prints an install link and a QR code for the phone.

Both profiles build the same app (`com.irongraph.app`), so the phone holds one of them at a time.

Raise `android.versionCode` in `app.json` with every new preview APK, and `version` with every
release. Android refuses to install an APK with a lower `versionCode` than the installed one.

The config plugin `plugins/withLowMemoryAndroidBuild.js` keeps the build within the memory of
the free build workers (16 GB); it explains each limit it sets.

A new build is needed only after a native change: a new package with native code, a native
module, Android settings in `app.json`, or a config plugin in `plugins/`. Changes to
JavaScript alone go through the dev server or an update.

## Shipping JS updates

Installed builds pick up JavaScript changes through EAS Update, without reinstalling the APK.
Publish an update to the channel of the build you want to reach:

```sh
eas update --channel preview --environment preview --message "Short description of the change"
```

The runtime version is computed from the project's native fingerprint, so an update only
reaches builds with exactly the same native code. After a native change, make a new build
first; updates published afterwards go to that build. A new icon or splash screen counts as a
native change, and so does any edit of `.gitignore` or of the `scripts` in `package.json`. Raising
only `version` or `android.versionCode` does not: updates then still reach the builds made before.

Publish from a clean checkout without an `android/` folder: the folder is part of the fingerprint,
so an update made next to one reaches no build. To check, compare the `runtimeVersion` printed by
`npx expo-updates runtimeversion:resolve --platform android` with the one of the build.

## Scripts

| Script                   | What it does                                    |
| ------------------------ | ----------------------------------------------- |
| `npm start`              | Starts the dev server for the development build |
| `npm run android`        | Same, and opens the app on a connected device   |
| `npm run typecheck`      | Type-checks the project (`tsc --noEmit`)        |
| `npm run lint`           | Lints with the Expo ESLint config and Prettier  |
| `npm test`               | Runs the unit tests (Jest, `jest-expo` preset)  |
| `npm run format`         | Formats all files with Prettier                 |
| `npm run db:generate`    | Generates a migration after a schema change     |
| `npm run data:exercises` | Rebuilds the bundled exercise library           |
| `npm run assets:icons`   | Renders the app icon and splash from their SVGs |

## Project structure

```
app/            Expo Router routes (thin: they only render feature screens)
src/ui/         Theme tokens and base components
src/features/   Screens, components and hooks per feature
src/db/         SQLite schema, migrations, seed and repositories (Drizzle)
src/lib/        Pure logic (calculations, parsing, formatting) with unit tests
src/i18n/       UI strings
plugins/        Expo config plugins (native build settings)
assets/icon/    App icon and splash: SVG sources and the PNGs rendered from them
assets/data/    Bundled exercise library (generated by scripts/), body outlines and the list of
                exercise animations
scripts/        Maintenance scripts
docs/SPEC.md    Product specification
```

Internal units are kilograms, meters, seconds and UTC milliseconds. Units are converted
only for display and input.

## Data

All data lives in one SQLite database on the phone, accessed through Drizzle ORM.

- **Schema changes:** edit `src/db/schema`, run `npm run db:generate` and commit the new migration
  in `src/db/migrations`. Never edit a migration that has been released. The app applies
  pending migrations on launch, behind the splash screen.
- **Exercise library:** `assets/data/exercises.json` is built from
  [free-exercise-db](https://github.com/yuhonas/free-exercise-db) by `npm run data:exercises`.
  To update it, change the pinned revision in `scripts/build-exercise-data.ts`, bump its
  dataset version and rebuild. On the next launch the app adds new exercises and leaves
  existing ones, including the user's changes, untouched.
- **Exercise animations:** they belong to [Gym visual](https://gymvisual.com/), so they are not part
  of this repository, the app or its updates. `scripts/build-exercise-media.ts` packs the ones
  listed in `assets/data/exercise-media.json` into a file for the phone, in a folder that git
  ignores. The app keeps them out of Android's cloud backup, which has no room for them.
- **Workout sounds:** the two files in `modules/workout-sounds` were synthesized for this app, with no
  samples or other third-party material in them.
- **Backups:** after every finished workout the app writes one JSON file with all of the user's
  data to a folder they chose. After a schema change, update `src/lib/backupTables.ts` and append
  a step to `BACKUP_MIGRATIONS` in `src/lib/backup.ts`, so older files can still be restored; a
  test fails until the tables match the schema.
- **Tests:** repository tests run against in-memory SQLite in Node (better-sqlite3) with the
  real migrations applied.

See `THIRD_PARTY_NOTICES.md` for the licenses of bundled data, drawings and fonts.
