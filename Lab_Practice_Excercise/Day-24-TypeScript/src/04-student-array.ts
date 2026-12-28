// Exercise 6: array of Student objects, displayed with filtering/sorting.
import { Student } from './02-student-class';

export const students: Student[] = [
  new Student(1, 'Ananya Sharma', 'CSE', 'ananya@example.com', 92),
  new Student(2, 'Rahul Verma', 'ECE', 'rahul@example.com', 78),
  new Student(3, 'Priya Nair', 'CSE', 'priya@example.com', 85),
  new Student(4, 'Karan Patel', 'ME', 'karan@example.com', 64),
  new Student(5, 'Sneha Reddy', 'ECE', 'sneha@example.com', 88),
];

export function displayStudents(list: Student[]): void {
  for (const student of list) {
    console.log(student.displayDetails());
  }
}

if (require.main === module) {
  console.log('--- All students ---');
  displayStudents(students);

  console.log('--- CSE students only (filter) ---');
  displayStudents(students.filter((s) => s.department === 'CSE'));

  console.log('--- Sorted by marks, highest first (sort) ---');
  displayStudents([...students].sort((a, b) => b.marks - a.marks));

  const topper = students.reduce((best, s) => (s.marks > best.marks ? s : best), students[0]);
  console.log(`Topper: ${topper.studentName} with ${topper.marks} marks`);
}
