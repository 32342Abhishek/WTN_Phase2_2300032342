import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Student } from '../models/student.model';
import { StudentApiService } from '../services/student-api.service';

@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="card">
      <h2>Add Student</h2>
      <form (ngSubmit)="submit()">
        <label>Name <input [(ngModel)]="form.studentName" name="studentName" required></label>
        <label>Department <input [(ngModel)]="form.department" name="department" required></label>
        <label>Email <input type="email" [(ngModel)]="form.email" name="email" required></label>
        <label>Marks <input type="number" min="0" max="100" [(ngModel)]="form.marks" name="marks" required></label>
        <button type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save to backend' }}</button>
      </form>
      @if (errorMessage) { <p class="error">{{ errorMessage }}</p> }
    </section>
  `,
})
export class AddStudentComponent {
  form: Omit<Student, 'studentId'> = { studentName: '', department: 'CSE', email: '', marks: 0 };
  saving = false;
  errorMessage = '';

  constructor(
    private studentApi: StudentApiService,
    private router: Router,
  ) {}

  submit(): void {
    this.saving = true;
    this.errorMessage = '';
    this.studentApi.addStudent(this.form).subscribe({
      next: () => {
        this.saving = false;
        // Only navigate after the backend confirms the save.
        void this.router.navigate(['/students']);
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Save failed — the backend did not accept the student. ' +
          'Nothing was stored. Check the backend and apiBaseUrl, then try again.';
      },
    });
  }
}
