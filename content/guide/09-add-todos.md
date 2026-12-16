# Type and add todos

Now we need a text box and an **Add** button. When you press Add, the text becomes a new `Todo` in `_todos`.

## Step A: add the text box's helper and the "add" action

Inside `_TodoPageState`, right **under** the line `final List<Todo> _todos = [];`, add:

```dart
  final TextEditingController _input = TextEditingController();

  void _add() {
    final text = _input.text.trim();
    if (text.isEmpty) return;
    setState(() {
      _todos.add(Todo(text));
    });
    _input.clear();
  }

  @override
  void dispose() {
    _input.dispose();
    super.dispose();
  }
```

### What each part does

- `TextEditingController _input` → a helper that lets us **read and clear** what's typed in the text box.
- `void _add() { ... }` → runs when you press Add:
  - `_input.text.trim()` → gets the typed text and cuts spaces off both ends
  - `if (text.isEmpty) return;` → if nothing was typed, stop here (no empty todos)
  - `setState(() { ... })` → **the most important idea in Flutter.** It means "I'm changing the memory, please redraw the screen". If you change `_todos` *without* `setState`, the screen won't update.
  - `_todos.add(Todo(text));` → makes a new todo and adds it to the list
  - `_input.clear();` → empties the text box for the next one
- `dispose()` → runs when the screen closes. We throw away the helper so it doesn't waste memory. Always do this for controllers.

## Step B: replace `build`

Replace the whole `build` method in `_TodoPageState` (from `@override` above `Widget build` down to its closing `}`) with:

```dart
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tiny Todo')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _input,
                    decoration: const InputDecoration(
                      hintText: 'What do you need to do?',
                    ),
                    onSubmitted: (_) => _add(),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton(
                  onPressed: _add,
                  child: const Text('Add'),
                ),
              ],
            ),
          ),
          Expanded(
            child: Center(
              child: Text('You have ${_todos.length} todos'),
            ),
          ),
        ],
      ),
    );
  }
```

Save, press **`r`**. Type something, press **Add** → the number goes up!

### What each part does

- `Column(children: [...])` → stacks widgets **top to bottom**: first the input row, then the rest.
- `Padding(padding: EdgeInsets.all(12), ...)` → 12 pixels of space around the input row.
- `Row(children: [...])` → puts widgets **side by side**: text box, a gap, the button.
- `Expanded(child: TextField(...))` → "take all the leftover width". Without it, the text box wouldn't know how wide to be.
- `TextField(...)` → the box you type in:
  - `controller: _input` → connects it to our helper
  - `hintText:` → the gray text shown when it's empty
  - `onSubmitted: (_) => _add()` → pressing Enter on the keyboard also adds
- `SizedBox(width: 8)` → an invisible 8-pixel gap.
- `FilledButton(onPressed: _add, ...)` → the button. `onPressed: _add` → "when tapped, run `_add`".
- `'You have ${_todos.length} todos'` → `${...}` puts a value inside text. `_todos.length` is how many todos there are.
