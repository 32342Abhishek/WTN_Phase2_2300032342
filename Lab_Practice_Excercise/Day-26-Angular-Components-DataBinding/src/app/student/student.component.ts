import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Student } from '../models/student.model';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="card">
      <h2>Student Profile</h2>

      <!-- 1. Interpolation: component -> view, one way -->
      <p><strong>{{ student.studentName }}</strong> (ID {{ student.studentId }})</p>
      <p>Department: {{ student.department }} &middot; Email: {{ student.email }}</p>
      <p>Marks: {{ student.marks }} &middot; Grade: {{ grade }} &middot; Result: {{ result }}</p>

      <!-- 2. Property binding: [property]="expression" -->
      <p>
        <img [src]="avatarUrl" [alt]="student.studentName" width="72" height="72">
      </p>
      <button type="button" [disabled]="isSaved" (click)="saveProfile()">
        {{ isSaved ? 'Profile saved' : 'Save profile' }}
      </button>

      <!-- 3. Event binding: (event)="handler()" -->
      <button type="button" class="secondary" (click)="addBonusMarks()">Add 5 bonus marks</button>
      <p>Button clicks so far: {{ clickCount }}</p>

      <!-- 4. Two-way binding with ngModel: view <-> component -->
      <label>
        Edit name (two-way binding)
        <input [(ngModel)]="student.studentName" name="studentName" (ngModelChange)="markUnsaved()">
      </label>
      <label>
        Edit marks (two-way binding)
        <input type="number" min="0" max="100" [(ngModel)]="student.marks" name="marks"
               (ngModelChange)="markUnsaved()">
      </label>
      <p>The heading above updates as you type, because <code>[(ngModel)]</code> writes
         every keystroke back into the component.</p>
    </section>
  `,
  styles: [`img { border-radius: 50%; background: #e8ecf9; } button { margin-right: 8px; }`],
})
export class StudentComponent {
  student: Student = {
    studentId: 1, studentName: 'Ananya Sharma', department: 'CSE',
    email: 'ananya@example.com', marks: 92,
  };
  avatarUrl = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72">' +
    '<circle cx="36" cy="36" r="36" fill="#3f51b5"/>' +
    '<text x="36" y="44" font-size="24" fill="white" text-anchor="middle" font-family="Arial">AS</text></svg>');
  clickCount = 0;
  isSaved = false;

  get grade(): string {
    if (this.student.marks >= 90) return 'A';
    if (this.student.marks >= 75) return 'B';
    if (this.student.marks >= 60) return 'C';
    if (this.student.marks >= 40) return 'D';
    return 'F';
  }

  get result(): string {
    return this.student.marks >= 40 ? 'PASS' : 'FAIL';
  }

  addBonusMarks(): void {
    this.clickCount++;
    this.student.marks = Math.min(100, this.student.marks + 5);
    this.isSaved = false;
  }

  saveProfile(): void {
    this.clickCount++;
    this.isSaved = true;
  }

  markUnsaved(): void {
    this.isSaved = false;
  }
}
