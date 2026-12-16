# Your first screen

Time to replace the demo with your own app. Open `lib/main.dart`, **select everything and delete it**, then paste this:

```dart
import 'package:flutter/material.dart';

void main() {
  runApp(const TodoApp());
}

class TodoApp extends StatelessWidget {
  const TodoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Tiny Todo',
      theme: ThemeData(colorSchemeSeed: Colors.lightBlue),
      home: const Scaffold(
        body: Center(child: Text('Hello from Tiny Todo!')),
      ),
    );
  }
}
```

Save the file. Then click the terminal where `flutter run` is running and press **`r`** (small r). That's **hot reload** → your app updates in a second without restarting.

You should see "Hello from Tiny Todo!" in the middle of the screen.

## What each part does

- `import 'package:flutter/material.dart';` → loads Flutter's ready-made widgets (buttons, lists, text…). Every Flutter app starts with this.
- `void main() { ... }` → where every Dart program starts.
- `runApp(const TodoApp());` → "start the app, and the app is `TodoApp`".
- `class TodoApp extends StatelessWidget` → we make our own widget called `TodoApp`. *Stateless* means it never changes by itself.
- `const TodoApp({super.key});` → the constructor. Every widget has one like this; you can copy it as-is.
- `@override Widget build(...)` → Flutter calls `build` to ask "what should I draw?". Whatever you `return` gets drawn.
- `MaterialApp(...)` → the outer shell of an app: title, colors, and which screen to show first.
- `theme: ThemeData(colorSchemeSeed: Colors.lightBlue)` → pick one color, and Flutter makes a whole matching color scheme from it. Try `Colors.green` or `Colors.purple`!
- `home:` → the first screen.
- `Scaffold` → a blank page with slots for a top bar, body, buttons…
- `Center(child: Text(...))` → our text, in the middle.

> **Error with red squiggles?** Check that you copied everything, including the last `}`. Every `(` needs a `)` and every `{` needs a `}`.
