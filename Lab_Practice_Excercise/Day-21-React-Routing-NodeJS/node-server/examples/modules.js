// Node modules: built-in modules (path, os), local modules (./math), and npm packages.
const path = require('path');
const os = require('os');
const { add, average } = require('./math');
console.log('add(10, 20) =', add(10, 20));
console.log('average marks =', average([88, 92, 76, 95, 64]));
console.log('path.join example:', path.join('students', 'cse', 'list.json'));
console.log('platform:', os.platform(), '| CPU cores:', os.cpus().length);
console.log('npm is the package manager: npm init, npm install <pkg>, npm run <script>.');
