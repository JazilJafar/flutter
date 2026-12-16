# Dart in 5 minutes

Before we write the app, here are the few Dart ideas you'll see. You don't need to memorize them. Come back here when code looks confusing.

## Variables: boxes that hold a value

```dart
String name = 'Tiny Todo';
int count = 3;
bool done = false;
final List<String> todos = [];
```

- `String` → text, always inside quotes `'...'`
- `int` → a whole number
- `bool` → `true` or `false`
- `final` → this box can't be swapped for a different one later (but a list inside it can still grow)
- `List<String>` → a list of texts. `[]` means it starts empty.
- `;` → every statement ends with a semicolon

## Functions: a named set of steps

```dart
void sayHi() {
  print('Hi!');
}
```

- `void` → this function doesn't give back a value
- `sayHi` → its name. You run it by writing `sayHi();`
- `{ ... }` → the steps inside

## Classes: a blueprint for a thing

```dart
class Dog {
  Dog(this.name);
  String name;
}

final rex = Dog('Rex');
```

- `class Dog` → describes what every dog has
- `Dog(this.name);` → the *constructor*: how to make a new dog
- `Dog('Rex')` → makes one dog named Rex

## Widgets: everything on screen

In Flutter, **everything you see is a widget**: text, buttons, lists, even padding. Widgets go *inside* other widgets, like boxes in boxes:

```dart
Center(
  child: Text('Hello'),
)
```

- `Center(...)` → puts whatever is inside it in the middle
- `child:` → the one widget inside it
- `Text('Hello')` → shows the word Hello

Some widgets hold many things. They use `children: [ ... ]` (a list) instead of `child:`.

> **The comma rule:** put a comma `,` after every `)` inside a widget. VS Code then formats your code nicely when you save.
