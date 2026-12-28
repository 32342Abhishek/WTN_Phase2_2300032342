import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Student } from '../models/student.model';
import { StudentApiService } from '../services/student-api.service';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="card">
      <h2>Students (from REST API)</h2>
      @if (loading) {
        <p>Loading students from the backend...</p>
      } @else if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
        <button type="button" (click)="load()">Retry</button>
      } @else if (students.length === 0) {
        <p>The API returned no students yet. <a routerLink="/add-student">Add the first one</a>.</p>
      } @else {
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Dept</th><th>Marks</th><th></th></tr></thead>
          <tbody>
            @for (student of students; track student.studentId) {
              <tr>
                <td>{{ student.studentId }}</td><td>{{ student.studentName }}</td>
                <td>{{ student.department }}</td><td>{{ student.marks }}</td>
                <td><a [routerLink]="['/students', student.studentId]">Details</a></td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
})
export class StudentListComponent implements OnInit {
  students: Student[] = [];
  loading = false;
  errorMessage = '';

  constructor(private studentApi: StudentApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.studentApi.getStudents().subscribe({
      next: (data) => {
        this.students = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.students = [];
        this.errorMessage =
          'Could not load students. Is the Spring Boot backend running and ' +
          'reachable at the apiBaseUrl in src/environments/environment.ts? ' +
          'Check CORS on the backend too.';
      },
    });
  }
}
