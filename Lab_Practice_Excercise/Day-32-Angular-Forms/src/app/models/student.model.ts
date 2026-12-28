export interface Student {
  studentId: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
}

export const SAMPLE_STUDENTS: Student[] = [
  { studentId: 1, studentName: 'Ananya Sharma', department: 'CSE', email: 'ananya@example.com', marks: 92 },
  { studentId: 2, studentName: 'Rahul Verma', department: 'ECE', email: 'rahul@example.com', marks: 78 },
  { studentId: 3, studentName: 'Priya Nair', department: 'CSE', email: 'priya@example.com', marks: 85 },
  { studentId: 4, studentName: 'Karan Patel', department: 'ME', email: 'karan@example.com', marks: 64 },
  { studentId: 5, studentName: 'Sneha Reddy', department: 'ECE', email: 'sneha@example.com', marks: 88 },
];
