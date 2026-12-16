# Remember todos after closing

Close the app and open it again → all your todos are gone. That's because `_todos` only lives in the phone's memory while the app is open. Let's save it to the phone's storage.

## Step A: add a package

A **package** is code someone else wrote that you can use. Stop the app (press **`q`** in the terminal), then run:

```bash
flutter pub add shared_preferences
```

- `flutter pub add` → downloads a package and adds it to `pubspec.yaml`
- `shared_preferences` → a package for saving small bits of data on the phone

## Step B: import it

At the very top of `main.dart`, under the first `import` line, add:

```dart
import 'package:shared_preferences/shared_preferences.dart';
```

## Step C: load and save

Inside `_TodoPageState`, right under the `TextEditingController` line, add:

```dart
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getStringList('todos') ?? [];
    if (!mounted) return;
    setState(() {
      for (final s in saved) {
        _todos.add(Todo(s.substring(2), done: s.startsWith('1')));
      }
    });
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    final list = _todos.map((t) => '${t.done ? 1 : 0}|${t.title}').toList();
    await prefs.setStringList('todos', list);
  }
```

### What each part does

- `initState()` → runs **once**, when the screen first opens. We use it to load saved todos.
- `Future<void>` and `async` → this function takes a little time (reading storage). `await` means "wait for this to finish, then go on".
- `SharedPreferences.getInstance()` → opens the phone's little storage box.
- `prefs.getStringList('todos') ?? []` → read the list saved under the name `'todos'`. If there's nothing yet, use an empty list.
- `if (!mounted) return;` → if the screen closed while we were loading, stop.
- How we store a todo → as one piece of text:
  - `'0|Buy milk'` → not done
  - `'1|Buy milk'` → done
  - `s.startsWith('1')` → is it done?
  - `s.substring(2)` → the title (everything after the first 2 characters, `1|`)
- `_todos.map((t) => ...)` → turns every todo into that text form. `.toList()` makes it a list again.
- `prefs.setStringList('todos', list)` → save it.

## Step D: save after every change

There are three places where the list changes. Add `_save();` to each:

1. In `_add()`, under `_input.clear();`:

```dart
    _input.clear();
    _save();
```

2. In `onDismissed`:

```dart
                        onDismissed: (_) {
                          setState(() => _todos.remove(todo));
                          _save();
                        },
```

3. In `onChanged`:

```dart
                          onChanged: (value) {
                            setState(() => todo.done = value ?? false);
                            _save();
                          },
```

## Try it

Run `flutter run` again (new packages need a full start, not just `r`). Add some todos, check one, then **fully close the app** and open it again. → They're all still there. 🎉
