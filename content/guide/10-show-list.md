# Show the list

A number is nice, but we want to **see** the todos, check them off, and swipe them away.

## Replace the last part of `build`

Find this part at the bottom of `build`:

```dart
          Expanded(
            child: Center(
              child: Text('You have ${_todos.length} todos'),
            ),
          ),
```

and replace it with:

```dart
          Expanded(
            child: _todos.isEmpty
                ? const Center(child: Text('Nothing to do. Nice!'))
                : ListView.builder(
                    itemCount: _todos.length,
                    itemBuilder: (context, i) {
                      final todo = _todos[i];
                      return Dismissible(
                        key: ObjectKey(todo),
                        background: Container(color: Colors.red),
                        onDismissed: (_) {
                          setState(() => _todos.remove(todo));
                        },
                        child: CheckboxListTile(
                          value: todo.done,
                          title: Text(
                            todo.title,
                            style: TextStyle(
                              decoration: todo.done
                                  ? TextDecoration.lineThrough
                                  : null,
                            ),
                          ),
                          onChanged: (value) {
                            setState(() => todo.done = value ?? false);
                          },
                        ),
                      );
                    },
                  ),
          ),
```

Save, press **`r`**. Add a few todos. Tap one → it gets a check and a line through it. Swipe one sideways → it's gone.

## What each part does

- `_todos.isEmpty ? A : B` → a quick *if*: if the list is empty, show **A** (the "Nothing to do" text), otherwise show **B** (the list). Read `?` as "then" and `:` as "otherwise".
- `ListView.builder(...)` → a scrolling list that builds rows **only when needed**, so it stays fast even with 1,000 todos.
  - `itemCount: _todos.length` → how many rows
  - `itemBuilder: (context, i) { ... }` → "how to draw row number `i`". Flutter calls it for each row: `i` = 0, 1, 2…
- `final todo = _todos[i];` → `[i]` gets item number `i` from the list (counting starts at 0).
- `Dismissible(...)` → makes a row swipeable:
  - `key: ObjectKey(todo)` → a name tag so Flutter knows *which* row was swiped
  - `background: Container(color: Colors.red)` → the red you see while swiping
  - `onDismissed:` → after the swipe, remove that todo (inside `setState`, so the screen redraws)
- `CheckboxListTile(...)` → a row with text and a checkbox:
  - `value: todo.done` → checked or not
  - `onChanged: (value) { ... }` → runs when tapped. `value ?? false` → "use `value`, but if it's empty, use `false`".
- `TextDecoration.lineThrough` → draws a line through the text, but only when `todo.done` is true.

That's a real, working todo app. 🎉
