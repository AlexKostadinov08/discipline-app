# Discipline

My exam project for the SoftUni React Native course.

This is an app idea of mine which involves taking proof photos of your daily tasks as proof that you have completed them. You can't just tick a task as done, so the camera is the main part of the app.

## Links

* EAS - [Link](https://expo.dev/accounts/alexkostadinov08/projects/discipline-app/builds/a80722c4-4717-4329-9621-4158eb9c15cd)
* Download - [APK](https://expo.dev/artifacts/eas/mdz46_iutfsFWgkMlEIG3p6nKUnWNTNm7u3ETCJ2fA8.apk)
* Release - [Page](https://github.com/AlexKostadinov08/discipline-app/releases/tag/v1.0.0)
* Release - [APK](https://github.com/AlexKostadinov08/discipline-app/releases/download/v1.0.0/Discipline-v1.0.0.apk)

Test account: `testov@testov.com` / `asd123` (or just register a new one, there's no email confirmation)

## How to run it

You need Node.js and the Expo Go app on your phone (or an Android emulator).

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for the emulator.

The Supabase keys are in the `.env` file, so it works right away. The anon key is public by design, the data is protected with Row Level Security in Supabase.

To build the APK:

```bash
eas build -p android --profile preview
```

or locally:

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

## Made with

React Native + Expo, React Navigation, Supabase (auth, database and storage for the photos), expo-camera, expo-secure-store.

---

## Functional Guide

### 1. Project Overview

- **Name:** Discipline
- **Category:** Productivity / habits
- **Purpose:** You add tasks or daily habits and prove each one with a photo taken in the app. The photos make a small diary for every task, and the Today screen shows how much of the day is done. The idea is that a photo is harder to fake than a checkbox.

### 2. User Access & Permissions

- **Guest:** can only see Login and Register.
- **Logged in user:**
  - Tabs: Today, Tasks, Profile
  - Details: Task Details, with all photo proofs of the task
  - Can create, edit, pause and delete tasks, add photo proofs and delete a proof (long press on the photo)

Every user sees only their own tasks and photos.

### 3. Authentication & Session Handling

1. When the app starts it checks for a saved Supabase session and shows a spinner meanwhile.
2. `AuthContext` keeps the session in state and listens for changes with `onAuthStateChange`.
3. After login or register Supabase returns a session and the app switches to the main tabs by itself.
4. Logout clears the session and the app goes back to Login.

The session is saved in `expo-secure-store` (not AsyncStorage) through a small storage adapter in `services/supabase.js`. It splits the session into chunks, because SecureStore doesn't like values over ~2 KB. So after closing and opening the app, you stay logged in.

### 4. Navigation Structure

- **Root:** if there's a session it shows the main tabs, if not the auth stack. Without a session the inner screens are not in the navigator at all.
- **Main navigation:** bottom tabs, 3 sections (Today, Tasks, Profile).
- **Nested:** Today and Tasks each have their own stack: list -> Task Details -> Task Form (edit) or Proof (camera). Login and Register are in a separate stack.

8 screens in total. Task Details, Task Form (edit) and Proof get a `taskId` from the route params.

### 5. List -> Details Flow

- **Tasks** shows all my tasks with category, schedule and difficulty. **Today** shows only today's active tasks with a status: To do, Done or Overdue. Both have pull to refresh.
- Tapping a task opens Task Details with `navigate('TaskDetails', { taskId })`. The screen loads the task and its photos by that id, and reloads when it comes back into focus, so edits and new photos show up right away.

### 6. Data Source & Backend

Real backend - **Supabase**:
- Auth for the users
- Two tables: `tasks` and `proofs`
- A private Storage bucket for the photos, shown with signed URLs
- Row Level Security, so nobody can read someone else's data

### 7. Data Operations (CRUD)

- **Read:** tasks on Today and Tasks, one task with its photos on Task Details, proof dates for the Today status and the Profile stats.
- **Create:** new task from the form ("New task" button), new proof from Task Details -> "Take proof".
- **Update:** "Edit" on Task Details opens the same form filled in. You can also pause a task there.
- **Delete:** "Delete" on Task Details (with confirmation) removes the task, its proofs and their photos. A single proof is deleted with a long press.
- After a change the screen goes back and the list reloads on focus. A deleted proof disappears immediately.

### 8. Forms & Validation

Forms: Login, Register, Task form (create and edit).

Besides text, the task form has a custom category picker, a slider for difficulty, a switch for "Every day" and a date picker for the deadline.

Validated fields:
- **Email:** required, valid format
- **Category:** required
- **Deadline:** can't be in the past
- **Password:** required + at least 6 characters + at least one digit
- **Title:** required + 3 to 40 characters
- **Username:** required + 3 to 20 characters + only letters, digits and `_`

Errors show under the fields after the first submit. The forms use `KeyboardAvoidingView` so the keyboard doesn't cover the inputs.

### 9. Native Device Features

**Camera** (`expo-camera`), on the Proof screen. You take the photo with the live camera inside the app (no gallery, so you can't use an old picture), check the preview, and then it's uploaded to Supabase. That photo is what marks the task as done for the day.

### 10. Typical User Flow

1. Register and land on Today, which is empty at first.
2. Create a daily task, for example "Workout 30 min".
3. After the workout, open the task and take a photo as proof.
4. Today shows the task as Done and the progress goes up.
5. Profile shows the number of tasks, proofs and the current day streak.

### 11. Error & Edge Case Handling

- **Auth errors:** shown as readable messages, like "Wrong email or password".
- **Network errors:** every screen that loads data has a spinner, an error message and a "Try Again" button. No connection shows "Cannot reach the server". Buttons are disabled while saving, so nothing is sent twice.
- **Empty data:** empty states for no tasks, nothing for today and no proofs yet. Empty optional fields are just not shown.
- **Dates:** proofs count by the phone's local date, and the streak only resets after a whole missed day.
