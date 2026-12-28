import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StudentApiService, StudentRegistration } from '../services/student-api.service';

/**
 * Template-driven form: validation rules live in the template as attributes
 * (required, minlength, email, pattern, min, max) and ngModel tracks state.
 */
@Component({
  selector: 'app-template-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="card">
      <h2>Template-Driven Registration Form</h2>
      <form #form="ngForm" (ngSubmit)="submit(form)" novalidate>
        <label>
          Student name
          <input [(ngModel)]="model.studentName" name="studentName" required minlength="3"
                 #name="ngModel">
        </label>
        @if (name.invalid && (name.dirty || name.touched || form.submitted)) {
          @if (name.errors?.['required']) { <p class="error">Name is required.</p> }
          @if (name.errors?.['minlength']) { <p class="error">Name must be at least 3 characters.</p> }
        }

        <label>
          Roll number (format: AB1234)
          <input [(ngModel)]="model.rollNumber" name="rollNumber" required
                 pattern="[A-Z]{2}[0-9]{4}" #roll="ngModel">
        </label>
        @if (roll.invalid && (roll.dirty || roll.touched || form.submitted)) {
          @if (roll.errors?.['required']) { <p class="error">Roll number is required.</p> }
          @if (roll.errors?.['pattern']) { <p class="error">Use 2 capital letters + 4 digits, e.g. CS2026.</p> }
        }

        <label>
          Email
          <input type="email" [(ngModel)]="model.email" name="email" required email #email="ngModel">
        </label>
        @if (email.invalid && (email.dirty || email.touched || form.submitted)) {
          @if (email.errors?.['required']) { <p class="error">Email is required.</p> }
          @if (email.errors?.['email']) { <p class="error">Enter a valid email address.</p> }
        }

        <label>
          Department
          <select [(ngModel)]="model.department" name="department" required #dept="ngModel">
            <option value="">Select department</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="ME">ME</option>
            <option value="CE">CE</option>
          </select>
        </label>
        @if (dept.invalid && (dept.dirty || dept.touched || form.submitted)) {
          <p class="error">Department is required.</p>
        }

        <label>
          Marks (0-100)
          <input type="number" [(ngModel)]="model.marks" name="marks" required
                 min="0" max="100" #marks="ngModel">
        </label>
        @if (marks.invalid && (marks.dirty || marks.touched || form.submitted)) {
          @if (marks.errors?.['required']) { <p class="error">Marks are required.</p> }
          @if (marks.errors?.['min'] || marks.errors?.['max']) {
            <p class="error">Marks must be between 0 and 100.</p>
          }
        }

        <button type="submit" [disabled]="saving">{{ saving ? 'Submitting...' : 'Register (template-driven)' }}</button>
      </form>
      @if (statusMessage) {
        <p [class.success]="saved" [class.error]="!saved">{{ statusMessage }}</p>
      }
    </section>
  `,
})
export class TemplateFormComponent {
  model: StudentRegistration = {
    studentName: '', rollNumber: '', department: '', email: '', marks: 0,
  };
  saving = false;
  saved = false;
  statusMessage = '';

  constructor(private studentApi: StudentApiService) {}

  submit(form: NgForm): void {
    this.statusMessage = '';
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.saved = false;
      this.statusMessage = 'Please fix the validation errors above — nothing was submitted.';
      return;
    }
    this.saving = true;
    this.studentApi.registerStudent(this.model).subscribe({
      next: (created) => {
        this.saving = false;
        this.saved = true;
        this.statusMessage = `Saved by the backend as student #${created.studentId}.`;
        form.resetForm({ department: '', marks: 0 });
      },
      error: () => {
        this.saving = false;
        this.saved = false;
        this.statusMessage = 'Submission failed — the backend did not save this student. ' +
          'Is it running at the apiBaseUrl in src/environments/environment.ts?';
      },
    });
  }
}
