# A screen that can change

The "Hello" screen never changes. But our todo list **changes** every time you add or check something. For that, Flutter has **StatefulWidget**: a widget with memory (*state*) that redraws itself when that memory changes.

## Add this

Paste this at the bottom of `main.dart`:

```dart
class TodoPage extends StatefulWidget {
  const TodoPage({super.key});

  @override
  State<TodoPage> createState() => _TodoPageState();
}

class _TodoPageState extends State<TodoPage> {
  final List<Todo> _todos = [];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tiny Todo')),
      body: const Center(child: Text('No todos yet')),
    );
  }
}
```

## Then change one line

Up in `TodoApp`, replace the whole `home: const Scaffold(...)` part (3 lines) with:

```dart
      home: const TodoPage(),
```

Save, press **`r`**. You should see a top bar that says **Tiny Todo** and "No todos yet" in the middle.

## What each part does

- `class TodoPage extends StatefulWidget` → our screen. A stateful widget always comes in **two parts**:
  - `TodoPage` → the widget itself (stays the same)
  - `_TodoPageState` → its memory, and the `build` that draws it
- `createState() => _TodoPageState();` → connects the two parts. The `=>` is a short way to write "return this".
- `_TodoPageState` starts with `_` → in Dart, an underscore means *private*: only this file can use it.
- `final List<Todo> _todos = [];` → **the memory**: a list of `Todo`s, empty at first.
- `Scaffold(appBar: ..., body: ...)` → a page with a top bar (`appBar`) and content (`body`).
- `AppBar(title: Text('Tiny Todo'))` → the colored bar at the top.

> **Don't worry if VS Code shows a yellow warning** saying `_todos` isn't used. We'll use it in the next step.
