# Check your code

Here is the **whole** `main.dart` so far. If your app doesn't work, compare yours with this, or replace yours with it.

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
      home: const TodoPage(),
    );
  }
}

// One thing to do.
class Todo {
  Todo(this.title, {this.done = false});

  String title;
  bool done;
}

class TodoPage extends StatefulWidget {
  const TodoPage({super.key});

  @override
  State<TodoPage> createState() => _TodoPageState();
}

class _TodoPageState extends State<TodoPage> {
  final List<Todo> _todos = [];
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
        ],
      ),
    );
  }
}
```

## If something's wrong

- **Red squiggly lines** → hover over them to read the error. Usually it's a missing `)`, `}` or `,`.
- **"Expected to find ';'"** → a line is missing its semicolon at the end.
- **The screen didn't change after pressing `r`** → press **`R`** (capital) for a full restart.
- **The app crashed and `flutter run` stopped** → just run `flutter run` again.
- **Still stuck?** Copy the error message and ask in the Hack Club Slack.

> **Save your work to GitHub now.** Make a new public repo called `tiny_todo` and push your folder to it ([GitHub's guide](https://docs.github.com/en/get-started/start-your-journey/uploading-a-project-to-github)). You'll need the link when you submit.
