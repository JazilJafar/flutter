# Publish on Google Play

Last step: put your app on the Play Store so anyone can download it. More downloads → more prizes (stickers at 10+, a t-shirt at 50+, a mystery prize at 500+).

## Step A: give your app a real ID

Every Play Store app needs a unique ID. Google doesn't accept the default `com.example`.

Open `android/app/build.gradle.kts` (older projects: `build.gradle`) and find:

```kotlin
applicationId = "com.example.tiny_todo"
```

Change it to something with your name, like:

```kotlin
applicationId = "com.yourname.tinytodo"
```

→ Only lowercase letters, numbers, dots and `_`. **You can never change it after publishing**, so pick carefully.

## Step B: set the name under the icon

Open `android/app/src/main/AndroidManifest.xml` and change `android:label="tiny_todo"` to your app's real name, like `android:label="Tiny Todo"`.

## Step C: sign your app

Google needs proof that updates come from you. You make a secret **upload key** once and use it forever. Follow Flutter's guide: [docs.flutter.dev/deployment/android](https://docs.flutter.dev/deployment/android) (the "Sign the app" part).

> ⚠️ **Never put your key file or its password on GitHub.** Add `key.properties` and the `.jks` file to `.gitignore`. If you lose the key, you can't update your app.

## Step D: build the bundle

Google wants an **app bundle** (`.aab`), not an APK:

```bash
flutter build appbundle
```

→ It's saved at `build/app/outputs/bundle/release/app-release.aab`.

## Step E: create your Play Console account

1. Go to [play.google.com/console](https://play.google.com/console) and sign up as a **personal** developer. Pay the $25 with the grant from the Homescreen shop.
2. You must be **18 or older** to own an account. If you're younger, a parent or guardian creates it, and you can be added to help manage it.
3. Google will ask to verify your identity. That can take a few days.

## Step F: closed test (12 people, 14 days)

New personal accounts must run a **closed test** before going public:

- at least **12 testers** → your 5 testers count, so invite a few more
- for at least **14 days** in a row

In Play Console: **Testing → Closed testing** → create a track → upload your `.aab` → add your testers' Gmail addresses → send them the opt-in link.

## Step G: go live

After 14 days, Play Console lets you **apply for production**. Fill in the store listing (description, screenshots, icon), the content rating and the data safety form, then publish.

## Step H: tell Homescreen

Open your project on your [dashboard](/dashboard) and paste your **Play Store link**. As downloads grow, reviewers update your count and new prizes unlock in the [shop](/shop). 🦋

**You made an app. You published it.** Congrats!
