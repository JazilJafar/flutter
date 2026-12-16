# Install Flutter

**Flutter** is a free tool from Google for making apps. You write your app once in a language called **Dart**, and Flutter turns it into a real Android (and iPhone) app.

## Do this

1. Open the official install page: [docs.flutter.dev/get-started](https://docs.flutter.dev/get-started)
2. Pick your computer (Windows, macOS or Linux).
3. When it asks what you want to build for, pick **Android**.
4. Follow every step on that page. You will install:
   - **the Flutter SDK** → the tool that builds your app
   - **Android Studio** → it brings the Android parts Flutter needs, and the emulator
   - **VS Code** → the editor where you'll write code (Android Studio works too)

This is the slowest step. Downloads are big, so let it run.

## Check it worked

Open a **terminal** (on Windows: *PowerShell*; on Mac: *Terminal*) and type:

```bash
flutter doctor
```

- `flutter doctor` → Flutter checks your computer and prints a list.
- A green **✓** → that part is ready.
- A red **✗** → that part is missing. The line under it says how to fix it.

Fix every red ✗ until **Android toolchain** and **Android Studio** have a ✓. It's fine if *Chrome*, *Xcode* or *Visual Studio* still show a problem: you don't need them for this.

> **Common problem:** "Android license status unknown". Run `flutter doctor --android-licenses` and type `y` for each question.
