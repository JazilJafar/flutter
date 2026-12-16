# Describe a todo

Our app is a list of todos. First we tell Dart what **one** todo is: it has a title, and it's either done or not.

## Add this

Paste this at the **very bottom** of `main.dart`, after the last `}`:

```dart
// One thing to do.
class Todo {
  Todo(this.title, {this.done = false});

  String title;
  bool done;
}
```

## What each part does

- `// One thing to do.` → a **comment**. Lines starting with `//` are notes for humans; Dart ignores them.
- `class Todo { ... }` → a blueprint for a todo.
- `String title;` → every todo has a title, like `'Buy milk'`.
- `bool done;` → every todo is done (`true`) or not (`false`).
- `Todo(this.title, {this.done = false});` → how to make a todo:
  - `this.title` → you must give a title
  - `{this.done = false}` → the curly braces make `done` *optional*. If you don't say, it's `false`.

So `Todo('Buy milk')` → a todo that isn't done yet, and `Todo('Buy milk', done: true)` → one that is.

Nothing changes on screen yet. That's fine: we've only described what a todo *is*. Next we'll make a screen that holds a list of them.
