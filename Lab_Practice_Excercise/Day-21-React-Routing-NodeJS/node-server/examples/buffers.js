// Buffers hold raw binary data; strings are encoded/decoded through them.
const buf = Buffer.from('Student Management', 'utf-8');
console.log('Buffer:', buf);
console.log('Length in bytes:', buf.length);
console.log('Back to string:', buf.toString('utf-8'));
console.log('Base64:', buf.toString('base64'));
const allocated = Buffer.alloc(5);
allocated.write('Hello');
console.log('Allocated buffer:', allocated.toString());
