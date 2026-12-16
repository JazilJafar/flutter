# Create the project

Now let Flutter make a starter app for you.

## Do this

In your terminal, go to a folder where you keep projects (like your Documents folder), then run these three commands one by one:

```bash
flutter create tiny_todo
cd tiny_todo
flutter run
```

- `flutter create tiny_todo` → makes a new folder called `tiny_todo` with a working demo app inside
- `cd tiny_todo` → "change directory": moves your terminal into that folder
- `flutter run` → builds the app and opens it on your phone or emulator

The first `flutter run` is slow (a few minutes). After that it's much faster.

You should see a demo app with a **+** button that counts taps. 🎉 You just ran your first app.

## No phone showing up?

- **Emulator:** open Android Studio → **Device Manager** → press ▶ on a phone. Then run `flutter run` again.
- **Real phone:** turn on *Developer options* and *USB debugging* in your phone's settings, plug it in, and tap **Allow** on the phone.
- Run `flutter devices` → it lists every phone Flutter can see.

## Open the project in your editor

Open the `tiny_todo` folder in VS Code (**File → Open Folder**). You'll see a lot of files. The only one you'll change for now is:

```text
tiny_todo/
  lib/
    main.dart   ← all your app's code goes here
  pubspec.yaml  ← the list of extra packages your app uses
  android/      ← Android settings (we'll touch this when publishing)
```

Keep `flutter run` running in the terminal. You'll use it in every step.
