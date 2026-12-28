// Exercises 4 & 5: inheritance and interfaces.
import { Student } from './02-student-class';

// Interface: a contract any object/class can implement.
export interface Person {
  name: string;
  introduce(): string;
}

export interface Course {
  courseCode: string;
  courseName: string;
  credits: number;
}

// Inheritance: GraduateStudent extends Student and adds researchTopic.
export class GraduateStudent extends Student implements Person {
  constructor(
    studentId: number,
    studentName: string,
    department: string,
    email: string,
    marks: number,
    public researchTopic: string,
  ) {
    super(studentId, studentName, department, email, marks);
  }

  get name(): string {
    return this.studentName;
  }

  introduce(): string {
    return `I am ${this.studentName}, researching ${this.researchTopic}.`;
  }

  override displayDetails(): string {
    return `${super.displayDetails()} | Research: ${this.researchTopic}`;
  }
}

const javaCourse: Course = { courseCode: 'WTN-JAVA', courseName: 'Java Full Stack', credits: 4 };

if (require.main === module) {
  const grad = new GraduateStudent(
    6, 'Vikram Singh', 'CSE', 'vikram@example.com', 81, 'Microservices with Spring Cloud',
  );
  console.log(grad.introduce());
  console.log(grad.displayDetails());
  console.log(`Course: ${javaCourse.courseCode} - ${javaCourse.courseName} (${javaCourse.credits} credits)`);
}
