# Workout Tracker

A minimal Expo app for logging alternating A/B workouts. Exercise names, weights,
rest times, and the previous set results are prefilled; edit the results or add
a short note, then save the session. Weight and rest edits become the starting
values for the next session of that workout.

The dated entries from the original workout log are included in the collapsible
history. Expand any entry to edit its text and save the changes. New sessions
and history edits are stored locally on the device. Past entries can be
permanently deleted from their expanded view. Hold **Save workout** for one
second to avoid accidental saves.

## Run

```sh
npm install
npx expo start
```

Choose workout A or B in the current-workout section. The date is filled from
the device's local date.

## Install on iPhone

Build the static, offline-capable web app:

```sh
npm run build:web
```

Upload the generated `dist` folder to an HTTPS static host. On the iPhone, open
the hosted URL in Safari, use **Share → Add to Home Screen**, and launch it once
while online so the service worker can cache the app. It can then open offline.

Workout logs are stored locally in the browser on that device. They are not
synced or backed up, so clearing Safari website data can remove them.
