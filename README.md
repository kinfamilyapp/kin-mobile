# Kin Mobile — React Native + Expo

The Kin family calendar app for iOS and Android. Shares the same Supabase backend as the web app — same family, same real-time sync, same data.

---

## Quick Start (Demo mode — no account needed)

```bash
npm install
npx expo start
```

- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR with **Expo Go** app for physical device

The app runs with demo data (no Supabase required).

---

## Connect to your Supabase backend

Copy `.env.example` to `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Run the SQL file in Supabase SQL Editor:
```
supabase-expo-tokens.sql
```

Now the mobile app shares live data with the web app.

---

## Push Notifications (Mobile)

Mobile push uses **Expo Notifications** (simpler than raw APNs/FCM setup).

### Step 1 — Create EAS project
```bash
npm install -g eas-cli
eas login
eas build:configure
```

Copy your project ID into `app.json` → `extra.eas.projectId`.

### Step 2 — Send push from your server

Use the [Expo Push API](https://docs.expo.dev/push-notifications/sending-notifications/):

```js
// From your Supabase Edge Function or server:
await fetch('https://exp.host/--/api/v2/push/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: expoToken,          // stored in expo_push_tokens table
    title: '📅 New event: Soccer practice',
    body: 'Today at 4:00 PM · Rec Center',
    data: { screen: 'calendar' },
  }),
})
```

Fetch tokens from `expo_push_tokens` where `family_id = ?` to reach all family devices.

---

## Build for Production

### iOS (TestFlight / App Store)
```bash
eas build --platform ios
eas submit --platform ios
```

### Android (Play Store)
```bash
eas build --platform android
eas submit --platform android
```

Both require:
- Apple Developer account ($99/yr) for iOS
- Google Play Console account ($25 one-time) for Android

---

## App Structure

```
src/
  context/
    AuthContext.js    — Supabase auth (sign in, sign up, session)
    AppContext.js     — all data, real-time subscriptions, CRUD
  screens/
    AuthScreen.js     — login / signup
    CalendarScreen.js — month view, day events, add event
    ChoresScreen.js   — chore list, leaderboard, star rewards
    MealsScreen.js    — weekly meal planner
  hooks/
    usePushNotifications.js — Expo push token registration
  lib/
    supabase.js   — Supabase client (SecureStore auth storage)
    theme.js      — colors, spacing, typography, shadows
```

---

## What's shared with the web app

| Feature | Web | Mobile |
|---|---|---|
| Auth (same accounts) | ✅ | ✅ |
| Calendar (real-time sync) | ✅ | ✅ |
| Chores + leaderboard | ✅ | ✅ |
| Meal planner | ✅ | ✅ |
| Supabase backend | ✅ | ✅ (same project) |
| AI assistant | ✅ | 🔜 (add easily) |
| Google Calendar sync | ✅ | 🔜 |
| Stripe billing | ✅ | 🔜 (In-App Purchase for iOS) |
