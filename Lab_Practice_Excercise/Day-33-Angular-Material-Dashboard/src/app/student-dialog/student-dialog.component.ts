import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Student } from '../models/student.model';

/** Add/Edit dialog. Closes with the form value, or undefined if cancelled. */
@Component({
  selector: 'app-student-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit Student #' + data.studentId : 'Add Student' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-form-field appearance="outline">
          <mat-label>Student name</mat-label>
          <input matInput formControlName="studentName">
          @if (form.controls['studentName'].invalid && form.controls['studentName'].touched) {
            <mat-error>Name is required (min 3 characters).</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Department</mat-label>
          <input matInput formControlName="department">
          @if (form.controls['department'].invalid && form.controls['department'].touched) {
            <mat-error>Department is required.</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email">
          @if (form.controls['email'].invalid && form.controls['email'].touched) {
            <mat-error>Enter a valid email.</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Marks (0-100)</mat-label>
          <input matInput type="number" formControlName="marks">
          @if (form.controls['marks'].invalid && form.controls['marks'].touched) {
            <mat-error>Marks must be between 0 and 100.</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="cancel()">Cancel</button>
      <button mat-raised-button color="primary" (click)="save()">
        {{ data ? 'Update' : 'Add' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: flex; flex-direction: column; gap: 4px; min-width: 320px; padding-top: 8px; }
  `],
})
export class StudentDialogComponent {
  form: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private dialogRef: MatDialogRef<StudentDialogComponent, Omit<Student, 'studentId'> | undefined>,
    @Inject(MAT_DIALOG_DATA) public data: Student | null,
  ) {
    this.form = this.formBuilder.group({
      studentName: [data?.studentName ?? '', [Validators.required, Validators.minLength(3)]],
      department: [data?.department ?? '', Validators.required],
      email: [data?.email ?? '', [Validators.required, Validators.email]],
      marks: [data?.marks ?? 0, [Validators.required, Validators.min(0), Validators.max(100)]],
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.value);
  }

  cancel(): void {
    this.dialogRef.close(undefined);
  }
}
