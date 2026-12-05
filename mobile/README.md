# VISION mobile (Expo / React Native)

This is a separate native iOS + Android app. The existing Vercel website is not modified. The app reuses the existing Supabase Auth project and `public.vision_data` table.

## Features in this first native build

- Email/password sign-up and sign-in using Supabase Auth.
- Existing `vision_data` JSON schema and per-user row, protected by the existing RLS policy.
- Life vision, yearly focus, strategy priorities, goals, habits, daily 1% action, reflections, progress and share sheet.
- English and Arabic UI labels with RTL text alignment.
- Sign-out and an in-app account deletion action (requires the Edge Function below to be deployed).

## Requirements

- Node.js 20.19+ (or the version required by the installed Expo SDK)
- npm
- Expo Go for local device preview
- An Expo account and EAS CLI for cloud builds
- Apple Developer Program membership for App Store distribution
- Google Play Console developer account for Play Store distribution

## Configure

1. Copy `.env.example` to `.env`.
2. Keep the existing Supabase project URL:
   `https://ixamlnbwiloljjausfhi.supabase.co`
3. Set `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the project's **publishable/anon key**. Never use a service-role key in the mobile app.
4. From this directory run:

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or use an iOS Simulator / Android emulator.

## Supabase

The app expects the existing table:

- `public.vision_data(user_id uuid, app_data jsonb, updated_at timestamptz)`
- RLS enabled, with authenticated users restricted to `auth.uid() = user_id`.

The current web app uses the same row shape, so the native app can read existing account data. Test with a non-production test account first.

### Account deletion

Apple expects apps that support account creation to offer account deletion inside the app. Deploy the included Edge Function before submitting:

```bash
supabase functions deploy delete-account
```

The function uses Supabase's managed `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` environment values server-side. Do not add the service-role key to Expo variables or app source. Review the function and test deletion with a disposable account before release.

## EAS builds

Install and log in:

```bash
npm install -g eas-cli
eas login
eas build:configure
```

The `app.json` contains a placeholder EAS project ID. Run `eas build:configure` and let EAS replace it with the project ID associated with your Expo account.

Build both stores:

```bash
eas build --platform all --profile production
```

Submit after store metadata, screenshots, privacy disclosures, age rating, support URL and review credentials are ready:

```bash
eas submit --platform ios --profile production
eas submit --platform android --profile production
```

## Before public release

- Replace the provisional bundle/package ID `com.visiongrowth.app` if you own a different identifier.
- Add final app icon, splash screen and store screenshots.
- Confirm support/privacy policy URLs and complete App Store privacy / Google Play Data Safety forms.
- Test email confirmation, password reset, session restore, offline/error states, Arabic layout, cloud sync and account deletion on physical devices.
- Test account isolation using two different accounts.
- Confirm the app's privacy disclosures match analytics, logging and any SDKs actually included.
- Run a production build and TestFlight / Play internal testing. This scaffold is not yet a store-approved release.
