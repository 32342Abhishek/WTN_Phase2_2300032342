// Basic Node.js server using only the built-in http module (no Express).
const http = require('http');
const students = [
  { studentId: 1, studentName: 'Aarav Sharma', department: 'CSE', email: 'aarav@example.com', marks: 88 },
  { studentId: 2, studentName: 'Priya Nair', department: 'ECE', email: 'priya@example.com', marks: 92 },
  { studentId: 3, studentName: 'Rohan Mehta', department: 'CSE', email: 'rohan@example.com', marks: 76 },
  { studentId: 4, studentName: 'Sneha Reddy', department: 'IT', email: 'sneha@example.com', marks: 95 },
  { studentId: 5, studentName: 'Kiran Patel', department: 'ME', email: 'kiran@example.com', marks: 64 },
];
function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  if (url.pathname === '/') return sendJson(res, 200,
    { message: 'Student API (plain Node http)', endpoints: ['/students', '/students/:id'] });
  if (url.pathname === '/students') return sendJson(res, 200, students);
  const match = url.pathname.match(/^\/students\/(\d+)$/);
  if (match) {
    const student = students.find((s) => s.studentId === Number(match[1]));
    return student ? sendJson(res, 200, student)
      : sendJson(res, 404, { error: `Student ${match[1]} not found` });
  }
  return sendJson(res, 404, { error: 'Route not found' });
});
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Node student server running at http://localhost:${PORT}`));
