# Make it yours

Right now, everyone following this guide has the same app. To get approved on Homescreen, turn it into **something you'd actually use**, and spend real time on it (at least 4 hours in Hackatime, counting what you already did).

## Ideas

- **Homework tracker** → add a due date to each todo with `showDatePicker`, and sort by date
- **Habit tracker** → instead of checking off once, count a streak of days
- **Shopping list** → add amounts, and group items by store
- **Packing list** → several lists (trip, school, gym) you can switch between
- **Something only you need** → a list for your club, your game, your pets…

## Easy upgrades

- **Your own color** → change `Colors.lightBlue` in `ThemeData`
- **Dark mode** → add `darkTheme: ThemeData(colorSchemeSeed: Colors.lightBlue, brightness: Brightness.dark),` to `MaterialApp`
- **Your own app icon** → the [flutter_launcher_icons](https://pub.dev/packages/flutter_launcher_icons) package
- **"Clear done" button** → add an `IconButton` to the `AppBar`'s `actions:` that runs `_todos.removeWhere((t) => t.done)` inside `setState`

## Where to learn more

- [Flutter widget catalog](https://docs.flutter.dev/ui/widgets) → every widget, with pictures
- [pub.dev](https://pub.dev) → thousands of free packages
- [Flutter cookbook](https://docs.flutter.dev/cookbook) → short recipes for common things

Push your changes to GitHub often.
