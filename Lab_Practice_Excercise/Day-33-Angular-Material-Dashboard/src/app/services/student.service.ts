import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SAMPLE_STUDENTS, Student } from '../models/student.model';

export interface StudentResult {
  students: Student[];
  /** 'api' = live backend data; 'fallback' = in-memory demo data (NOT saved). */
  source: 'api' | 'fallback';
}

/**
 * CRUD against the Spring Boot REST API. If the backend is unreachable the
 * service falls back to an in-memory list so the dashboard still demos, but
 * every result is labelled with its source and the UI shows a clear banner:
 * fallback changes are never presented as saved to the database.
 */
@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly baseUrl = `${environment.apiBaseUrl}/students`;
  private fallbackStudents: Student[] = SAMPLE_STUDENTS.map((s) => ({ ...s }));
  private nextFallbackId = Math.max(...this.fallbackStudents.map((s) => s.studentId)) + 1;

  constructor(private http: HttpClient) {}

  getStudents(): Observable<StudentResult> {
    return this.http.get<Student[]>(this.baseUrl).pipe(
      map((students) => ({ students, source: 'api' as const })),
      catchError(() => of({ students: this.copyFallback(), source: 'fallback' as const })),
    );
  }

  addStudent(student: Omit<Student, 'studentId'>): Observable<StudentResult> {
    return this.http.post<Student>(this.baseUrl, student).pipe(
      map(() => ({ students: [] as Student[], source: 'api' as const })),
      catchError(() => {
        this.fallbackStudents.push({ ...student, studentId: this.nextFallbackId++ });
        return of({ students: this.copyFallback(), source: 'fallback' as const });
      }),
    );
  }

  updateStudent(student: Student): Observable<StudentResult> {
    return this.http.put<Student>(`${this.baseUrl}/${student.studentId}`, student).pipe(
      map(() => ({ students: [] as Student[], source: 'api' as const })),
      catchError(() => {
        const index = this.fallbackStudents.findIndex((s) => s.studentId === student.studentId);
        if (index !== -1) this.fallbackStudents[index] = { ...student };
        return of({ students: this.copyFallback(), source: 'fallback' as const });
      }),
    );
  }

  deleteStudent(id: number): Observable<StudentResult> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      map(() => ({ students: [] as Student[], source: 'api' as const })),
      catchError(() => {
        this.fallbackStudents = this.fallbackStudents.filter((s) => s.studentId !== id);
        return of({ students: this.copyFallback(), source: 'fallback' as const });
      }),
    );
  }

  private copyFallback(): Student[] {
    return this.fallbackStudents.map((s) => ({ ...s }));
  }
}
