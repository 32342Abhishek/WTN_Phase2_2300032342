// Exercise 3: Student class with properties, constructor and methods.

export class Student {
  constructor(
    public studentId: number,
    public studentName: string,
    public department: string,
    public email: string,
    public marks: number,
  ) {}

  getGrade(): string {
    if (this.marks >= 90) return 'A';
    if (this.marks >= 75) return 'B';
    if (this.marks >= 60) return 'C';
    if (this.marks >= 40) return 'D';
    return 'F (fail)';
  }

  isPassed(): boolean {
    return this.marks >= 40;
  }

  displayDetails(): string {
    return `#${this.studentId} ${this.studentName} (${this.department}) ` +
      `<${this.email}> - ${this.marks} marks, grade ${this.getGrade()}, ` +
      `${this.isPassed() ? 'PASS' : 'FAIL'}`;
  }
}

if (require.main === module) {
  const student = new Student(1, 'Ananya Sharma', 'CSE', 'ananya@example.com', 92);
  console.log(student.displayDetails());
}
