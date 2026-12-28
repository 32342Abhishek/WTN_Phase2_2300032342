import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Student } from '../models/student.model';

/** Reusable card: receives a student via @Input, reports clicks via @Output. */
@Component({
  selector: 'app-student-card',
  standalone: true,
  template: `
    <article class="student-card" [class.selected]="isSelected">
      <h3>{{ student.studentName }}</h3>
      <p>#{{ student.studentId }} &middot; {{ student.department }}</p>
      <p>{{ student.email }}</p>
      <p><strong>{{ student.marks }}</strong> marks</p>
      <button type="button" (click)="select()">Select</button>
    </article>
  `,
  styles: [`
    .student-card { background:#fff; border:1px solid #d9e0ef; border-radius:12px; padding:16px; }
    .student-card.selected { border-color:#3f51b5; box-shadow:0 0 0 2px #c5cdf0; }
    h3 { margin-top:0; }
  `],
})
export class StudentCardComponent {
  @Input({ required: true }) student!: Student;
  @Input() isSelected = false;
  @Output() selected = new EventEmitter<Student>();

  select(): void {
    this.selected.emit(this.student);
  }
}
