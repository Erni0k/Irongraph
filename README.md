<div align="center">

<img src="docs/images/icon.png" width="96" alt="">

# Irongraph

A free gym tracker for Android. No account, no ads, no server: all data stays on the phone.

**[Download the latest version](https://github.com/Erni0k/Irongraph/releases/latest)**

</div>

<table>
  <tr>
    <td width="33%"><img src="docs/images/dashboard.png" alt="Dashboard with the last workout, body weight, a calendar and the weekly volume"></td>
    <td width="33%"><img src="docs/images/workout.png" alt="A workout in progress with sets to tick off and a rest timer"></td>
    <td width="33%"><img src="docs/images/progress.png" alt="Records of an exercise and a chart of its heaviest weight"></td>
  </tr>
  <tr>
    <td align="center">Dashboard</td>
    <td align="center">Live workout</td>
    <td align="center">Records and progress</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/images/plan.png" alt="A plan with its exercises and target sets"></td>
    <td width="33%"><img src="docs/images/history.png" alt="A calendar of the month above a list of finished workouts"></td>
    <td width="33%"><img src="docs/images/stats.png" alt="Trained muscles on a body and the sets per muscle group"></td>
  </tr>
  <tr>
    <td align="center">Plans</td>
    <td align="center">History</td>
    <td align="center">Stats</td>
  </tr>
</table>

## Features

- **Live workouts** with the values of last time, warm-up sets and supersets
- **Rest timer and sets in the notification**, also on the lock screen and with the app closed
- **Plans and folders**, and any past workout can become a plan
- **897 exercises** with instructions, plus your own
- **Records and charts** per exercise, with an estimated one-rep max
- **Stats** per muscle group, a workout calendar and body weight
- **A dashboard** with tiles to add, resize and rearrange
- **Automatic backups** to a folder on the phone, and import from Hevy

## Install

1. On the phone, open the [latest release](https://github.com/Erni0k/Irongraph/releases/latest) and
   download the APK. It needs Android 7 or newer and a 64-bit ARM processor.
2. Open the file. If Android asks, allow the browser to install unknown apps. If Play Protect does
   not know the app, choose to install it anyway.

Smaller updates arrive on their own: the app downloads them when it starts and uses them from the
next start on. For the others, install the new APK over the old one, which keeps all data.

> [!WARNING]
> Uninstalling the app deletes your workouts. Make a backup first.

## Your data

All of this is in the settings, behind the sliders button at the top of the Dashboard.

<details>
<summary><b>Back up and restore</b></summary>

<br>

- **Choose a folder** under Backup once. From then on every finished workout writes a backup with
  all your data there, and the folder keeps the last 10. Backup files stay on the phone when the
  app is uninstalled. A lost phone takes them with it, so copy one elsewhere now and then.
- **Back up now** writes one right away.
- **Restore from backup** reads a backup file and shows what is in it. Confirming replaces
  everything in the app with it.

To move to a new phone, copy the latest backup file there, install the app and restore it.

</details>

<details>
<summary><b>Import workouts from Hevy</b></summary>

<br>

1. In Hevy, open Profile, then Settings, tap Export & Import Data, then Export Data and
   Export Workouts. Save the CSV file on the phone.
2. In Irongraph, open Settings, then Import from Hevy, and choose the file.
3. Pick an exercise for every name the app could not match, or create a new one. The choices are
   remembered for the next import.
4. Start the import.

Importing a newer export later is safe: workouts that are already in the history are skipped.
Hevy does not export plans, but any imported workout can be saved as one.

</details>

<details>
<summary><b>Add exercise animations</b></summary>

<br>

The app comes with written instructions. Animations of 553 exercises can be added to them: tap
**Download animations** in the settings, or on the screen of an exercise that has one. That is a
download of 50 MB, once.

To add them without an internet connection on the phone, run `node scripts/build-exercise-media.ts`
in this project on a computer. Copy `exercise-media/irongraph-animations.bin` to the phone, and
choose it with **Add from a file** in the settings.

The animations belong to [Gym visual](https://gymvisual.com/) and are downloaded from
[exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset). Do not pass them on.

</details>

## Development

Built with Expo (React Native), TypeScript and SQLite. You need Node.js 22.18+ or 24.3+ and an
Android phone with a [development build](docs/DEVELOPMENT.md#building) of the app.

```sh
npm install
npm start
```

[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) covers building, updates, scripts and the project
structure. The licenses of bundled data, drawings and fonts are in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
