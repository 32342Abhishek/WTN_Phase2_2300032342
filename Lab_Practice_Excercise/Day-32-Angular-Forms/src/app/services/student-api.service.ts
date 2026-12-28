import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Student } from '../models/student.model';

export interface StudentRegistration extends Omit<Student, 'studentId'> {
  rollNumber: string;
}

@Injectable({ providedIn: 'root' })
export class StudentApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/students`;

  constructor(private http: HttpClient) {}

  registerStudent(student: StudentRegistration): Observable<Student> {
    return this.http.post<Student>(this.baseUrl, student);
  }
}
