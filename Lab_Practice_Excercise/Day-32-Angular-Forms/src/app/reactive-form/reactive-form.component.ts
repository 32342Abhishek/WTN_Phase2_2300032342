import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { StudentApiService } from '../services/student-api.service';

/**
 * Reactive form: the form model and its validators are defined in TypeScript,
 * the template only binds with formControlName. Easier to unit-test and to
 * change rules dynamically.
 */
@Component({
  selector: 'app-reactive-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="card">
      <h2>Reactive Registration Form</h2>
      <form [formGroup]="registrationForm" (ngSubmit)="submit()" novalidate>
        <label>
          Student name
          <input formControlName="studentName">
        </label>
        @if (showError('studentName')) {
          @if (control('studentName').errors?.['required']) { <p class="error">Name is required.</p> }
          @if (control('studentName').errors?.['minlength']) { <p class="error">Name must be at least 3 characters.</p> }
        }

        <label>
          Roll number (format: AB1234)
          <input formControlName="rollNumber">
        </label>
        @if (showError('rollNumber')) {
          @if (control('rollNumber').errors?.['required']) { <p class="error">Roll number is required.</p> }
          @if (control('rollNumber').errors?.['pattern']) { <p class="error">Use 2 capital letters + 4 digits, e.g. CS2026.</p> }
        }

        <label>
          Email
          <input type="email" formControlName="email">
        </label>
        @if (showError('email')) {
          @if (control('email').errors?.['required']) { <p class="error">Email is required.</p> }
          @if (control('email').errors?.['email']) { <p class="error">Enter a valid email address.</p> }
        }

        <label>
          Department
          <select formControlName="department">
            <option value="">Select department</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="ME">ME</option>
            <option value="CE">CE</option>
          </select>
        </label>
        @if (showError('department')) { <p class="error">Department is required.</p> }

        <label>
          Marks (0-100)
          <input type="number" formControlName="marks">
        </label>
        @if (showError('marks')) {
          @if (control('marks').errors?.['required']) { <p class="error">Marks are required.</p> }
          @if (control('marks').errors?.['min'] || control('marks').errors?.['max']) {
            <p class="error">Marks must be between 0 and 100.</p>
          }
        }

        <button type="submit" [disabled]="saving">{{ saving ? 'Submitting...' : 'Register (reactive)' }}</button>
      </form>
      <p>Form status: <strong>{{ registrationForm.status }}</strong>
         (live value: {{ registrationForm.value.studentName || '—' }},
         {{ registrationForm.value.department || 'no department' }})</p>
      @if (statusMessage) {
        <p [class.success]="saved" [class.error]="!saved">{{ statusMessage }}</p>
      }
    </section>
  `,
})
export class ReactiveFormComponent {
  registrationForm: FormGroup;
  saving = false;
  saved = false;
  statusMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private studentApi: StudentApiService,
  ) {
    this.registrationForm = this.formBuilder.group({
      studentName: ['', [Validators.required, Validators.minLength(3)]],
      rollNumber: ['', [Validators.required, Validators.pattern(/^[A-Z]{2}[0-9]{4}$/)]],
      email: ['', [Validators.required, Validators.email]],
      department: ['', Validators.required],
      marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    });
  }

  control(name: string) {
    return this.registrationForm.controls[name];
  }

  showError(name: string): boolean {
    const c = this.control(name);
    return c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    this.statusMessage = '';
    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      this.saved = false;
      this.statusMessage = 'Please fix the validation errors above — nothing was submitted.';
      return;
    }
    this.saving = true;
    this.studentApi.registerStudent(this.registrationForm.value).subscribe({
      next: (created) => {
        this.saving = false;
        this.saved = true;
        this.statusMessage = `Saved by the backend as student #${created.studentId}.`;
        this.registrationForm.reset({ department: '', marks: 0 });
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
