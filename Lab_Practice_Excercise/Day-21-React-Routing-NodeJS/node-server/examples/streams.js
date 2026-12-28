// Streams process data in chunks instead of loading everything into memory.
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'students.txt');
const readStream = fs.createReadStream(file, { encoding: 'utf-8', highWaterMark: 16 });
readStream.on('data', (chunk) => console.log('--- chunk ---\n' + chunk));
readStream.on('end', () => console.log('Stream finished reading students.txt'));
readStream.on('error', (err) => console.error('Stream error:', err.message));
