export const metadata = { title: 'Guide: your first Flutter app · Homescreen' };

const MAIN = `import 'package:flutter/material.dart';

void main() => runApp(const TodoApp());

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
    setState(() => _todos.add(Todo(text)));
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
                    decoration: const InputDecoration(hintText: 'What do you need to do?'),
                    onSubmitted: (_) => _add(),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton(onPressed: _add, child: const Text('Add')),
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
                        onDismissed: (_) => setState(() => _todos.remove(todo)),
                        child: CheckboxListTile(
                          value: todo.done,
                          title: Text(
                            todo.title,
                            style: TextStyle(
                              decoration: todo.done ? TextDecoration.lineThrough : null,
                            ),
                          ),
                          onChanged: (v) => setState(() => todo.done = v ?? false),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}`;

const SAVE = `import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

// ... TodoApp, Todo and TodoPage stay the same ...

class _TodoPageState extends State<TodoPage> {
  final List<Todo> _todos = [];
  final TextEditingController _input = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  // Read the list saved on the phone.
  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getStringList('todos') ?? [];
    if (!mounted) return;
    setState(() {
      _todos.addAll(saved.map((s) => Todo(s.substring(2), done: s.startsWith('1'))));
    });
  }

  // Save each todo as "1|Buy milk" (done) or "0|Buy milk" (not done).
  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(
      'todos',
      _todos.map((t) => '\${t.done ? 1 : 0}|\${t.title}').toList(),
    );
  }

  void _add() {
    final text = _input.text.trim();
    if (text.isEmpty) return;
    setState(() => _todos.add(Todo(text)));
    _input.clear();
    _save();
  }

  // ... dispose() and build() stay the same, except:
  //   onDismissed: (_) { setState(() => _todos.remove(todo)); _save(); },
  //   onChanged: (v) { setState(() => todo.done = v ?? false); _save(); },
}`;

const Code = ({ children }) => <pre><code>{children}</code></pre>;

