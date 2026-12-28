// Runs every Day 24 exercise in order: npm start
import './01-basics';
import { Student } from './02-student-class';
import { GraduateStudent } from './03-inheritance-interfaces';
import { students, displayStudents } from './04-student-array';

console.log('\n--- Student class ---');
console.log(new Student(1, 'Ananya Sharma', 'CSE', 'ananya@example.com', 92).displayDetails());

console.log('\n--- Inheritance + interfaces ---');
const grad = new GraduateStudent(
  6, 'Vikram Singh', 'CSE', 'vikram@example.com', 81, 'Microservices with Spring Cloud',
);
console.log(grad.introduce());
console.log(grad.displayDetails());

console.log('\n--- Array of students ---');
displayStudents(students);
