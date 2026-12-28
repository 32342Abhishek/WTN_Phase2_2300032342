const rows = [
  ['package.json', 'Project metadata, scripts (dev/build/preview) and dependencies.'],
  ['index.html', 'Single HTML page; contains <div id="root"> where React mounts.'],
  ['vite.config.js', 'Vite configuration, including the React plugin and dev-server port.'],
  ['src/main.jsx', 'Entry point: creates the React root and renders <App />.'],
  ['src/App.jsx', 'Root component of the application.'],
  ['src/components/', 'Reusable components, e.g. Welcome.jsx in this exercise.'],
  ['src/index.css', 'Global styles imported by main.jsx.'],
  ['public/', 'Static assets served as-is (not processed by Vite).'],
  ['node_modules/', 'Installed packages (created by npm install; never committed).'],
];
export default function ProjectStructure() {
  return (
    <section className="card"><h2>Project structure</h2>
      <table><thead><tr><th>File / folder</th><th>Purpose</th></tr></thead>
      <tbody>{rows.map(([f, p]) => <tr key={f}><td><code>{f}</code></td><td>{p}</td></tr>)}</tbody></table>
    </section>
  );
}
