import { Component } from '@angular/core';
import { SAMPLE_STUDENTS, Student } from '../models/student.model';
import { StudentCardComponent } from '../student-card/student-card.component';
import { ChildComponent } from '../child/child.component';

/** ParentComponent owns the data and reacts to child events. */
@Component({
  selector: 'app-parent',
  standalone: true,
  imports: [StudentCardComponent, ChildComponent],
  template: `
    <section>
      <h2>Parent Component</h2>
      <p>Data flows down through <code>&#64;Input</code>; events flow up through
         <code>&#64;Output</code> + <code>EventEmitter</code>.</p>
      <div class="grid">
        @for (student of students; track student.studentId) {
          <app-student-card
            [student]="student"
            [isSelected]="student.studentId === selectedStudent?.studentId"
            (selected)="onCardSelected($event)">
          </app-student-card>
        }
      </div>

      <app-child [student]="selectedStudent" (studentSelected)="onChildConfirmed($event)"></app-child>

      @if (message) {
        <p class="card success">{{ message }}</p>
      }
    </section>
  `,
  styles: [`.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:16px; }`],
})
export class ParentComponent {
  students: Student[] = SAMPLE_STUDENTS;
  selectedStudent: Student | null = null;
  message = '';

  onCardSelected(student: Student): void {
    this.selectedStudent = student;
    this.message = `Parent received @Output event from StudentCard: ${student.studentName} selected.`;
  }

  onChildConfirmed(student: Student): void {
    this.message = `Parent received @Output event from ChildComponent: ${student.studentName} ` +
      `(${student.department}, ${student.marks} marks) confirmed.`;
  }
}
