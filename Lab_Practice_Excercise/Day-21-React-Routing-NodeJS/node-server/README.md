# Node.js server and core-module examples (Day 21)

No dependencies - only Node.js built-in modules.

## Run the server
```bash
cd node-server
node server.js        # or: npm start
```
Then open http://localhost:4000/ , http://localhost:4000/students and
http://localhost:4000/students/2 . Unknown ids/routes return JSON 404 errors.

## Run the examples
```bash
npm run modules   # built-in + local modules, npm notes
npm run buffers   # Buffer encoding/decoding
npm run streams   # fs read stream over examples/students.txt
npm run fs        # write/append/read examples/output.txt
```

## Concepts
- **Node modules**: built-in (`http`, `fs`, `path`, `os`), local files (`require('./math')`),
  and third-party packages installed into `node_modules`.
- **npm**: package manager - `npm init`, `npm install <package>`, `npm run <script>`.
  `package.json` records dependencies and scripts.
- **Buffers**: fixed-size raw binary data; text is stored as bytes with an encoding such as UTF-8.
- **Streams**: data processed chunk by chunk (readable/writable), useful for large files and HTTP bodies.
- **File system (`fs`)**: read/write files, sync or async; async callbacks/promises avoid blocking.
