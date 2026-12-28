import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Student } from '../models/student.model';
import { StudentApiService } from '../services/student-api.service';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="card">
      <h2>Student Details</h2>
      @if (loading) {
        <p>Loading student #{{ studentId }}...</p>
      } @else if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
      } @else if (student) {
        <p><strong>{{ student.studentName }}</strong> (ID {{ student.studentId }})</p>
        <p>Department: {{ student.department }}</p>
        <p>Email: {{ student.email }}</p>
        <p>Marks: {{ student.marks }}</p>
      }
      <p><a routerLink="/students">Back to student list</a></p>
    </section>
  `,
})
export class StudentDetailsComponent implements OnInit {
  studentId = 0;
  student: Student | null = null;
  loading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private studentApi: StudentApiService,
  ) {}

  ngOnInit(): void {
    // Dynamic routing: read :id from /students/:id
    this.studentId = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    this.studentApi.getStudentById(this.studentId).subscribe({
      next: (data) => {
        this.student = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = `Student #${this.studentId} could not be loaded ` +
          '(not found, or the backend is unreachable).';
      },
    });
  }
}
