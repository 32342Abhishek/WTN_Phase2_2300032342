// Exercise 2: variables, data types, arrays, functions, loops, conditions.

const courseName: string = 'Wipro TalentNext Full Stack';
let totalDays: number = 40;
const isLabDay: boolean = true;
let score: number | null = null; // union type
const departments: string[] = ['CSE', 'ECE', 'ME', 'CE'];
const marks: number[] = [92, 78, 85, 64, 88];

console.log('Course:', courseName);
console.log('Total days:', totalDays, '| Lab day:', isLabDay, '| Score yet:', score);

function average(values: number[]): number {
  let sum = 0;
  for (const value of values) {
    sum += value;
  }
  return values.length === 0 ? 0 : sum / values.length;
}

function gradeFor(mark: number): string {
  if (mark >= 90) return 'A';
  else if (mark >= 75) return 'B';
  else if (mark >= 60) return 'C';
  else if (mark >= 40) return 'D';
  else return 'F (fail)';
}

console.log('Departments:', departments.join(', '));
console.log('Marks:', marks.join(', '));
console.log('Average marks:', average(marks).toFixed(2));

for (let i = 0; i < marks.length; i++) {
  console.log(`Student ${i + 1}: ${marks[i]} marks -> grade ${gradeFor(marks[i])}`);
}

let index = 0;
while (index < departments.length) {
  console.log(`Department ${index + 1}: ${departments[index]}`);
  index++;
}

totalDays = 40; // let variables can be reassigned; const cannot
score = average(marks);
console.log('Final score variable:', score.toFixed(2));
