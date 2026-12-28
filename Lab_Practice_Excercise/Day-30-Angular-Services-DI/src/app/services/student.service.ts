import { Injectable } from '@angular/core';
import { SAMPLE_STUDENTS, Student } from '../models/student.model';

/**
 * StudentService owns the student data so components don't have to.
 * providedIn: 'root' registers one shared instance with Angular's injector;
 * any component that asks for StudentService in its constructor gets that
 * same instance (dependency injection) instead of creating its own.
 */
@Injectable({ providedIn: 'root' })
export class StudentService {
  private students: Student[] = SAMPLE_STUDENTS.map((s) => ({ ...s }));
  private nextId = Math.max(...this.students.map((s) => s.studentId)) + 1;

  getStudents(): Student[] {
    return this.students.map((s) => ({ ...s }));
  }

  getStudentById(id: number): Student | undefined {
    const found = this.students.find((s) => s.studentId === id);
    return found ? { ...found } : undefined;
  }

  addStudent(student: Omit<Student, 'studentId'>): Student {
    const created: Student = { ...student, studentId: this.nextId++ };
    this.students.push(created);
    return { ...created };
  }

  updateStudent(updated: Student): boolean {
    const index = this.students.findIndex((s) => s.studentId === updated.studentId);
    if (index === -1) return false;
    this.students[index] = { ...updated };
    return true;
  }

  deleteStudent(id: number): boolean {
    const before = this.students.length;
    this.students = this.students.filter((s) => s.studentId !== id);
    return this.students.length < before;
  }
}
