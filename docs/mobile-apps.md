# Mandav Panchang mobile apps

The iPhone and Android apps live in `mobile/`. They open the live site `https://mandavpanchang.com` and add native features: a daily Rashifal reminder, an offline screen, share, pull to refresh, location for Patro and Lagan, and links that open the phone, mail, and maps apps.

- App name: Mandav Panchang
- Nepali name: माण्डव पञ्चाङ्ग
- Bundle id / application id: `com.mandavpanchang.app`
- Version: 1.0.0

The website stays the source of the Patro, Rashifal, and other pages. A small in-app bridge runs only inside the apps.

## What you need

- An Apple Developer account, a Mac, and Xcode, to build and upload the iPhone app.
- A Google Play Console account and a signing key, to publish the Android app.
- Node.js 22 and, for Android command-line builds, JDK 21 and the Android SDK with platform 36. The mobile project uses Capacitor 8.

This Linux environment can build a debug APK. It cannot build or sign an iPhone app.

## Sync the native projects

```bash
cd mobile
npm install
npx cap sync
```

Run that after changing `capacitor.config.ts`, plugins, or the files in `mobile/www`.

## iPhone: open in Xcode and upload

1. On a Mac, install Xcode from the Mac App Store and sign in with the Apple Developer account.
2. Open `mobile/ios/App/App.xcodeproj` in Xcode. If Xcode asks for packages, let it resolve the Swift packages.
3. Select the App target, open Signing & Capabilities, and choose your Team. Confirm the bundle id is `com.mandavpanchang.app`.
4. In Signing & Capabilities, confirm Associated Domains contains `applinks:mandavpanchang.com`.
5. The Apple Team ID is `V5AT5QWJ6R`, and the app ID is `V5AT5QWJ6R.com.mandavpanchang.app`. After the website is published, `https://mandavpanchang.com/.well-known/apple-app-site-association` must serve that app ID.
6. Choose a connected iPhone or a simulator and press Run to try the app.
7. Set the version to 1.0.0 and the build number to 3, or a higher build number for a later upload. The iPhone app asks for location only while the app is in use.
8. Choose Product > Archive. In the Organizer, choose Distribute App, then App Store Connect, and upload.
9. In App Store Connect, create the app, add screenshots, the privacy policy URL `https://mandavpanchang.com/privacy`, and submit for review.

## Android: signed App Bundle for Google Play

Create a keystore once and keep it private. Do not commit it.

```bash
keytool -genkey -v -keystore mandav-panchang-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias mandav
```

Build the release bundle:

```bash
cd mobile/android
./gradlew bundleRelease
```

Sign it if the Gradle release build is unsigned:

```bash
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore ../../mandav-panchang-upload.jks app/build/outputs/bundle/release/app-release.aab mandav
```

Or configure `signingConfigs` in `mobile/android/app/build.gradle` with the keystore path and passwords from your own machine, not from the repository.

Then:

1. Create the app in Google Play Console.
2. Upload `app-release.aab`.
3. Copy the Play app signing SHA-256 certificate fingerprint into `public/.well-known/assetlinks.json`, replacing `REPLACE_WITH_PLAY_SIGNING_SHA256`, and publish the website.
4. Complete the store listing, content rating, and data safety form.

## Debug APK

```bash
cd mobile/android
./gradlew assembleDebug
```

The debug APK is `mobile/android/app/build/outputs/apk/debug/app-debug.apk`. It is for trying the app on an Android phone. It is not the Play Store upload.

## Store listing checklist

### Both stores

- Privacy policy URL: `https://mandavpanchang.com/privacy`
- Support URL: `https://mandavpanchang.com/contact`
- App name: Mandav Panchang
- Short description: Nepali Patro, daily Rashifal, Lagan, and Kundli.
- Category: Lifestyle
- The app opens the live website and adds reminders, share, location, and offline handling. Say that in the review notes so the listing matches guideline 4.2.

### Apple screenshots

- 6.9-inch iPhone: 1320 x 2868 or 1290 x 2796
- 6.5-inch iPhone: 1284 x 2778 or 1242 x 2688
- iPad 13-inch, if you list iPad: 2064 x 2752 or 2048 x 2732
- Use the Patro, Rashifal, and the reminder panel.

### Google Play screenshots

- Phone: at least 2 screenshots, 16:9 or 9:16, each side between 320 and 3840 pixels
- Feature graphic: 1024 x 500
- App icon: 512 x 512

### Data safety and privacy answers

- Location: collected only when the user allows it, used to choose the nearest listed place for Patro and Lagan, not sold.
- Contact details and birth details: collected only when the user submits a question, booking, registration, or Kundli form on the website.
- Notifications: scheduled on the device. No push token is required for the daily reminder.
- No advertising SDK and no sale of personal data.
- Data is not used for tracking across other companies' apps.

### Content rating

- The app shows calendar, festival, and astrology guidance.
- It does not include user chat, gambling, or unrestricted web search.
- Answer the questionnaires as a general audience lifestyle app. Mark astrology guidance as informational content.
- Age rating is expected to be suitable for a general audience, subject to each store's questionnaire.

## Review notes to paste

Mandav Panchang is a Nepali calendar and Jyotish app. Besides the website pages, the app schedules a daily Rashifal reminder at a time and rashi the user chooses, shows an offline screen when there is no network, shares Patro and Rashifal links with the system share sheet, refreshes when pulled down, uses location to select the nearest listed place, and opens phone, email, and map links in the device apps.