export default function Guide() {
  return (
    <main className="page"><div className="wrap guide">
      <h1>Your first app: a todo list in Flutter</h1>
      <p className="lead">Never made an app before? Start here. In about an hour you&apos;ll have a todo app running on your phone. Then make it yours, and ship it.</p>

      <div className="toc"><b>Steps</b><ol>
        <li><a href="#install">Install Flutter</a></li>
        <li><a href="#hackatime">Set up Hackatime</a></li>
        <li><a href="#create">Create the project</a></li>
        <li><a href="#code">Write the app</a></li>
        <li><a href="#save">Save todos on the phone</a></li>
        <li><a href="#yours">Make it yours</a></li>
        <li><a href="#test">Get 5 testers</a></li>
        <li><a href="#publish">Publish on Google Play</a></li>
      </ol></div>

      <h2 id="install">1. Install Flutter</h2>
      <p>Follow the official <a href="https://docs.flutter.dev/get-started">install guide</a> for your computer. Choose <b>Android</b> as your target. You&apos;ll install the Flutter SDK, Android Studio, and VS Code (or use Android Studio for everything).</p>
      <p>When it&apos;s done, run this and fix anything with a red ✗:</p>
      <Code>flutter doctor</Code>
      <p>No Android phone? Create an emulator in Android Studio under <b>Device Manager</b>.</p>

      <h2 id="hackatime">2. Set up Hackatime</h2>
      <p>Your coding time counts toward the 4 hours, and every approved hour is 10 coins. Go to <a href="https://hackatime.hackclub.com">hackatime.hackclub.com</a>, log in with Slack, and follow the setup for your editor. In settings, turn on <b>public stats</b> so Homescreen can read your hours.</p>

      <h2 id="create">3. Create the project</h2>
      <Code>{`flutter create tiny_todo
cd tiny_todo
flutter run`}</Code>
      <p>You should see Flutter&apos;s counter demo on your phone or emulator. Your Hackatime project will be called <code>tiny_todo</code> (the folder name).</p>

      <h2 id="code">4. Write the app</h2>
      <p>Open <code>lib/main.dart</code>, delete everything, and paste this:</p>
      <Code>{MAIN}</Code>
      <p>Save, then press <code>r</code> in the terminal where <code>flutter run</code> is running (hot reload). Type a todo and press Add. Tap to check it off, swipe it away to delete it.</p>
      <p>What&apos;s going on:</p>
      <ul>
        <li><code>TodoPage</code> is a <b>StatefulWidget</b>: it holds data that changes (the list).</li>
        <li><code>setState</code> tells Flutter &quot;the data changed, redraw the screen&quot;.</li>
        <li><code>ListView.builder</code> builds one row per todo. <code>Dismissible</code> adds swipe to delete.</li>
      </ul>

      <h2 id="save">5. Save todos on the phone</h2>
      <p>Right now the list disappears when you close the app. Add a package that stores data on the device:</p>
      <Code>flutter pub add shared_preferences</Code>
      <p>Then update <code>_TodoPageState</code> so it loads on start and saves after every change:</p>
      <Code>{SAVE}</Code>
      <p>Stop the app and run <code>flutter run</code> again (new packages need a full restart). Add some todos, close the app, open it: they&apos;re still there.</p>

      <h2 id="yours">6. Make it yours</h2>
      <p>A plain todo app won&apos;t get approved by itself. Turn it into something you&apos;d actually use. Ideas:</p>
      <ul>
        <li>Homework tracker with due dates (<code>showDatePicker</code>)</li>
        <li>Habit tracker that counts streaks</li>
        <li>Shopping list you share with family</li>
        <li>Dark mode, categories, a custom icon (<a href="https://pub.dev/packages/flutter_launcher_icons">flutter_launcher_icons</a>)</li>
      </ul>
      <p>Put your code on GitHub in a public repo. Stuck? Ask in the Hack Club Slack.</p>

      <h2 id="test">7. Get 5 testers</h2>
      <p>Build an APK and send it to friends:</p>
      <Code>flutter build apk</Code>
      <p>The file is at <code>build/app/outputs/flutter-apk/app-release.apk</code>. Ask 5 people to try it, and write down what they said. Fix what they found.</p>
      <p>Then go to your <a href="/dashboard">dashboard</a>, create a project, fill it in, and submit. Once it&apos;s approved, claim the $25 Google Play fee grant in the <a href="/shop">shop</a>.</p>

      <h2 id="publish">8. Publish on Google Play</h2>
      <ol>
        <li>Give your app a real ID. In <code>android/app/build.gradle.kts</code> (or <code>build.gradle</code>), change <code>applicationId</code> from <code>com.example.tiny_todo</code> to something like <code>com.yourname.tinytodo</code>. Google won&apos;t accept <code>com.example</code>.</li>
        <li>Set the name shown under the icon: <code>android:label</code> in <code>android/app/src/main/AndroidManifest.xml</code>.</li>
        <li>Sign your app. Follow <a href="https://docs.flutter.dev/deployment/android">Flutter&apos;s Android release guide</a> to create an upload key. Never put the key or its password on GitHub.</li>
        <li>Build the bundle Google wants:
          <Code>flutter build appbundle</Code>
          It&apos;s at <code>build/app/outputs/bundle/release/app-release.aab</code>.</li>
        <li>Create your <a href="https://play.google.com/console">Google Play Console</a> account with the fee grant. You must be 18 to own an account, so if you&apos;re younger, a parent or guardian makes it.</li>
        <li>New personal accounts must run a <b>closed test with at least 12 testers for 14 days</b> before going public. Your 5 testers count, so invite a few more.</li>
        <li>After 14 days, apply for production, fill in the store listing, and publish.</li>
        <li>Paste your Play Store link into your Homescreen project. More downloads unlock stickers (10+), a t-shirt (50+) and a mystery prize (500+).</li>
      </ol>
      <p style={{ marginTop: 30 }}><a className="btn p" href="/dashboard">Go to your dashboard</a></p>
    </div></main>
  );
}
